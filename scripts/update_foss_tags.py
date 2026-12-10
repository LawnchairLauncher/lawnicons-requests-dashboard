# python3 -u scripts/update_foss_tags.py

import json
import shutil
import ssl
import tempfile
import time
import urllib.request
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[1]
REQUESTS_JSON = REPO_ROOT / "src/assets/requests.json"
FOSS_PATH = REPO_ROOT / "src/assets/filters/foss.json"

INDEX_URL = "https://f-droid.org/repo/index-v2.json"
ATTEMPTS = 3
TIMEOUT = 60


def ssl_contexts():
    """Verified context first, then certifi, then unverified as a last resort."""
    contexts = [("system", ssl.create_default_context())]
    try:
        import certifi

        contexts.append(
            ("certifi", ssl.create_default_context(cafile=certifi.where()))
        )
    except ImportError:
        pass
    insecure = ssl.create_default_context()
    insecure.check_hostname = False
    insecure.verify_mode = ssl.CERT_NONE
    contexts.append(("unverified", insecure))
    return contexts


def download_index(dest):
    last_error = None
    for attempt in range(1, ATTEMPTS + 1):
        for name, ctx in ssl_contexts():
            try:
                with urllib.request.urlopen(
                    INDEX_URL, timeout=TIMEOUT, context=ctx
                ) as response:
                    with open(dest, "wb") as f:
                        shutil.copyfileobj(response, f)
                if name == "unverified":
                    print("Warning: certificates were not verified")
                return
            except Exception as e:
                last_error = e
                print(f"Attempt {attempt}/{ATTEMPTS} ({name}): {e}")
        if attempt < ATTEMPTS:
            time.sleep(5 * attempt)
    raise RuntimeError(f"Failed to download F-Droid index: {last_error}")


def main():
    with tempfile.TemporaryDirectory() as tmp_dir:
        tmp_path = Path(tmp_dir) / "index-v2.json"
        try:
            download_index(tmp_path)
            print("Downloaded F-Droid index")
            with open(tmp_path) as f:
                fdroid_pkgs = set(json.load(f).get("packages", {}).keys())
        except Exception as e:
            print(f"Failed to load F-Droid index: {e}")
            return 1

    with open(REQUESTS_JSON) as f:
        apps = json.load(f)["apps"]

    foss = sorted(
        [
            app["componentName"]
            for app in apps
            if app["componentName"].split("/")[0] in fdroid_pkgs
        ]
    )

    with open(FOSS_PATH, "w") as f:
        f.write(
            json.dumps(
                {
                    "label": "FOSS",
                    "description": "Requests available on F-Droid.",
                    "foss": foss,
                },
                indent=2,
            )
        )

    print(f"Updated foss.json with {len(foss)} entries")
    return 0


if __name__ == "__main__":
    exit(main())
