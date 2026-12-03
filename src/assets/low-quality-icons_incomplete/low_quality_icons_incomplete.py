#!/usr/bin/env python3
"""Collect icons that would be rejected by the review bot.

The review bot includes every FAIL finding and the REVIEW findings for Q02
and Q04.  Naming issues are handled by a separate checker and are excluded
here.  This script mirrors that filter, copies the offending SVGs into folders
named after their rule IDs, and writes the feedback to issues.json.

Typical local usage:

    python3 .github/scripts/low_quality_icons.py full --cpu-percent 30
    python3 .github/scripts/low_quality_icons.py recheck
    python3 .github/scripts/low_quality_icons.py incremental
    python3 .github/scripts/low_quality_icons.py status

During a full scan the feedback and the matching icon folders are saved every
``--progress-every`` icons (50 by default), so partial results are usable even
if the scan is interrupted.  Pass ``--continue`` to resume after the last
checked icon, or ``--start-file icon.svg`` to start at a specific icon.

GitHub Actions is intentionally limited to at most 100 icons per run.  A full
scan is local-only.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import shutil
import sys
import time
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Callable, Dict, Iterable, List, Optional, Sequence, Set, Tuple

SCRIPT_DIR = Path(__file__).resolve().parent
REPO_ROOT = SCRIPT_DIR.parents[1]
sys.path.insert(0, str(REPO_ROOT))

import lint_icons  # noqa: E402  (path is set above)

OUTPUT_DIR_NAME = "low-quality-icons"
ISSUES_FILE_NAME = "issues.json"
STATE_FILE_NAME = ".state.json"
STATE_VERSION = 1
ACTION_MAX_BATCH = 100

PREFIX_ORDER = {"C": 0, "Q": 1, "O": 2, "ERROR": 3}
GROUP_DIR_RE = re.compile(r"^(?:[A-Z]+\d+|ERROR)(?:[A-Z]+\d+)*$")


class UserError(RuntimeError):
    """An error that should be shown without a traceback."""


def utc_now() -> str:
    return (
        datetime.now(timezone.utc)
        .replace(microsecond=0)
        .isoformat()
        .replace("+00:00", "Z")
    )


def file_sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def load_json(path: Path, default: Any = None) -> Any:
    if not path.exists():
        return default
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise UserError(f"Cannot read {path}: {exc}") from exc


def write_json(path: Path, data: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp_path = path.with_name(path.name + ".tmp")
    tmp_path.write_text(
        json.dumps(data, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )
    os.replace(tmp_path, path)


def resolve_path(value: str | Path) -> Path:
    path = Path(value).expanduser()
    if not path.is_absolute():
        path = (Path.cwd() / path).resolve()
    return path


def list_svgs(svgs_dir: Path) -> List[Path]:
    if not svgs_dir.is_dir():
        raise UserError(f"SVG directory not found: {svgs_dir}")
    return sorted(path for path in svgs_dir.rglob("*.svg") if path.is_file())


def display_source(path: Path) -> str:
    try:
        return path.resolve().relative_to(REPO_ROOT).as_posix()
    except ValueError:
        return path.name


def rule_sort_key(rule_id: str) -> Tuple[int, int, str]:
    match = re.fullmatch(r"([A-Z]+)(\d+)", rule_id)
    if not match:
        return (99, 0, rule_id)
    prefix, number = match.groups()
    return (PREFIX_ORDER.get(prefix, 50), int(number), prefix)


def sorted_rule_ids(rule_ids: Iterable[str]) -> List[str]:
    return sorted(set(rule_ids), key=rule_sort_key)


def is_bot_issue(result: Any) -> bool:
    if not getattr(result, "message", ""):
        return False
    if getattr(result, "category", "") == "Naming":
        return False
    if result.status == lint_icons.Status.FAIL:
        return True
    return (
        result.status == lint_icons.Status.REVIEW
        and getattr(result, "id", "") in {"Q02", "Q04"}
    )


def result_to_issue(result: Any) -> Dict[str, Any]:
    status = result.status.value
    advisory = result.status == lint_icons.Status.REVIEW
    message = result.message or ""
    feedback = message
    if advisory and result.id != "Q04":
        feedback = f"{message} (review)"
    return {
        "rule_id": result.id,
        "rule_name": result.name,
        "category": result.category,
        "status": status,
        "outcome_id": result.outcome_id or "",
        "outcome_name": result.outcome_name or "",
        "message": message,
        "feedback": feedback,
        "advisory": advisory,
    }


def error_to_issue(message: str) -> Dict[str, Any]:
    return {
        "rule_id": "ERROR",
        "rule_name": "File error",
        "category": "Core",
        "status": lint_icons.Status.FAIL.value,
        "outcome_id": "ERROR",
        "outcome_name": "File error",
        "message": message,
        "feedback": message,
        "advisory": False,
    }


def report_has_issues(report: Any) -> bool:
    if getattr(report, "error", None):
        return True
    return any(is_bot_issue(result) for result in report.results)


def icon_from_report(report: Any, source: Path) -> Optional[Dict[str, Any]]:
    issues: List[Dict[str, Any]] = []
    seen = set()

    if getattr(report, "error", None):
        issue = error_to_issue(report.error)
        issues.append(issue)
        seen.add((issue["message"], issue["category"], issue["advisory"]))

    for result in report.results:
        if not is_bot_issue(result):
            continue
        issue = result_to_issue(result)
        key = (issue["message"], issue["category"], issue["advisory"])
        if key in seen:
            continue
        seen.add(key)
        issues.append(issue)

    if not issues:
        return None

    # The bot prints general findings first and advisory findings afterwards.
    issues.sort(key=lambda issue: issue["advisory"])

    problems = sorted_rule_ids(issue["rule_id"] for issue in issues)
    return {
        "file": source.name,
        "source": display_source(source),
        "group": "".join(problems),
        "problems": problems,
        "feedback": [issue["feedback"] for issue in issues],
        "issues": issues,
    }


def load_exceptions(path: Path) -> Dict[str, List[str]]:
    if not path.exists():
        return {}
    data = load_json(path, {})
    if not isinstance(data, dict):
        raise UserError(f"Exceptions file must contain a JSON object: {path}")
    return data


def apply_niceness(nice_value: int) -> None:
    if nice_value <= 0:
        return
    if not hasattr(os, "nice"):
        print("WARNING: os.nice() is unavailable; ignoring --nice", file=sys.stderr)
        return
    try:
        os.nice(nice_value)
    except OSError as exc:
        print(f"WARNING: cannot set niceness: {exc}", file=sys.stderr)


def format_duration(seconds: float) -> str:
    total = max(0, int(round(seconds)))
    hours, remainder = divmod(total, 3600)
    minutes, secs = divmod(remainder, 60)
    if hours:
        return f"{hours:02d}:{minutes:02d}:{secs:02d}"
    return f"{minutes:02d}:{secs:02d}"


def analyze_paths(
    paths: Sequence[Path],
    *,
    nice: int,
    cpu_percent: float,
    progress_every: int,
    exceptions: Dict[str, List[str]],
    on_icon: Optional[Callable[[int, Path, Any], None]] = None,
) -> List[Any]:
    if not paths:
        return []

    progress_every = max(1, progress_every)
    apply_niceness(nice)

    sleep_multiplier = 0.0
    if 0 < cpu_percent < 100:
        # After every icon, sleep proportionally to the time it took.  A
        # multiplier of 2.33 means ~30% busy / ~70% paused.
        sleep_multiplier = max(0.0, (100.0 / cpu_percent) - 1.0)

    speed = lint_icons.Speed.SLOW
    total = len(paths)
    started = time.monotonic()
    problem_count = 0
    reports: List[Any] = []

    throttle_text = ""
    if sleep_multiplier > 0:
        throttle_text = (
            f", CPU target {cpu_percent:g}% (pause ×{sleep_multiplier:.2f})"
        )

    print(
        f"Checking {total} icon(s) sequentially "
        f"(slow checks, progress every {progress_every}{throttle_text}).",
        file=sys.stderr,
    )

    for index, path in enumerate(paths, start=1):
        icon_started = time.monotonic()
        report = lint_icons.analyze_file(str(path), speed, exceptions)
        reports.append(report)
        if report_has_issues(report):
            problem_count += 1

        if on_icon is not None:
            on_icon(index, path, report)

        if sleep_multiplier > 0 and index < total:
            time.sleep((time.monotonic() - icon_started) * sleep_multiplier)

        if index % progress_every == 0 or index == total:
            elapsed = time.monotonic() - started
            rate = index / elapsed if elapsed > 0 else 0.0
            remaining = (total - index) / rate if rate > 0 else 0.0
            percent = (index / total * 100) if total else 100.0
            print(
                f"progress {index}/{total} ({percent:5.1f}%) | "
                f"problem icons: {problem_count} | "
                f"elapsed {format_duration(elapsed)} | "
                f"left ~{format_duration(remaining)}",
                file=sys.stderr,
            )

    return reports


def load_state(output_dir: Path) -> Optional[Dict[str, Any]]:
    data = load_json(output_dir / STATE_FILE_NAME, None)
    if data is None:
        return None
    if not isinstance(data, dict) or not isinstance(data.get("files"), dict):
        raise UserError(
            f"Invalid state file {output_dir / STATE_FILE_NAME}; run full again."
        )
    return data


def load_icons(output_dir: Path) -> Dict[str, Dict[str, Any]]:
    data = load_json(output_dir / ISSUES_FILE_NAME, {"icons": []})
    icons = data.get("icons", []) if isinstance(data, dict) else []
    result: Dict[str, Dict[str, Any]] = {}
    for icon in icons:
        if isinstance(icon, dict) and icon.get("file"):
            result[icon["file"]] = icon
    return result


def current_hashes(paths: Sequence[Path]) -> Dict[str, str]:
    hashes: Dict[str, str] = {}
    for path in paths:
        if path.name in hashes:
            raise UserError(f"Duplicate SVG filename: {path.name}")
        hashes[path.name] = file_sha256(path)
    return hashes


def write_outputs(
    output_dir: Path,
    svgs_dir: Path,
    icons: Dict[str, Dict[str, Any]],
    *,
    linter_sha256: str,
    state: Dict[str, Any],
    pending_changes: int = 0,
    checked_icons: Optional[int] = None,
    total_icons: Optional[int] = None,
    start_file: Optional[str] = None,
    last_file: Optional[str] = None,
    complete: Optional[bool] = None,
    clean: bool = True,
    already_written: Optional[Set[str]] = None,
) -> None:
    output_dir.mkdir(parents=True, exist_ok=True)

    if clean:
        for child in output_dir.iterdir():
            if child.is_dir() and GROUP_DIR_RE.fullmatch(child.name):
                shutil.rmtree(child)

    groups: Dict[str, int] = {}
    copied_icons: List[Dict[str, Any]] = []

    for filename in sorted(icons):
        icon = icons[filename]
        source = svgs_dir / filename
        if not source.exists():
            print(f"WARNING: source disappeared, skipping {filename}", file=sys.stderr)
            continue

        group = icon["group"]
        if already_written is None or filename not in already_written:
            destination = output_dir / group / filename
            destination.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(source, destination)
            if already_written is not None:
                already_written.add(filename)

        groups[group] = groups.get(group, 0) + 1
        copied_icons.append(icon)

    checked = (
        checked_icons
        if checked_icons is not None
        else len(state.get("files", {}))
    )
    summary: Dict[str, Any] = {
        "checked_icons": checked,
        "problem_icons": len(copied_icons),
        "pending_changes": pending_changes,
        "groups": dict(sorted(groups.items())),
    }
    if total_icons is not None:
        summary["total_icons"] = total_icons
        summary["complete"] = (
            checked >= total_icons if complete is None else complete
        )
    if start_file is not None:
        summary["start_file"] = start_file
    if last_file is not None:
        summary["last_file"] = last_file

    report = {
        "version": 1,
        "generated_at": utc_now(),
        "linter_sha256": linter_sha256,
        "criteria": (
            "Same as the review bot: every FAIL finding, plus REVIEW findings "
            "for Q02 and Q04. Naming issues are excluded."
        ),
        "summary": summary,
        "icons": copied_icons,
    }
    write_json(output_dir / ISSUES_FILE_NAME, report)


def write_state(output_dir: Path, state: Dict[str, Any]) -> None:
    state = dict(state)
    state["version"] = STATE_VERSION
    state["updated_at"] = utc_now()
    files = state.get("files", {})
    state["files"] = {name: files[name] for name in sorted(files)}
    write_json(output_dir / STATE_FILE_NAME, state)


def ensure_linter_compatible(state: Dict[str, Any], linter_sha256: str) -> None:
    previous = state.get("linter_sha256")
    if previous and previous != linter_sha256:
        raise UserError(
            "lint_icons.py changed since the last run. "
            "Run `full` locally to rebuild the results."
        )


def update_icons_from_reports(
    icons: Dict[str, Dict[str, Any]],
    state: Dict[str, Any],
    paths: Sequence[Path],
    reports: Sequence[Any],
    hashes: Optional[Dict[str, str]] = None,
) -> None:
    for path, report in zip(paths, reports):
        icon = icon_from_report(report, path)
        if icon is None:
            icons.pop(path.name, None)
        else:
            icons[path.name] = icon
        state["files"][path.name] = (
            hashes[path.name] if hashes is not None else file_sha256(path)
        )


def remove_from_recheck(state: Dict[str, Any], names: Iterable[str]) -> None:
    recheck = state.get("recheck")
    if not isinstance(recheck, dict):
        return
    remove = set(names)
    remaining = [name for name in recheck.get("remaining", []) if name not in remove]
    recheck["remaining"] = remaining


def summarize_icons(icons: Dict[str, Dict[str, Any]]) -> str:
    groups: Dict[str, int] = {}
    for icon in icons.values():
        groups[icon["group"]] = groups.get(icon["group"], 0) + 1
    if not groups:
        return "No problematic icons."
    return ", ".join(f"{group}: {count}" for group, count in sorted(groups.items()))


def cmd_full(args: argparse.Namespace) -> int:
    svgs_dir = resolve_path(args.svgs_dir)
    output_dir = resolve_path(args.output_dir)
    lint_script = resolve_path(args.lint_script)
    paths = list_svgs(svgs_dir)
    if not paths:
        raise UserError(f"No SVG files found in {svgs_dir}")
    if len({path.name for path in paths}) != len(paths):
        raise UserError(f"Duplicate SVG filenames found in {svgs_dir}")

    linter_sha256 = file_sha256(lint_script)
    hashes = current_hashes(paths)
    names = [path.name for path in paths]
    by_name = {path.name: path for path in paths}

    previous_state: Optional[Dict[str, Any]] = None
    try:
        previous_state = load_state(output_dir)
    except UserError as exc:
        print(f"WARNING: {exc}", file=sys.stderr)
    previous_state_files: Dict[str, str] = {}
    if (
        previous_state is not None
        and previous_state.get("linter_sha256") == linter_sha256
    ):
        previous_state_files = {
            name: digest
            for name, digest in previous_state["files"].items()
            if name in by_name
        }

    previous_report = load_json(output_dir / ISSUES_FILE_NAME, None)
    previous_summary: Dict[str, Any] = {}
    previous_linter: Optional[str] = None
    if isinstance(previous_report, dict):
        summary_data = previous_report.get("summary")
        if isinstance(summary_data, dict):
            previous_summary = summary_data
        saved_linter = previous_report.get("linter_sha256")
        if isinstance(saved_linter, str):
            previous_linter = saved_linter
    is_full_report = (
        "total_icons" in previous_summary
        and previous_linter == linter_sha256
    )

    previous_checked = 0
    previous_last: Optional[str] = None
    previous_start: Optional[str] = None
    if is_full_report:
        try:
            previous_checked = max(
                0, int(previous_summary.get("checked_icons", 0) or 0)
            )
        except (TypeError, ValueError):
            previous_checked = 0
        saved_last = previous_summary.get("last_file")
        if isinstance(saved_last, str):
            previous_last = saved_last
        saved_start = previous_summary.get("start_file")
        if isinstance(saved_start, str):
            previous_start = saved_start

    icons: Dict[str, Dict[str, Any]] = {}
    base_checked = 0
    start_index = 0
    last_checked: Optional[str] = None

    if args.continue_scan:
        if is_full_report and previous_last and previous_last in by_name:
            icons = load_icons(output_dir)
            start_index = names.index(previous_last) + 1
            base_checked = min(previous_checked, start_index)
            last_checked = previous_last
        else:
            print(
                "WARNING: no unfinished full scan for this linter version "
                "found; starting from the beginning.",
                file=sys.stderr,
            )
    elif args.start_file:
        target = Path(args.start_file).name
        if target not in by_name:
            raise UserError(f"Icon not found: {target}")
        start_index = names.index(target)
        if start_index:
            last_checked = names[start_index - 1]
        if is_full_report:
            icons = load_icons(output_dir)
            base_checked = min(previous_checked, start_index)

    scan_start_index = start_index if args.start_file else 0
    if (
        args.continue_scan
        and is_full_report
        and isinstance(previous_start, str)
        and previous_start in by_name
    ):
        scan_start_index = names.index(previous_start)
    scan_start_name = names[scan_start_index] if names else None
    coverage_complete = scan_start_index == 0

    paths_to_check = paths[start_index:]
    if args.continue_scan or args.start_file:
        if not paths_to_check:
            print(
                "The previous scan is already at the end; "
                "finalizing existing results.",
                file=sys.stderr,
            )
        else:
            print(
                f"Starting at {paths_to_check[0].name} "
                f"({start_index + 1}/{len(paths)}).",
                file=sys.stderr,
            )

    progress_every = max(1, args.progress_every)
    processed: Dict[str, str] = {}
    written: Set[str] = set()

    def build_state_files() -> Dict[str, str]:
        files = {
            name: digest
            for name, digest in previous_state_files.items()
            if name not in processed
        }
        files.update(processed)
        return files

    def save_results() -> None:
        state = {
            "version": STATE_VERSION,
            "linter_sha256": linter_sha256,
            "files": build_state_files(),
            "recheck": None,
        }
        write_outputs(
            output_dir,
            svgs_dir,
            icons,
            linter_sha256=linter_sha256,
            state=state,
            checked_icons=min(base_checked + len(processed), len(paths)),
            total_icons=len(paths),
            start_file=scan_start_name,
            last_file=last_checked,
            complete=False,
            clean=False,
            already_written=written,
        )
        write_state(output_dir, state)

    def record(index: int, path: Path, report: Any) -> None:
        nonlocal last_checked
        processed[path.name] = hashes[path.name]
        last_checked = path.name
        icon = icon_from_report(report, path)
        if icon is None:
            icons.pop(path.name, None)
        else:
            icons[path.name] = icon
        if index % progress_every == 0:
            save_results()

    exceptions = load_exceptions(resolve_path(args.exceptions))
    try:
        analyze_paths(
            paths_to_check,
            nice=args.nice,
            cpu_percent=args.cpu_percent,
            progress_every=args.progress_every,
            exceptions=exceptions,
            on_icon=record,
        )
    except KeyboardInterrupt:
        save_results()
        raise

    checked = min(base_checked + len(processed), len(paths))
    state: Dict[str, Any] = {
        "version": STATE_VERSION,
        "linter_sha256": linter_sha256,
        "files": build_state_files(),
        "recheck": None,
    }

    write_outputs(
        output_dir,
        svgs_dir,
        icons,
        linter_sha256=linter_sha256,
        state=state,
        checked_icons=checked,
        total_icons=len(paths),
        start_file=scan_start_name,
        last_file=last_checked,
        complete=coverage_complete and checked >= len(paths),
    )
    write_state(output_dir, state)

    print(
        f"Checked {checked}/{len(paths)} icons, "
        f"{len(icons)} problematic.",
        file=sys.stderr,
    )
    if checked < len(paths):
        print(
            "Results are partial: some icons before the start position "
            "were not checked.",
            file=sys.stderr,
        )
    print(summarize_icons(icons), file=sys.stderr)
    print(f"Results: {output_dir / ISSUES_FILE_NAME}", file=sys.stderr)
    return 0


def cmd_incremental(args: argparse.Namespace) -> int:
    svgs_dir = resolve_path(args.svgs_dir)
    output_dir = resolve_path(args.output_dir)
    lint_script = resolve_path(args.lint_script)
    state = load_state(output_dir)
    if state is None:
        raise UserError(
            "No state file found. Run `full` locally first, then commit the "
            f"{OUTPUT_DIR_NAME} folder."
        )

    linter_sha256 = file_sha256(lint_script)
    ensure_linter_compatible(state, linter_sha256)

    paths = list_svgs(svgs_dir)
    by_name = {path.name: path for path in paths}
    hashes = current_hashes(paths)
    icons = load_icons(output_dir)
    old_hashes: Dict[str, str] = state["files"]

    deleted = sorted(set(old_hashes) - set(hashes))
    for name in deleted:
        old_hashes.pop(name, None)
        icons.pop(name, None)
    remove_from_recheck(state, deleted)

    changed = sorted(
        name for name, digest in hashes.items() if old_hashes.get(name) != digest
    )
    limit = max(0, args.limit)
    selected = changed[:limit] if limit else changed
    pending = len(changed) - len(selected)

    if not selected and not deleted:
        print("No new or modified icons.", file=sys.stderr)
        print(summarize_icons(icons), file=sys.stderr)
        return 0

    if selected:
        exceptions = load_exceptions(resolve_path(args.exceptions))
        reports = analyze_paths(
            [by_name[name] for name in selected],
            nice=args.nice,
            cpu_percent=args.cpu_percent,
            progress_every=args.progress_every,
            exceptions=exceptions,
        )
        update_icons_from_reports(
            icons, state, [by_name[name] for name in selected], reports, hashes
        )
        remove_from_recheck(state, selected)

    state["linter_sha256"] = linter_sha256
    write_outputs(
        output_dir,
        svgs_dir,
        icons,
        linter_sha256=linter_sha256,
        state=state,
        pending_changes=pending,
    )
    write_state(output_dir, state)

    print(
        f"Incremental check complete: {len(selected)} checked, "
        f"{len(deleted)} deleted, {pending} still pending.",
        file=sys.stderr,
    )
    if pending:
        print(
            f"Run the next batch to continue ({pending} icon(s) left).",
            file=sys.stderr,
        )
    print(summarize_icons(icons), file=sys.stderr)
    return 0


def cmd_recheck(args: argparse.Namespace) -> int:
    svgs_dir = resolve_path(args.svgs_dir)
    output_dir = resolve_path(args.output_dir)
    lint_script = resolve_path(args.lint_script)
    state = load_state(output_dir)
    if state is None:
        raise UserError(
            "No state file found. Run `full` locally first, then commit the "
            f"{OUTPUT_DIR_NAME} folder."
        )

    linter_sha256 = file_sha256(lint_script)
    ensure_linter_compatible(state, linter_sha256)

    paths = list_svgs(svgs_dir)
    by_name = {path.name: path for path in paths}
    icons = load_icons(output_dir)

    deleted = sorted(set(state["files"]) - set(by_name))
    for name in deleted:
        state["files"].pop(name, None)
        icons.pop(name, None)
    remove_from_recheck(state, deleted)

    current_problem_names = sorted(name for name in icons if name in by_name)

    recheck = state.get("recheck")
    reset = args.reset or not isinstance(recheck, dict)
    if not reset and recheck.get("linter_sha256") != linter_sha256:
        reset = True
    if not reset and not recheck.get("remaining") and not deleted:
        print(
            "Recheck queue is already complete for this linter version. "
            "Use --reset to start it again.",
            file=sys.stderr,
        )
        return 0
    if reset:
        remaining = list(current_problem_names)
        total = len(remaining)
    else:
        remaining = [
            name for name in recheck.get("remaining", []) if name in current_problem_names
        ]
        total = int(recheck.get("total", len(remaining)))

    if not remaining:
        state["linter_sha256"] = linter_sha256
        if reset:
            state["recheck"] = None
        write_outputs(
            output_dir,
            svgs_dir,
            icons,
            linter_sha256=linter_sha256,
            state=state,
        )
        write_state(output_dir, state)
        print("No problematic icons to recheck.", file=sys.stderr)
        return 0

    limit = max(0, args.limit)
    selected = remaining[:limit] if limit else remaining
    exceptions = load_exceptions(resolve_path(args.exceptions))
    reports = analyze_paths(
        [by_name[name] for name in selected],
        nice=args.nice,
        cpu_percent=args.cpu_percent,
        progress_every=args.progress_every,
        exceptions=exceptions,
    )
    selected_hashes = {name: file_sha256(by_name[name]) for name in selected}
    update_icons_from_reports(
        icons, state, [by_name[name] for name in selected], reports, selected_hashes
    )

    selected_set = set(selected)
    remaining_left = [name for name in remaining if name not in selected_set]
    state["linter_sha256"] = linter_sha256
    state["recheck"] = {
        "linter_sha256": linter_sha256,
        "remaining": remaining_left,
        "total": total,
        "updated_at": utc_now(),
    }

    write_outputs(
        output_dir,
        svgs_dir,
        icons,
        linter_sha256=linter_sha256,
        state=state,
        pending_changes=len(remaining_left),
    )
    write_state(output_dir, state)

    print(
        f"Recheck complete: {len(selected)} checked, "
        f"{len(remaining_left)} left in the recheck queue.",
        file=sys.stderr,
    )
    if remaining_left:
        print(
            "Run recheck again to continue with the next batch.",
            file=sys.stderr,
        )
    else:
        print("Recheck queue is complete.", file=sys.stderr)
    print(summarize_icons(icons), file=sys.stderr)
    return 0


def cmd_status(args: argparse.Namespace) -> int:
    svgs_dir = resolve_path(args.svgs_dir)
    output_dir = resolve_path(args.output_dir)
    lint_script = resolve_path(args.lint_script)
    state = load_state(output_dir)
    if state is None:
        print("No state file found. Run `full` locally first.")
        return 0

    linter_sha256 = file_sha256(lint_script)
    paths = list_svgs(svgs_dir)
    hashes = current_hashes(paths)
    old_hashes: Dict[str, str] = state["files"]
    changed = sorted(
        name for name, digest in hashes.items() if old_hashes.get(name) != digest
    )
    deleted = sorted(set(old_hashes) - set(hashes))
    icons = load_icons(output_dir)
    recheck = state.get("recheck") if isinstance(state.get("recheck"), dict) else {}
    remaining = recheck.get("remaining", []) if recheck else []

    print(f"Checked icons in state: {len(old_hashes)}")
    print(f"Problem icons in report: {len(icons)}")
    print(f"New or modified icons pending: {len(changed)}")
    print(f"Deleted icons pending removal: {len(deleted)}")
    print(f"Recheck queue remaining: {len(remaining)}")
    if state.get("linter_sha256") != linter_sha256:
        print("WARNING: lint_icons.py changed; run `full` locally.")
    print(summarize_icons(icons))
    return 0


def add_common_options(parser: argparse.ArgumentParser) -> None:
    parser.add_argument(
        "--svgs-dir",
        default=str(REPO_ROOT / "svgs"),
        help="Directory with source SVG files (default: svgs).",
    )
    parser.add_argument(
        "--output-dir",
        default=str(REPO_ROOT / OUTPUT_DIR_NAME),
        help=f"Output directory (default: {OUTPUT_DIR_NAME}).",
    )
    parser.add_argument(
        "--lint-script",
        default=str(REPO_ROOT / "lint_icons.py"),
        help="Path to lint_icons.py, used for its SHA-256 fingerprint.",
    )
    parser.add_argument(
        "--exceptions",
        default=str(REPO_ROOT / "exceptions.json"),
        help="Exceptions file passed to lint_icons (default: exceptions.json).",
    )
    parser.add_argument(
        "--nice",
        type=int,
        default=0,
        help="Increase process niceness to lower CPU priority (default: 0).",
    )
    parser.add_argument(
        "--cpu-percent",
        type=float,
        default=0.0,
        help=(
            "Target total CPU usage in percent, implemented with pauses "
            "between icons (0 disables; for example 30)."
        ),
    )
    parser.add_argument(
        "--progress-every",
        type=int,
        default=50,
        help=(
            "Print progress every N icons; full scans also save partial "
            "feedback at this interval (default: 50)."
        ),
    )


def add_limit_option(parser: argparse.ArgumentParser, *, recheck: bool = False) -> None:
    parser.add_argument(
        "--limit",
        type=int,
        default=0,
        help="Maximum icons to check (0 means all locally, Actions uses 100).",
    )
    if recheck:
        parser.add_argument(
            "--reset",
            action="store_true",
            help="Start a new recheck queue from the current problematic icons.",
        )


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description=(
            "Collect SVGs that the review bot would flag. "
            "Full scans are local-only; GitHub Actions is limited to 100 icons."
        )
    )
    subparsers = parser.add_subparsers(dest="command", required=True)

    full = subparsers.add_parser("full", help="Check every SVG locally.")
    add_common_options(full)
    resume = full.add_mutually_exclusive_group()
    resume.add_argument(
        "--continue",
        dest="continue_scan",
        action="store_true",
        help=(
            "Continue an interrupted full scan after the last checked icon "
            "recorded in issues.json."
        ),
    )
    resume.add_argument(
        "--start-file",
        metavar="ICON",
        help=(
            "Start the full scan at this icon (file name or path) instead "
            "of the first icon."
        ),
    )
    full.set_defaults(func=cmd_full)

    incremental = subparsers.add_parser(
        "incremental", help="Check new and modified SVGs using the state hashes."
    )
    add_common_options(incremental)
    add_limit_option(incremental)
    incremental.set_defaults(func=cmd_incremental)

    recheck = subparsers.add_parser(
        "recheck", help="Recheck icons that are already in the report."
    )
    add_common_options(recheck)
    add_limit_option(recheck, recheck=True)
    recheck.set_defaults(func=cmd_recheck)

    status = subparsers.add_parser("status", help="Show pending work without checking.")
    add_common_options(status)
    status.set_defaults(func=cmd_status)

    return parser


def validate_args(args: argparse.Namespace) -> None:
    if args.progress_every < 1:
        raise UserError("--progress-every must be at least 1")
    if not 0 <= args.cpu_percent <= 100:
        raise UserError("--cpu-percent must be between 0 and 100")
    if getattr(args, "limit", 0) < 0:
        raise UserError("--limit cannot be negative")

    if os.environ.get("GITHUB_ACTIONS") != "true":
        return

    if args.command == "full":
        raise UserError(
            "`full` is local-only and cannot run in GitHub Actions. "
            "Run it from a terminal instead."
        )
    if args.command == "status":
        return
    limit = getattr(args, "limit", 0)
    if limit < 1 or limit > ACTION_MAX_BATCH:
        raise UserError(
            f"In GitHub Actions --limit must be between 1 and {ACTION_MAX_BATCH}."
        )


def main(argv: Optional[Sequence[str]] = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)

    try:
        validate_args(args)
        if args.command in {"full", "incremental", "recheck"}:
            if not lint_icons.HAS_SVGELEMENTS:
                raise UserError(
                    "svgelements is not installed. Run "
                    "`pip install -r .github/scripts/requirements.txt`."
                )
        return args.func(args)
    except UserError as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        return 2
    except KeyboardInterrupt:
        print("Interrupted.", file=sys.stderr)
        return 130


if __name__ == "__main__":
    raise SystemExit(main())
