// @ts-check
/** @type {typeof import('fflate') | undefined} */
let fflate = /** @type {* & {fflate: any}} */ (window).fflate;

/** @type {Promise<typeof import('fflate')> | null} */
let fflateLoadPromise = null;

/**
 * Load the vendored fflate copy on first export instead of blocking startup.
 * @returns {Promise<typeof import('fflate')>}
 */
function loadFflate() {
  if (fflate) return Promise.resolve(fflate);
  if (fflateLoadPromise) return fflateLoadPromise;

  fflateLoadPromise = /** @type {Promise<typeof import('fflate')>} */ (
    new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'fflate.umd.js';
      script.async = true;
      script.onload = () => {
        const loaded = /** @type {* & {fflate: any}} */ (window).fflate;
        if (!loaded) {
          reject(new Error('fflate library missing after load'));
          return;
        }
        fflate = loaded;
        resolve(loaded);
      };
      script.onerror = () => reject(new Error('Failed to load fflate'));
      document.head.appendChild(script);
    })
  ).catch((err) => {
    // Allow a retry on the next export attempt.
    fflateLoadPromise = null;
    throw err;
  });

  return fflateLoadPromise;
}

/** @typedef {[string, number, number, number, number, number]} DomainEntry */

/**
 * @typedef {Object} AppEntry
 * @property {string} componentName
 * @property {string} label
 * @property {string} drawable
 * @property {number} requestCount
 * @property {number} firstAppearance
 * @property {number} lastRequested
 * @property {string} [installs]
 * @property {number} [roi_score]
 * @property {string} [priority]
 */

/**
 * LAWNICONS REQUEST DASHBOARD
 */

// ==========================================
// 1. CONFIGURATION
// ==========================================

const CONFIG = {
  data: {
    endpoint: 'assets/requests.json',
    excludedPackagesPath: 'assets/excluded_packages.json',
    requestsGraphPath: 'assets/requests_graph.json',
    screensGraphPath: 'assets/screens_graph.json',
    prioritiesPath: 'assets/iconsyouneedmost.json',
    contributorPointsPath: 'assets/contributor_points.json',
    avatarsPath: 'assets/avatars/',
    setsStatsPath: 'assets/stats/sets_stats.json',
    domainStatsPath: 'assets/stats/domain_stats.json',
    activityStatsPath: 'assets/stats/activity_stats.json',
    assetsPath: 'extracted_images/',
    iconExtension: '.webp',
    filterPath: 'assets/filters/',
    svgPath: 'assets/svgs/',
    homeScreensPath: 'assets/home_screens/entries.json',
    // Order matters for UI
    filters: [
      'plan',
      'supported',
      'redesign',
      'easy',
      'foss',
      'nameinuse',
      'match',
      'stale',
      'unlabeled',
    ],
  },
  label_factors: {
    stale: 0.1,
    unlabeled: 2,
    nameinuse: 1,
    easy: 3,
    match: 5,
    supported: 6,
    redesign: 1,
  },
  urls: {
    playStore: 'https://play.google.com/store/apps/details?id=',
    fDroid: 'https://f-droid.org/en/packages/',
    izzy: 'https://www.izzysoft.de/applists/category/named/',
    galaxyStore: 'https://galaxystore.samsung.com/detail/',
  },
  ui: {
    batchSize: 500,
  },
};

const ISO_COUNTRIES = new Set(['ad','ae','af','ag','al','am','ao','ar','at','au','az','ba','bb','bd','be','bf','bg','bh','bi','bj','bo','br','bs','bw','by','bz','ca','cd','cf','cg','ch','ci','cl','cm','cn','co','cr','cu','cv','cy','cz','de','dj','dk','dm','do','dz','ec','ee','eg','er','es','et','fi','fj','fr','ga','ge','gh','gm','gn','gq','gr','gt','gw','gy','hk','hn','hr','ht','hu','id','ie','il','in','iq','ir','it','jm','jo','jp','ke','kg','kh','km','kn','kp','kr','kw','ky','kz','la','lb','lc','li','lk','lr','ls','lt','lu','lv','ly','ma','mc','md','mg','mk','ml','mm','mn','mr','mt','mu','mv','mw','mx','my','mz','na','ne','ng','ni','nl','no','np','nz','om','pa','pe','pg','ph','pk','pl','pr','ps','pt','py','qa','ro','rs','ru','rw','sa','sc','sd','se','sg','si','sk','sl','sm','sn','so','sr','ss','sv','sy','sz','td','tg','th','tj','tl','tm','tn','tr','tt','tw','tz','ua','ug','uk','us','uy','uz','vc','ve','vi','vn','ye','za','zm','zw']);

const COUNTRIES = {
  "ad": "Andorra",
  "ae": "United Arab Emirates",
  "af": "Afghanistan",
  "ag": "Antigua and Barbuda",
  "al": "Albania",
  "am": "Armenia",
  "ao": "Angola",
  "ar": "Argentina",
  "at": "Austria",
  "au": "Australia",
  "az": "Azerbaijan",
  "ba": "Bosnia and Herzegovina",
  "bb": "Barbados",
  "bd": "Bangladesh",
  "be": "Belgium",
  "bf": "Burkina Faso",
  "bg": "Bulgaria",
  "bh": "Bahrain",
  "bi": "Burundi",
  "bj": "Benin",
  "bo": "Bolivia",
  "br": "Brazil",
  "bs": "Bahamas",
  "bw": "Botswana",
  "by": "Belarus",
  "bz": "Belize",
  "ca": "Canada",
  "cd": "DR Congo",
  "cf": "Central African Republic",
  "cg": "Congo",
  "ch": "Switzerland",
  "ci": "Côte d'Ivoire",
  "cl": "Chile",
  "cm": "Cameroon",
  "cn": "China",
  "co": "Colombia",
  "cr": "Costa Rica",
  "cu": "Cuba",
  "cv": "Cabo Verde",
  "cy": "Cyprus",
  "cz": "Czechia",
  "de": "Germany",
  "dj": "Djibouti",
  "dk": "Denmark",
  "dm": "Dominica",
  "do": "Dominican Republic",
  "dz": "Algeria",
  "ec": "Ecuador",
  "ee": "Estonia",
  "eg": "Egypt",
  "er": "Eritrea",
  "es": "Spain",
  "et": "Ethiopia",
  "fi": "Finland",
  "fj": "Fiji",
  "fr": "France",
  "ga": "Gabon",
  "ge": "Georgia",
  "gh": "Ghana",
  "gm": "Gambia",
  "gn": "Guinea",
  "gq": "Equatorial Guinea",
  "gr": "Greece",
  "gt": "Guatemala",
  "gw": "Guinea-Bissau",
  "gy": "Guyana",
  "hk": "Hong Kong",
  "hn": "Honduras",
  "hr": "Croatia",
  "ht": "Haiti",
  "hu": "Hungary",
  "id": "Indonesia",
  "ie": "Ireland",
  "il": "Israel",
  "in": "India",
  "iq": "Iraq",
  "ir": "Iran",
  "it": "Italy",
  "jm": "Jamaica",
  "jo": "Jordan",
  "jp": "Japan",
  "ke": "Kenya",
  "kg": "Kyrgyzstan",
  "kh": "Cambodia",
  "km": "Comoros",
  "kn": "Saint Kitts and Nevis",
  "kp": "North Korea",
  "kr": "South Korea",
  "kw": "Kuwait",
  "ky": "Cayman Islands",
  "kz": "Kazakhstan",
  "la": "Laos",
  "lb": "Lebanon",
  "lc": "Saint Lucia",
  "li": "Liechtenstein",
  "lk": "Sri Lanka",
  "lr": "Liberia",
  "ls": "Lesotho",
  "lt": "Lithuania",
  "lu": "Luxembourg",
  "lv": "Latvia",
  "ly": "Libya",
  "ma": "Morocco",
  "mc": "Monaco",
  "md": "Moldova",
  "mg": "Madagascar",
  "mk": "North Macedonia",
  "ml": "Mali",
  "mm": "Myanmar",
  "mn": "Mongolia",
  "mr": "Mauritania",
  "mt": "Malta",
  "mu": "Mauritius",
  "mv": "Maldives",
  "mw": "Malawi",
  "mx": "Mexico",
  "my": "Malaysia",
  "mz": "Mozambique",
  "na": "Namibia",
  "ne": "Niger",
  "ng": "Nigeria",
  "ni": "Nicaragua",
  "nl": "Netherlands",
  "no": "Norway",
  "np": "Nepal",
  "nz": "New Zealand",
  "om": "Oman",
  "pa": "Panama",
  "pe": "Peru",
  "pg": "Papua New Guinea",
  "ph": "Philippines",
  "pk": "Pakistan",
  "pl": "Poland",
  "pr": "Puerto Rico",
  "ps": "Palestine",
  "pt": "Portugal",
  "py": "Paraguay",
  "qa": "Qatar",
  "ro": "Romania",
  "rs": "Serbia",
  "ru": "Russia",
  "rw": "Rwanda",
  "sa": "Saudi Arabia",
  "sc": "Seychelles",
  "sd": "Sudan",
  "se": "Sweden",
  "sg": "Singapore",
  "si": "Slovenia",
  "sk": "Slovakia",
  "sl": "Sierra Leone",
  "sm": "San Marino",
  "sn": "Senegal",
  "so": "Somalia",
  "sr": "Suriname",
  "ss": "South Sudan",
  "sv": "El Salvador",
  "sy": "Syrian Arab Republic",
  "sz": "Eswatini",
  "td": "Chad",
  "tg": "Togo",
  "th": "Thailand",
  "tj": "Tajikistan",
  "tl": "Timor-Leste",
  "tm": "Turkmenistan",
  "tn": "Tunisia",
  "tr": "Türkiye",
  "tt": "Trinidad and Tobago",
  "tw": "Taiwan",
  "tz": "Tanzania",
  "ua": "Ukraine",
  "ug": "Uganda",
  "uk": 'United Kingdom',
  "us": "United States",
  "uy": "Uruguay",
  "uz": "Uzbekistan",
  "vc": "Saint Vincent and the Grenadines",
  "ve": "Venezuela",
  "vi": "Virgin Islands, U.S.",
  "vn": "Vietnam",
  "ye": "Yemen",
  "za": "South Africa",
  "zm": "Zambia",
  "zw": "Zimbabwe"
};

const ICONS = {
  check: `<svg><use href="#ic-check"/></svg>`,
  download: `<svg><use href="#ic-download"/></svg>`,
  play: `<svg><use href="#ic-play"/></svg>`,
  dots: `<svg><use href="#ic-dots"/></svg>`,
  fDroid: `<svg><use href="#ic-fdroid"/></svg>`,
  izzyOnDroid: `<svg><use href="#ic-izzyondroid"/></svg>`,
  galaxyStore: `<svg><use href="#ic-galaxystore"/></svg>`,
};

const DEFAULTS = {
  view: 'list',
  sort: 'req-desc',
  contributorSort: 'earned-desc',
  search: '',
  regex: false,
};

// Shared Intl instances — constructing these per rendered row is expensive.
/** @type {Intl.DateTimeFormat} */
const DATE_FORMATTER = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});
/** @type {Intl.NumberFormat} */
const COMPACT_NUMBER_FORMATTER = new Intl.NumberFormat(
  'en',
  /** @type {Intl.NumberFormatOptions} */ ({ notation: 'compact' }),
);
/** @type {Intl.NumberFormat} */
const NUMBER_FORMATTER = new Intl.NumberFormat();
/** Keep in sync with --secondary-rgb in styles.css. */
const SECONDARY_ACCENT_RGB = [188, 199, 219];
const SECONDARY_ACCENT = SECONDARY_ACCENT_RGB.join(', ');

/** @typedef {{ key: string, label: string, short: string, colorVar: string }} PrioritySlice */
/** @typedef {PrioritySlice & { count: number, color: string }} PriorityChartEntry */

/** @type {PrioritySlice[]} */
const PRIORITY_SLICES = [
  {
    key: 'Done',
    label: 'Done',
    short: 'Done',
    colorVar: '--chart-6',
  },
  {
    key: 'Critical',
    label: 'Critical',
    short: 'Crit',
    colorVar: '--chart-5',
  },
  {
    key: 'High',
    label: 'High',
    short: 'High',
    colorVar: '--chart-4',
  },
  {
    key: 'Medium',
    label: 'Medium',
    short: 'Med',
    colorVar: '--chart-10',
  },
  {
    key: 'Low',
    label: 'Low',
    short: 'Low',
    colorVar: '--chart-1',
  },
  {
    key: '—',
    label: 'Stale',
    short: '—',
    colorVar: '--outline',
  },
];

// ==========================================
// 2. STATE & DOM
// ==========================================

const App = {
  /** @type {AppEntry[]} */
  data: [],

  /** @type {AppState} */
  state: {
    view: 'list',
    sort: 'req-desc',
    search: '',
    regexMode: false,
    selected: new Set(),
    appTags: new Map(),
    filterMetadata: new Map(),
    activeFilters: new Set(),
    lastSelectedId: null,

    // Runtime
    idMap: new Map(),
    renderedCount: 0,
    currentData: [],
    existingIcons: [],
    /** Memoized icontool commands for dynamic package matches. */
    _dynamicMatchesCache: null,
    /** Precomputed component ID -> geo prefix used by list rows. */
    _geoPrefixById: null,

    actionMode: 'new',
    lowQualityActive: false,
    contributionActive: false,
    contribution: [],
    contributionOverrides: {},
    homeScreensData: [],
    existingSvgs: new Map(),
    setsStats: {},
    domainStats: {},
    domainStatsMode: 'requests',
    activityStats: [],
    prioritiesData: {},
    /** @type {Record<string, ContributorPoints>} */
    contributorPoints: {},
    trendingDeltas: {},
    lastUpdate: null,
    activeTab: 'requests',
    contributorSort: DEFAULTS.contributorSort,
    screensData: {},
    requestsGraph: {},
    screenSort: 'req-desc',
  },

  dom: {
    /** @type {HTMLDivElement} */
    container: /** @type {any} */ (document.getElementById('appContainer')),
    /** @type {HTMLDivElement} */
    listHeader: /** @type {any} */ (document.getElementById('listHeader')),
    /** @type {HTMLInputElement} */
    headerCheck: /** @type {any} */ (document.getElementById('headerCheck')),
    /** @type {HTMLDivElement} */
    headerSubtitle: /** @type {any} */ (document.getElementById('headerSubtitle')),
    /** @type {HTMLDivElement} */
    sentinel: /** @type {any} */ (document.getElementById('scrollSentinel')),

    /** @type {HTMLInputElement} */
    inputSearch: /** @type {any} */ (document.getElementById('searchInput')),
    /** @type {HTMLButtonElement} */
    clearBtn: /** @type {any} */ (document.getElementById('clearSearchBtn')),
    /** @type {HTMLButtonElement} */
    regexBtn: /** @type {any} */ (document.getElementById('regexBtn')),

    /** @type {HTMLDivElement} */
    filterBox: /** @type {any} */ (document.getElementById('filterContainer')),
    /** @type {HTMLButtonElement} */
    mobileFilterBtn: /** @type {any} */ (document.getElementById('mobileFilterBtn')),
    /** @type {HTMLSpanElement} */
    mobileFilterCount: /** @type {any} */ (document.getElementById('mobileFilterCount')),
    /** @type {HTMLElement} */
    mobileFilterMenu: /** @type {any} */ (document.getElementById('mobileFilterMenu')),
    /** @type {HTMLHeadingElement} */
    header: /** @type {any} */ (document.querySelector('.header-info h1')),
    /** @type {HTMLDivElement} */
    sbBar: /** @type {any} */ (document.getElementById('selectionBar')),
    /** @type {HTMLDivElement} */
    sbCount: /** @type {any} */ (document.getElementById('sbCount')),
    /** @type {HTMLButtonElement} */
    sbDownloadBtn: /** @type {any} */ (document.getElementById('sbDownloadBtn')),
    /** @type {HTMLButtonElement} */
    sbMenuBtn: /** @type {any} */ (document.getElementById('sbMenuBtn')),
    /** @type {HTMLElement} */
    rowMenu: /** @type {any} */ (document.getElementById('rowMenu')),
    /** @type {HTMLDivElement} */
    toastBox: /** @type {any} */ (document.getElementById('toastContainer')),
    /** @type {HTMLButtonElement} */
    sortBtn: /** @type {any} */ (document.getElementById('sortBtn')),
    /** @type {HTMLButtonElement} */
    viewBtn: /** @type {any} */ (document.getElementById('viewBtn')),
    /** @type {HTMLSpanElement} */
    viewLabel: /** @type {any} */ (document.getElementById('viewLabel')),
    /** @type {HTMLElement} */
    sortMenu: /** @type {any} */ (document.getElementById('sortMenu')),
    /** @type {HTMLSpanElement} */
    sortLabel: /** @type {any} */ (document.getElementById('sortLabel')),
    screenSortBtn: /** @type {HTMLButtonElement} */ (document.getElementById('screenSortBtn')),
    screenSortLabel: /** @type {HTMLSpanElement} */ (document.getElementById('screenSortLabel')),
    /** @type {string} */ defaultHeader: '',
  },
};

// ==========================================
// 3. UTILITIES
// ==========================================
const Utils = {
  /**
   * @param {number} unix
   * @returns {string}
   */
  formatDate(unix) {
    if (!unix) return '—';
    return DATE_FORMATTER.format(new Date(unix * 1000));
  },

  /**
   * @param {string} [str]
   * @returns {number}
   */
  parseInstalls(str) {
    if (!str) return -1;
    const clean = str.toString().replace(/[,+]/g, '');
    return parseInt(clean, 10) || 0;
  },

  /**
   * @param {string} label
   * @returns {string}
   */
  sanitizeDrawableName(label) {
    if (!label) return 'unknown';
    // If name has ~~, use the right side
    const tildeIdx = label.indexOf('~~');
    if (tildeIdx !== -1) {
      label = label.slice(tildeIdx + 2).trim();
    }
    let name = label.replace(/&amp;/g, ' and ').replace(/&/g, ' and ');
    name = name.replace(/['\u2019`]/g, '');
    name = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    name = name.toLowerCase().replace(/[^a-z0-9]+/g, '_');
    name = name.replace(/^_+|_+$/g, '');
    if (/^[0-9]/.test(name)) name = '_' + name;
    return name || 'icon';
  },

  /**
   * @param {string} rawQuery
   * @returns {{ text: string; tags: Set<string> }}
   */
  parseSearchQuery(rawQuery) {
    const result = { text: '', tags: new Set() };
    const tokenRegex = /\b(?:is|tag|in):([a-z0-9-_]+)\b/gi;

    const cleanQuery = rawQuery.replace(tokenRegex, (_, tag) => {
      const lowerTag = tag.toLowerCase();
      if (CONFIG.data.filters.includes(lowerTag)) {
        result.tags.add(lowerTag);
      }
      return '';
    });

    result.text = cleanQuery.trim();
    return result;
  },

  /**
   * @param {AppEntry} app
   * @returns {string}
   */
  generateXml(app) {
    const cmp = app.componentName;
    const name = app.label.replace(/&/g, '&amp;').replace(/"/g, '&quot;'); // Escape for XML
    const draw = Utils.sanitizeDrawableName(app.label);
    return `<item component="ComponentInfo{${cmp}}" drawable="${draw}" name="${name}" />`;
  },

  /**
   * @param {string} id
   * @returns {string[]}
   */
  getTagsForApp(id) {
    /** @type {string[]} */
    const tags = [];
    const appTags = App.state.appTags.get(id);
    if (appTags) {
      CONFIG.data.filters.forEach((fid) => {
        if (appTags.has(fid)) tags.push(fid);
      });
    }
    return tags;
  },

  /**
   * @param {string} id
   * @param {Set<string>} s
   */
  mutualExclusiveTags(id, s) {
    if (id === 'unlabeled') {
      if (s.has('unlabeled')) {
        s.delete('unlabeled'); // Toggle Off
      } else {
        s.clear(); // Clear others
        s.add('unlabeled'); // Toggle On
      }
    } else {
      // Clicking a normal filter
      if (s.has('unlabeled')) {
        s.delete('unlabeled'); // Clear unlabeled if active
      }

      // Standard Toggle
      if (s.has(id)) s.delete(id);
      else s.add(id);
    }
  },

  /**
   * @param {string} dateStr
   * @returns {string}
   */
  timeAgo(dateStr) {
    const now = new Date();
    const then = new Date(dateStr + 'T00:00:00');
    const diff = now.getTime() - then.getTime();
    const days = Math.floor(diff / 86400000);
    if (days > 30) {
      return new Date(dateStr).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
    }
    if (days === 0) return 'Today';
    if (days === 1) return '1d';
    return `${days}d`;
  },

  /**
   * @param {number} num
   * @returns {string}
   */
  compactNumber(num) {
      if (num >= 1000000000) return parseFloat((num / 1000000000).toFixed(1)) + 'B';
      if (num >= 1000000) return parseFloat((num / 1000000).toFixed(1)) + 'M';
      if (num >= 1000) return parseFloat((num / 1000).toFixed(1)) + 'K';
      return num.toString();
  },

  /**
   * @param {Element | null | undefined} element
   * @param {boolean} hidden
   */
  setHidden(element, hidden) {
    if (!(element instanceof HTMLElement || element instanceof SVGElement)) {
      return;
    }
    element.classList.toggle('is-hidden', hidden);
  },

  /**
   * @param {Event} event
   */
  handleImageError(event) {
    const target = event.target;
    if (!(target instanceof HTMLImageElement)) return;

    const errorMode = target.dataset.errorMode;
    if (errorMode === 'hide-wrapper') {
      target.closest('.existing-svg-wrapper')?.classList.add('is-hidden');
      return;
    }

    target.classList.add('is-hidden');

    if (errorMode === 'show-next-fallback') {
      const fallback = target.nextElementSibling;
      if (fallback instanceof HTMLElement) {
        fallback.classList.remove('is-hidden');
      }
    }
  },
};

// ==========================================
// 4. TEMPLATES
// ==========================================
const Templates = {
  /**
   * @param {AppEntry} app
   * @param {boolean} isSelected
   * @param {string[]} tags
   * @param {string} iconUrl
   * @param {string} firstStr
   * @param {string} lastStr
   * @returns {string}
   */
  listRow(app, isSelected, tags, iconUrl, firstStr, lastStr) {
    const id = app.componentName;
    const name = app.label;
    const pkg = id.split('/')[0];
    const idPrefix = App.state._geoPrefixById?.get(id) || '';

    const isUnknown = app.drawable === 'unknown' || name === '(Unknown App)';
    const existingDrawable = App.state.existingSvgs
      ? App.state.existingSvgs.get(id)
      : null;
    const appNameClass = isUnknown ? 'app-name is-hidden' : 'app-name';

    const tagHtml = tags.map((tagId) => {
      const meta = App.state.filterMetadata.get(tagId);
      const label = meta ? meta.label : tagId;
      const desc = meta ? meta.description : '';
      return `<span class="status-pill status-${tagId}" title="${desc}">${label}</span>`;
    }).join('');

    const existingSvgHtml = existingDrawable
      ? `<span class="existing-svg-wrapper">
         <img src="${CONFIG.data.svgPath}${existingDrawable}.svg" 
              class="existing-svg" 
              alt="Icon of '${existingDrawable}'"
              title="${existingDrawable}.svg"
              loading="lazy"
        data-error-mode="hide-wrapper" />
       </span>`
      : '';

    const iconHtml = isUnknown
      ? `<div class="fallback-icon-row">No Icon</div>`
      : `<img src="${iconUrl}" class="requested-icon" loading="lazy" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex'" alt="${name}" />
         <div class="fallback-icon-row" style="display:none">No Icon</div>`;

    const installsRaw = app.installs ? app.installs.replace(/[,+]/g, '') : null;
    const displayInstalls = installsRaw
      ? COMPACT_NUMBER_FORMATTER.format(parseInt(installsRaw)) + '+'
      : '—';
    const installsTitle = installsRaw && installsRaw !== '0'
      ? `${app.installs} installs in Play Store`
      : 'Installs data unavailable';
    const trendingDelta = App.state.trendingDeltas[app.componentName];
    const reqValue = App.state.setsStats[pkg] || app.requestCount;
    const isSet = App.state.setsStats[pkg] !== undefined;
    const displayReq = isSet
      ? `<span title="Combined requests for this package.">${NUMBER_FORMATTER.format(reqValue)}S</span>`
      : NUMBER_FORMATTER.format(reqValue);

    return `
      <div class="list-row ${isSelected ? 'selected' : ''}"
        data-id="${id}"
        tabindex="0" 
        role="row" 
        aria-selected="${isSelected}">
        <div class="check-col">
          <input type="checkbox" ${
      isSelected ? 'checked' : ''
    } class="row-checkbox" tabindex="-1" />
        </div>
        <div class="icon">${iconHtml}</div>
        <div class="name-col">
          <div class="name-content">
            ${existingSvgHtml}
            <div class="name-details">
              <div class="name-row">
                ${tagHtml}
                <span class="${appNameClass}">${name}</span>
              </div>
              <span class="item-sub" title="${id}">ID: ${idPrefix}${id}</span>
            </div>
          </div>
        </div>
        <div class="col req">${displayReq}${
      trendingDelta
        ? ` <span class="trend-indicator" title="Growth from latest email import.">↑${trendingDelta}</span>`
        : ''
    }</div>
        <div class="col roi priority-${(app.priority || 'low').toLowerCase()}" title="ROI: ${app.roi_score ? Utils.compactNumber(app.roi_score) : '—'}">${app.priority || '—'}</div>
        ${(() => {
          const points = App.state.prioritiesData?.[id] || null;
          if (!points) return '<div class="col points">—</div>';
          
          const sum = points.sum || 0;
          const count = points.count || 0;
          const suffixes = { '5': '1st', '4': '2nd', '3': '3rd', '2': '4th', '1': '5th' };
          
          const parts = ['5', '4', '3', '2', '1']
            .filter(k => points[k] > 0)
            .map(k => `${points[k]} for ${suffixes[/** @type {keyof typeof suffixes} */ (k)]}`);
            
          const details = parts.length > 0 ? parts.join(', ') : 'No votes';
            
          return `
            <div class="col points date-col" title="${details}">
              <div>${sum}</div>
              <div>${count} vote${count !== 1 ? 's' : ''}</div>
            </div>
          `;
        })()}
        <div class="col install" title="${installsTitle}">${displayInstalls}</div>
        <div class="col first date-col">
          <div>${firstStr}</div>
          <div>Last: ${lastStr}</div>
        </div>
        <div class="actions-col">
          <a class="action-btn" href="https://www.google.com/search?q=%22${pkg}%22" target="_blank" title="Google Search">
              <svg><use href="#ic-web-search"/></svg>
          </a>
          <a class="action-btn" href="${CONFIG.urls.playStore}${pkg}" target="_blank" title="Play Store"
            tabindex="0" role="button" aria-label="Play Store" >${ICONS.play}</a>
          <div class="action-btn ctx-trigger" title="More actions"
            tabindex="0" 
            role="button" 
            aria-label="More actions" 
            aria-haspopup="true">${ICONS.dots}</div>
        </div>
      </div>
    `;
  },

  /**
   * @param {AppEntry} app
   * @param {string[]} tags
   * @param {boolean} isSelected
   * @param {string} iconUrl
   * @returns {string}
   */
  gridCard(app, tags, isSelected, iconUrl) {
    const id = app.componentName;
    const isUnknown = app.drawable === 'unknown';

    let contentHtml;
    const label = app.label === '(Unknown App)' ? id.split('/')[0] : app.label;

    if (isUnknown) {
      contentHtml = `
        <div class="fallback-icon-grid">
          <div class="fallback-icon-grid-title">No Icon</div>
          <div class="fallback-icon-grid-label">${label}</div>
        </div>
      `;
    } else {
      contentHtml =
        `<img src="${iconUrl}" loading="lazy" data-error-mode="show-next-fallback" alt="${label}" />
      <div class="fallback-icon-grid is-hidden">No Icon</div>`;
    }
    
    const tagHtml = tags
      .filter((tagId) => tagId === 'plan')
      .map((tagId) => {
        const meta = App.state.filterMetadata.get(tagId);
        const label = meta ? meta.label : tagId;
        const desc = meta ? meta.description : `Tagged with "${tagId}"`;
        return `<span class="status-pill status-${tagId}" title="${desc}">${label}</span>`;
      })
      .join('');

    return `
      <div class="grid-card ${
      isSelected ? 'selected' : ''
    }" data-id="${id}" title="${label}\nRequests: ${app.requestCount ?? 0}\nImpact: ${app.priority || '—'}\nPoints: ${App.state.prioritiesData?.[id]?.sum ?? '—'}\nInstalls: ${app.installs ? COMPACT_NUMBER_FORMATTER.format(parseInt(app.installs.replace(/[,+]/g, ''))) + '+' : '—'}\nFirst time: ${Utils.formatDate(app.firstAppearance)}"
        tabindex="0" role="checkbox" aria-checked="${isSelected}">
        ${contentHtml}
        <div class="grid-overlay-tags">${tagHtml}</div>
        <div class="grid-overlay-check">
          <input type="checkbox" ${isSelected ? 'checked' : ''} tabindex="-1">
        </div>
      </div>
    `;
  },

  /**
   * @param {{ drawable: string, name: string, component: string }} icon
   * @returns {string}
   */
  libraryIconCard(icon) {
    const svgUrl =
      `${CONFIG.data.svgPath}${icon.drawable}.svg`;
    return `
          <div class="library-icon-card"
              data-drawable="${icon.drawable}"
              data-component="${icon.component}"
              title="${icon.name}\n${icon.drawable}.svg">
              <img src="${svgUrl}" 
                  alt="${icon.name}" 
                  loading="lazy"
                  onerror="this.parentElement.remove()" />
          </div>
      `;
  },

  /**
   * @param {Icon} icon
   */
  libraryIconMenu(icon) {
    const svgUrl =
      `${CONFIG.data.svgPath}${icon.drawable}.svg`;
    const githubUrl =
      `https://github.com/LawnchairLauncher/lawnicons/blob/develop/svgs/${icon.drawable}.svg`;
    return `
          <div class="ctx-item" tabindex="0" role="menuitem" data-action="library-download-svg" data-url="${svgUrl}" data-drawable="${icon.drawable}">
              ${ICONS.download} <span>Download SVG</span>
          </div>
          <div class="ctx-item" tabindex="0" role="menuitem" data-action="open-link" data-url="${githubUrl}">
              <svg><use href="#ic-github"/></svg> <span>Open on GitHub</span>
          </div>
          <div class="ctx-divider"></div>
          <div class="ctx-section">Copy</div>
          <div class="ctx-item" tabindex="0" role="menuitem" data-action="library-copy-svg" data-drawable="${icon.drawable}">
              <span>as SVG</span>
          </div>
          <div class="ctx-item" tabindex="0" role="menuitem" data-action="library-copy-name" data-drawable="${icon.drawable}">
              <span>icon name</span>
          </div>
      `;
  },

  /**
   * @returns {string}
   */
  addHomeScreenCard() {
    const subreddits = [
      'AndroidHomescreen',
      'androidthemes',
      'LawnchairLauncher',
      'SmartLauncher',
      'OneUIHomescreens',
      'NiagaraLauncher',
    ];

    const redditLinks = subreddits.map((name) =>
      `<a class="link" href="https://www.reddit.com/r/${name}/" target="_blank" rel="noopener">r/${name}</a>`
    ).join('');

    return `
      <div class="card add-home-screen-card">
        <div class="card-header">
          <span class="card-title">Share your home screen</span>
        </div>
        <p class="card-sub">We add the best setups you share to our Discord and relevant subreddits.</p>
        <a class="link" href="https://discord.gg/3x8qNWxgGZ" target="_blank" rel="noopener">#home-screens in Discord</a>
        <div class="reddit-links">${redditLinks}</div>
      </div>
    `;
  },

  /**
   * @returns {string}
   */
  pointsInfoCard() {
    return `
      <div class="card add-points-card">
        <div class="card-header">
          <span class="card-title">Boost the requests you care about</span>
        </div>
        <p class="card-sub">Contributors earn points for adding new icons to Lawnicons. You can spend points to raise the priority of any request right from the dashboard.</p>
        <a class="link" href="https://github.com/LawnchairLauncher/lawnicons/blob/develop/contribution-points/README.md" target="_blank" rel="noopener">Contributor points</a>
      </div>
    `;
  },

  /**
   * @returns {string}
   */
  emptyState() {
    return `
      <div class="empty-state">
        <svg><use href="#ic-search"/></svg>
        <h3>No requests found</h3>
        <p>Try adjusting your search or filters.</p>
      </div>
    `;
  },

  /**
   * @param {{ rank: number, nick: string, earned: number, spent: number, boosted: number, balance: number, icons: number, accent: number[] }[]} rows
   * @returns {string}
   */
  contributorLeaderboard(rows) {
    const escape = (/** @type {string} */ value) => String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
    const exactWithUnit = (
      /** @type {number} */ value,
      /** @type {string} */ unit,
    ) => `${NUMBER_FORMATTER.format(value)} ${unit}${value === 1 ? '' : 's'}`;
    const compact = (/** @type {number} */ value) => Utils.compactNumber(value);
    const accent = (/** @type {number[]} */ value) =>
      Array.isArray(value) && value.length === 3 &&
        value.every((v) => Number.isInteger(v) && v >= 0 && v <= 255)
        ? value.join(', ')
        : SECONDARY_ACCENT;

    const cards = rows.length
      ? rows.map((row) => {
        const nick = escape(row.nick);
        const login = encodeURIComponent(row.nick);
        const profileUrl = `https://github.com/${login}`;
        const spendsUrl =
          `https://github.com/LawnchairLauncher/lawnicons/blob/develop/contribution-points/contributors/${login}.txt`;
        const initial = escape(row.nick.charAt(0).toUpperCase());
        const cardAccent = accent(row.accent);
        const rankClass = row.rank <= 3 ? ` rank-${row.rank}` : '';
        return `
        <article class="contributor-card" style="--leaderboard-accent: ${cardAccent};">
          <a class="contributor-card-open" href="${profileUrl}"
             target="_blank" rel="noopener noreferrer"
             aria-label="Open ${nick} on GitHub"></a>
          <span class="contributor-card-art" aria-hidden="true">
            <img class="contributor-avatar"
                 src="${CONFIG.data.avatarsPath}${login}.webp"
                 alt="" width="200" height="200" loading="lazy"
                 data-error-mode="show-next-fallback"
                 onerror="Utils.handleImageError(event)" />
            <span class="contributor-avatar-fallback is-hidden">${initial}</span>
          </span>
          <span class="contributor-card-header">
            <span class="contributor-card-top${rankClass}">
              <span class="contributor-card-rank">#${row.rank}</span>
              <span class="contributor-card-icons"
                    title="${exactWithUnit(row.icons, 'icon')}">${compact(row.icons)} ${row.icons === 1 ? 'icon' : 'icons'}</span>
            </span>
            <span class="contributor-card-nick" title="${nick}">${nick}</span>
            <span class="contributor-card-links">
              <a class="contributor-card-icon-link" href="${spendsUrl}"
                 target="_blank" rel="noopener noreferrer"
                 title="View points"
                 aria-label="View points">
                <svg><use href="#ic-spends"/></svg>
              </a>
            </span>
          </span>
          <span class="contributor-card-stats">
            <span class="contributor-stat-group">
              <span class="stat-values">
                <span class="stat-value" title="${exactWithUnit(row.balance, 'point')} balance">${compact(row.balance)}</span>
                <span class="stat-value secondary" title="${exactWithUnit(row.earned, 'point')} earned">+${compact(row.earned)}</span>
                <span class="stat-value secondary" title="${exactWithUnit(row.spent, 'point')} spent">-${compact(row.spent)}</span>
              </span>
              <span class="stat-label">points balance</span>
            </span>
            <span class="contributor-stat-group boosted">
              <span class="stat-value" title="${exactWithUnit(row.boosted, 'request')} boosted">${compact(row.boosted)}</span>
              <span class="stat-label">requests boosted</span>
            </span>
          </span>
        </article>
      `;
      }).join('')
      : '<div class="contributor-empty">No points recorded yet.</div>';

    return `
      <section class="contributor-card-grid" aria-label="Top icon creators">
        ${this.pointsInfoCard()}
        ${cards}
      </section>
    `;
  },

  /**
   * @param {AppEntry} app
   * @returns {string}
   */
  rowMenu(app) {
    const id = app.componentName;
    const pkg = id.split('/')[0];

    return `
      <div class="ctx-item" tabindex="0" role="menuitem" data-action="open-link" data-url="${CONFIG.urls.fDroid}${pkg}">
        ${ICONS.fDroid} <span>F-Droid</span>
      </div>
      <div class="ctx-item" tabindex="0" role="menuitem" data-action="open-link" data-url="${CONFIG.urls.izzy}${pkg}">
        ${ICONS.izzyOnDroid} <span>IzzyOnDroid</span>
      </div>
      <div class="ctx-item" tabindex="0" role="menuitem" data-action="open-link" data-url="${CONFIG.urls.galaxyStore}${pkg}">
        ${ICONS.galaxyStore} <span>Galaxy Store</span>
      </div>
      <div class="ctx-divider"></div>
      <div class="ctx-section">Copy</div>
      <div class="ctx-item" tabindex="0" role="menuitem" data-action="copy-appfilter-entry" data-id="${id}">
        <span>appfilter.xml</span>
      </div>
      <div class="ctx-item" tabindex="0" role="menuitem" data-action="copy-name-id-entry" data-id="${id}">
        <span>name & app ID</span>
      </div>
      <div class="ctx-item" tabindex="0" role="menuitem" data-action="copy-app-id" data-id="${id}">
        <span>app ID</span>
      </div>
      <div class="ctx-item" tabindex="0" role="menuitem" data-action="copy-pkg-entry" data-id="${id}">
        <span>package name</span>
      </div>
      <div class="ctx-item" tabindex="0" role="menuitem" data-action="copy-filter-entry" data-id="${id}">
        <span>as filter entry</span>
      </div>
      </div>
    `;
  },

  /**
   * @param {{ value: string, label: string }[]} options
   * @param {string} activeValue
   * @returns {string}
   */
  sortMenuItems(options, activeValue) {
    return options.map((opt) => `
      <div class="ctx-item ${
      activeValue === opt.value ? 'active' : ''
    }" tabindex="0" role="menuitemradio" aria-checked="${
      activeValue === opt.value
    }" data-action="sort-option" data-value="${opt.value}">
        <span>${opt.label}</span>
      </div>
    `).join('');
  },

  /**
   * @param {AppEntry} app
   * @param {string} iconUrl
   * @returns {string}
   */
  contributionRow(app, iconUrl) {
    const id = app.componentName;
    const overrides = App.state.contributionOverrides[id] || {};
    const name = (overrides.label !== undefined ? overrides.label : app.label)
      .replace(/&/g, '&amp;');
    const pkg = id.split('/')[0];
    const originalDrawable = app.drawable;
    const isUnknown = originalDrawable === 'unknown' ||
      name === '(Unknown App)';

    const rawSvg = Utils.sanitizeDrawableName(name);
    // In contribution plan: only latin names are valid; icon/unknown fallbacks become empty
    const hasLatin = /[a-z]/.test(rawSvg) && rawSvg !== 'icon' && rawSvg !== 'unknown';
    const defaultSvg = hasLatin ? rawSvg : '';
    const drawable = overrides.drawable !== undefined
      ? overrides.drawable
      : defaultSvg;

    const mode = (overrides.mode === 'link') ? 'link' : 'new';

    const existingIcon = App.state.existingIcons.find((icon) =>
      icon.drawable === drawable
    );
    const existsInLibrary = !!existingIcon;
    const isCustom = overrides.drawable && drawable !== defaultSvg;
    const svgHint = existsInLibrary
      ? 'Name in use.'
      : (isCustom ? 'Custom.' : 'Generated from name.');
    const libraryTitle = existingIcon
      ? `${existingIcon.name}\n${drawable}.svg`
      : 'Found in Lawnicons.';

    const libraryIconHtml = existsInLibrary
      ? `<span class="library-icon-card" title="${libraryTitle}">
                <img src="${CONFIG.data.svgPath}${drawable}.svg" 
                      alt="${drawable}" 
                      loading="lazy"
                      onerror="this.parentElement.remove()" />
            </span>`
      : '';

    const iconHtml = isUnknown
      ? `<div class="fallback-icon-row">No Icon</div>`
      : `<img src="${iconUrl}" class="requested-icon" loading="lazy" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex'" alt="${name}" />
            <div class="fallback-icon-row" style="display:none">No Icon</div>`;

    return `
          <div class="contribution-row" data-id="${id}">
              <div class="col mode">
              <select class="chip mode-select" data-action="mode-select" data-id="${id}">
                <option value="new" ${
      mode === 'new' ? 'selected' : ''
    }>New</option>
                <option value="link" ${
      mode === 'link' ? 'selected' : ''
    }>Link</option>
                <option disabled>──────────</option>
                <option value="set-all-new">Set all to new</option>
                <option value="set-all-link">Set all to link</option>
              </select>
              </div>
              <div class="icon">${iconHtml}</div>
              <div class="name-col">
                  <div class="name-details">
                      <div class="name-row">
                          <input type="text" class="contribution-name-input" value="${name}" data-id="${id}" data-field="label" oninput="UI.updateContributionField(this)" title="Icon name" />
                      </div>
                      <span class="item-sub" title="${id}">ID: ${id}</span>
                  </div>
              </div>
              <div class="col svg-name">
                  <input type="text" class="contribution-svg-input" value="${drawable}" data-id="${id}" data-field="drawable" oninput="UI.updateContributionField(this)" title="SVG name" />
                  <span class="item-sub">${svgHint}</span>
              </div>
              <div class="col library-icon">
                  ${libraryIconHtml}
              </div>
              <div class="actions-col">
                  <a class="action-btn" href="https://www.google.com/search?q=%22${pkg}%22" target="_blank" title="Google Search">
                      <svg><use href="#ic-web-search"/></svg>
                  </a>
                  <a class="action-btn" href="${CONFIG.urls.playStore}${pkg}" target="_blank" title="Play Store">
                      ${ICONS.play}
                  </a>
                  <div class="action-btn ctx-trigger" title="More actions" tabindex="0" role="button" aria-label="More actions" aria-haspopup="true">
                      ${ICONS.dots}
                  </div>
              </div>
          </div>
      `;
  },

  /** @param {AppEntry} app */
  contributionRowMenu(app) {
    const pkg = app.componentName.split('/')[0];
    return `
          <div class="ctx-item" tabindex="0" role="menuitem" data-action="open-link" data-url="${CONFIG.urls.fDroid}${pkg}">
              ${ICONS.fDroid} <span>F-Droid</span>
          </div>
          <div class="ctx-item" tabindex="0" role="menuitem" data-action="open-link" data-url="${CONFIG.urls.izzy}${pkg}">
              ${ICONS.izzyOnDroid} <span>IzzyOnDroid</span>
          </div>
          <div class="ctx-item" tabindex="0" role="menuitem" data-action="open-link" data-url="${CONFIG.urls.galaxyStore}${pkg}">
              ${ICONS.galaxyStore} <span>Galaxy Store</span>
          </div>
          <div class="ctx-divider"></div>
          <div class="ctx-item" tabindex="0" role="menuitem" data-action="restore-original" data-id="${app.componentName}">
            <span>Restore original</span>
          </div>
          <div class="ctx-item" tabindex="0" role="menuitem" data-action="remove-from-contribution" data-id="${app.componentName}">
              <span>Remove</span>
          </div>
      `;
  },

  /**
   * @param {DomainEntry[]} entries
   * @param {number} max
   * @param {string} [mode]
   * @returns {string}
   */
  domainStatsCard(entries, max, mode = 'requests') {
    return `<div class="card-chart has-bars">
      ${entries.map(([domain, done, requests, total, global, metric]) => {
        const shortDomain = domain.length > 3 ? domain.slice(0, 3) : domain;
        
        let bars;
        if (mode === 'requests') {
          const doneH = (done / max * 100).toFixed(0);
          const directH = ((requests - (global || 0)) / max * 100).toFixed(0);
          const globalH = ((global || 0) / max * 100).toFixed(0);
          bars = `<div class="domain-col-fill domain-col-global" style="height:${globalH}%"></div>
                  <div class="domain-col-fill domain-col-requests" style="height:${directH}%"></div>
                  <div class="domain-col-fill domain-col-done" style="height:${doneH}%"></div>`;
        } else if (mode === 'local') {
          const lightH = metric.toFixed(0);
          const darkH = (100 - metric).toFixed(0);
          bars = `<div class="domain-col-fill domain-col-global" style="height:${darkH}%"></div>
                  <div class="domain-col-fill domain-col-done" style="height:${lightH}%"></div>`;
        } else {
          const uncoveredH = metric.toFixed(0);
          const coveredH = (100 - metric).toFixed(0);
          bars = `<div class="domain-col-fill domain-col-global" style="height:${uncoveredH}%"></div>
                  <div class="domain-col-fill domain-col-done" style="height:${coveredH}%"></div>`;
        }
        
        return `<div class="domain-col" data-action="domain-filter" data-domain="${domain}" data-done="${done}" data-requests="${requests}" data-total="${total}" data-global="${global || 0}">
          ${bars}
          <span class="chart-label">${shortDomain}</span>
        </div>`;
      }).join('')}
    </div>
    <div class="tooltip"></div>`;
  },

  /**
   * @param {string} domain
   * @param {number} done
   * @param {number} requests
   * @param {number} total
   * @param {string} mode
   * @param {number} extraValue
   * @param {number} population
   * @param {number} global
   * @returns {string}
   */
  domainStatsTooltip(domain, done, requests, total, mode, extraValue, population, global) {
    const pct = total ? (done / total * 100).toFixed(1) : 0;
    const countryName = COUNTRIES[/** @type {keyof typeof COUNTRIES} */ (domain)] || domain;
    let extra = '';
    if (mode === 'local' && extraValue && population > 0) {
      const pctLocals = (extraValue / 1_000_000 / population * 100).toFixed(1);
      extra = `<div class="tooltip-value">Affects ${pctLocals}% locals</div>`;
    } else if (mode === 'coverage') {
      extra = `<div class="tooltip-value">${((requests / total) * 100).toFixed(1)}% uncovered</div>`;
    }
    let globalHtml = '';
    if (global > 0) {
      globalHtml = `<div class="tooltip-value">${global} non-geo</div>`;
    }
    return `<div class="tooltip-label">${countryName}</div>
      ${globalHtml}
      <div class="tooltip-value">${requests - global} local ${requests - global === 1 ? 'request' : 'requests'}</div>
      <div class="tooltip-value">${done} done (${pct}%)</div>${extra}`;
  },

  /**
   * @param {PriorityChartEntry[]} entries
   * @returns {string}
   */
  priorityTooltip(entries) {
    const rows = [
      ...entries.filter((entry) => entry.key !== 'Done'),
      ...entries.filter((entry) => entry.key === 'Done'),
    ];
    return `<div class="tooltip-label">Icon requests</div>${
      rows.map((entry) =>
        `<div class="tooltip-value priority-tooltip-row">
          <span class="tooltip-swatch" style="--slice-color: ${entry.color}"></span>
          <span>${entry.label}</span>
          <span class="priority-tooltip-value">${Utils.compactNumber(entry.count)}</span>
        </div>`
      ).join('')
    }`;
  },

  /**
   * @param {string} pathResolved
   * @param {string} addedDots
   * @param {string} dayLabels
   * @returns {string}
   */
  activityCard(pathResolved, addedDots, dayLabels) {
    return `<div class="card-chart activity-card-chart">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" class="activity-svg">
        <line x1="0" y1="100" x2="100" y2="100" class="activity-zero" />
        <path d="${pathResolved}" class="activity-line activity-done" />
      </svg>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" class="activity-dots-svg">
        ${addedDots}
      </svg>
      <div class="activity-days">${dayLabels}</div>
    </div>
    <div class="tooltip"></div>`;
  },

  /**
   * @returns {string}
   */
  activityCardEmpty() {
    return `<div class="card-chart card-chart-empty">Collecting data…</div>`;
  },

  /**
   * @param {string} formattedDate
   * @param {number} added
   * @param {number} fulfilled
   * @returns {string}
   */
  activityTooltip(formattedDate, added, fulfilled) {
    let html = `<div class="tooltip-label">${formattedDate}</div>`;
    if (added > 0) {
      html += `<div class="tooltip-value tooltip-value-primary">${added} new</div>`;
    }
    if (fulfilled > 0) {
      html += `<div class="tooltip-value tooltip-value-done">${fulfilled} done</div>`;
    }
    return html;
  },

  /**
   * @param {string} id
   * @param {string} label
   * @param {boolean} isActive
   * @returns {string}
   */
  mobileFilterItem(id, label, isActive) {
    return `
      <div class="ctx-item ${
      isActive ? 'active' : ''
    }" data-action="mobile-filter-toggle" data-filter-id="${id}" tabindex="0" role="menuitemcheckbox" aria-checked="${isActive}">
        <span class="check-icon">${ICONS.check}</span>
        <span>${label}</span>
      </div>
    `;
  },

  /**
   * @returns {string}
   */
  selectionBarMenu() {
    return `
      <div class="ctx-item" role="menuitem" tabindex="0" data-action="sb-download-metadata">
        ${ICONS.download}<span>Download metadata</span>
      </div>
      <div class="ctx-item" role="menuitem" tabindex="0" data-action="sb-remove-from-plan">
        <span>Remove from plan</span>
      </div>
      <div class="ctx-divider"></div>
      <div class="ctx-section">Copy</div>
      <div class="ctx-item" role="menuitem" tabindex="0" data-action="sb-copy-appfilter">
        <span>appfilter.xml</span>
      </div>
      <div class="ctx-item" role="menuitem" tabindex="0" data-action="sb-copy-nameid">
        <span>names and app IDs</span>
      </div>
      <div class="ctx-item" role="menuitem" tabindex="0" data-action="sb-copy-app-ids">
        <span>app IDs</span>
      </div>
      <div class="ctx-item" role="menuitem" tabindex="0" data-action="sb-copy-pkgs">
        <span>package names</span>
      </div>
      <div class="ctx-item" role="menuitem" tabindex="0" data-action="sb-copy-filter-entries">
        <span>as filter entry</span>
      </div>
    `;
  },

  /**
   * @param {string[]} matches
   * @returns {string}
   */
  regexAutocompleteList(matches) {
    return matches.map((domain) => `
      <div class="autocomplete-item" tabindex="0" role="option" data-action="regex-suggestion" data-value="^${domain}\\.">^${domain}\\.</div>
    `).join('');
  },
};

const Components = {
  Toast: {
    /** @type {Set<string>} */
    activeToasts: new Set(),

    /**
     * @param {string} text
     * @param {"info" | "success" | "error"} [type]
     * @param {{ duration?: number, action?: () => void }} [opts]
     */
    show(text, type = 'info', opts = {}) {
      const key = `${text}-${type}`;
      if (this.activeToasts.has(key)) return;

      if (App.dom.toastBox.children.length >= 3) {
        const first = App.dom.toastBox.firstElementChild;
        if (first) this.remove(/** @type {HTMLElement} */ (first));
      }

      const el = document.createElement('div');
      el.className = `toast toast-${type}`;
      el.dataset.key = key;
      this.activeToasts.add(key);

      let iconSvg = '';
      if (type === 'error') iconSvg = `<svg><use href="#ic-error"/></svg>`;
      if (type === 'success') iconSvg = `<svg><use href="#ic-download"/></svg>`;

      if (opts.action) {
        const link = document.createElement('span');
        link.className = 'link';
        link.textContent = text;
        link.addEventListener('click', () => {
          opts.action?.();
          this.remove(el);
        });
        el.innerHTML = iconSvg;
        el.appendChild(link);
      } else {
        el.innerHTML = `${iconSvg} ${text}`;
      }

      App.dom.toastBox.appendChild(el);

      setTimeout(() => this.remove(el), opts.duration ?? 2500);
    },

    /**
     * @param {HTMLElement} el
     */
    remove(el) {
      if (el.classList.contains('hiding')) return;
      if (el.dataset.key) this.activeToasts.delete(el.dataset.key);
      el.classList.add('hiding');
      el.addEventListener('animationend', () => el.remove());
    },
  },

  Tooltip: {
    /**
     * Display and position a tooltip.
     * @param {HTMLElement} el - The tooltip DOM element.
     * @param {string} html - HTML content to display.
     * @param {number} left - Target X coordinate (usually mouse or anchor left).
     * @param {number} top - Target Y coordinate (usually mouse or anchor top).
    * @param {
    HTMLElement | null
  }[container] - Optional parent to bound positioning within.
     */
    show(el, html, left, top, container = null) {
      if (!el) return;

      // 1. Inject Content
      el.innerHTML = html;
      el.style.display = 'block';

      // 3. Collision Detection (Right Edge)
      const tooltipWidth = el.offsetWidth || 150;

      // If parent container is used, get its relative offset to window
      const containerLeft = container
        ? container.getBoundingClientRect().left
        : 0;

      if (containerLeft + left + tooltipWidth > innerWidth - 10) {
        // Flip to the left side of the cursor if no room on the right
        left = left - tooltipWidth - 12;
      }

      // 4. Apply Styles
      el.style.left = `${left}px`;
      el.style.top = `${top}px`;

      el.classList.add('visible');
    },

    /**
     * Hide the tooltip.
     * @param {HTMLElement} el - The tooltip DOM element.
     */
    hide(el) {
      if (el) {
        el.classList.remove('visible');
        el.innerHTML = '';
      }
    },
  },
};

// ==========================================
// 6. ACTIONS
// ==========================================
const Actions = {
  /**
   * @param {string} id
   * @param {MouseEvent | KeyboardEvent | null} [event]
   */
  toggleSelection(id, event = null) {
    const s = App.state.selected;
    const currentIdx = App.state.currentData.findIndex((a) =>
      a.componentName === id
    );

    // Handle Shift Click
    if (
      event && /** @type {MouseEvent} */ (event).shiftKey &&
      App.state.lastSelectedId
    ) {
      const lastIdx = App.state.currentData.findIndex((a) =>
        a.componentName === App.state.lastSelectedId
      );

      getSelection()?.removeAllRanges();

      if (lastIdx !== -1 && currentIdx !== -1) {
        const start = Math.min(lastIdx, currentIdx);
        const end = Math.max(lastIdx, currentIdx);
        const range = App.state.currentData.slice(start, end + 1);

        range.forEach((app) => {
          s.add(app.componentName);
          UI.updateItemVisuals(app.componentName);
        });

        UI.updateHeader();
        return;
      }
    }

    if (s.has(id)) s.delete(id);
    else s.add(id);

    App.state.lastSelectedId = id;

    UI.updateItemVisuals(id);
    UI.updateHeader();
    UI.updateSelectionBar();
  },

  /**
   * @param {boolean} isChecked
   */
  toggleSelectAll(isChecked) {
    if (isChecked) {
      App.state.currentData.forEach((app) =>
        App.state.selected.add(app.componentName)
      );
    } else {
      App.state.currentData.forEach((app) =>
        App.state.selected.delete(app.componentName)
      );
    }

    UI.render();
    scrollTo(0, scrollY);
  },

  /**
   * @param {SortKeys} key
   */
  toggleSortHeader(key) {
    const current = App.state.sort;
    const [currKey, currDir] = current.split('-');

    /** @type {Record<SortKeys, 'asc' | 'desc'>} */
    const defaults = {
      name: 'asc',
      req: 'desc',
      roi: 'desc',
      points: 'desc',
      install: 'desc',
      time: 'desc',
    };

    let nextSort = '';
    if (currKey === key) {
      nextSort = `${key}-${currDir === 'asc' ? 'desc' : 'asc'}`;
    } else {
      nextSort = `${key}-${defaults[key]}`;
    }

    App.state.sort = nextSort;
    const opt = UI.sortOptions.find((o) => o.value === nextSort);
    App.dom.sortLabel.textContent = opt ? opt.label : nextSort;
    UI.render();
  },

  clearAllSelections() {
    if (App.state.selected.size === 0) return;
    document.querySelectorAll('.list-row.selected, .grid-card.selected')
      .forEach((el) => {
        el.classList.remove('selected');
        /** @type {HTMLInputElement | null} */
        const cb = el.querySelector("input[type='checkbox']");
        if (cb) cb.checked = false;
      });
    App.state.selected.clear();
    App.state.lastSelectedId = null;
    UI.updateHeader();
    UI.updateSelectionBar();
  },

  closeSbMenu() {
    document.getElementById('sbMenu')?.hidePopover();
  },

  /**
   * @param {string[] | null} [ids]
   * @returns {AppEntry[]}
   */
  resolveApps(ids = null) {
    if (ids) {
      return ids.flatMap((id) => {
        const app = App.state.idMap.get(id);
        return app ? [app] : [];
      });
    }
    return App.data.filter((a) => App.state.selected.has(a.componentName));
  },

  /**
   * @param {string} value
   * @returns {string}
   */
  escapeXmlAttr(value) {
    return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
  },

  /**
   * @param {string} value
   * @returns {string}
   */
  escapeCommandLabel(value) {
    return value.replace(/&/g, '&amp;').replace(/'/g, "'\\''");
  },

  /**
   * @param {string} componentName
   * @param {string} drawable
   * @param {string} label
   * @returns {string}
   */
  buildAppFilterItem(componentName, drawable, label) {
    return `    <item component="ComponentInfo{${componentName}}" drawable="${drawable}" name="${
      Actions.escapeXmlAttr(label)
    }" />\n`;
  },

  /**
   * @param {string} txtCommands
   * @returns {string}
   */
  withIcontoolInstructions(txtCommands) {
    if (!txtCommands) return '';
    const instructions = [
      '1. Open your Lawnicons repository folder.',
      '2. Copy your SVGs to the svgs folder.',
      '3. Run the commands below from the repository root in your terminal.',
      '',
      'Make sure your branch is up-to-date. If not and you are familiar with git, use:',
      '  git reset --hard upstream/develop',
      '',
      'If sorting is needed:',
      '  python3 ./icontool.py sort',
      '',
      'Commands:',
    ].join('\n');
    return instructions + '\n' + txtCommands;
  },

  /**
   * @param {import('fflate').Zippable} iconDir
   * @param {string} targetDrawable
   * @param {string} sourceDrawable
   * @param {Promise<void>[]} fetchPromises
   */
  queueIconFetch(iconDir, targetDrawable, sourceDrawable, fetchPromises) {
    const fileName = `${targetDrawable}${CONFIG.data.iconExtension}`;
    if (iconDir[fileName]) return;

    const url =
      `${CONFIG.data.assetsPath}${sourceDrawable}${CONFIG.data.iconExtension}`;
    const p = fetch(url)
      .then((r) => r.ok ? r.arrayBuffer() : null)
      .then((buf) => {
        if (buf) iconDir[fileName] = new Uint8Array(buf);
      })
      .catch(() => {});
    fetchPromises.push(p);
  },

  /**
   * @param {BlobPart} content
   * @param {string} fileName
   */
  downloadZip(content, fileName) {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(
      new Blob([content], { type: 'application/zip' }),
    );
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(link.href);
  },

  /**
   * @param {string[] | null} ids
   */
  generateNamesAndIDs(ids = null) {
    const apps = Actions.resolveApps(ids);
    return apps.map((app) => `${app.label}\n${app.componentName}`).join('\n\n');
  },

  /**
   * @param {string[] | null} ids
   */
  copyNamesAndIDs(ids = null) {
    Actions.copyToClipboard(Actions.generateNamesAndIDs(ids));
  },

  /**
   * @param {string} id
   */
  copyPkgName(id) {
    const app = App.state.idMap.get(id);
    if (!app) return;
    Actions.copyToClipboard(app.componentName.split('/')[0]);
  },

  copySelectedPkgs() {
    const pkgs = Actions.resolveApps([...App.state.selected])
      .map((app) => app.componentName.split('/')[0]);
    Actions.copyToClipboard([...new Set(pkgs)].join('\n'));
    Actions.closeSbMenu();
  },

  /** @param {string} id */
  copyFilterEntry(id) {
    Actions.copyToClipboard(`"${id}",`);
  },

  /** @param {string} id */
  copyAppId(id) {
    Actions.copyToClipboard(id);
  },

  copySelectedAppIds() {
    const ids = Actions.resolveApps([...App.state.selected])
      .map((app) => app.componentName);
    Actions.copyToClipboard(ids.join('\n'));
    Actions.closeSbMenu();
  },

  /**
   * @param {string} text
   */
  copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
      Components.Toast.show('Copied!');
      UI.closeContextMenu();
    });
  },

  /**
   * @param {string} id
   */
  copyAppFilterEntry(id) {
    Actions.copyToClipboard(Actions.generateAppFilterXml([id]));
  },

  /**
   * @param {string[] | null} ids
   */
  generateAppFilterXml(ids = null) {
    const apps = Actions.resolveApps(ids);
    let xml = '';
    apps.forEach((app) => {
      xml += `    ${Utils.generateXml(app)}\n`;
    });
    return xml;
  },

  copyAppFilter() {
    Actions.copyToClipboard(Actions.generateAppFilterXml());
  },

  async downloadBundle() {
    /** @type {typeof import('fflate')} */
    let fflateLib;
    try {
      fflateLib = await loadFflate();
    } catch (e) {
      console.error(e);
      Components.Toast.show('fflate library missing', 'error');
      return;
    }

    const selectedApps = Actions.resolveApps();
    if (selectedApps.length === 0) return;

    selectedApps.sort((a, b) => a.label.localeCompare(b.label));

    // UI Feedback
    Components.Toast.show('Processing...');
    document.body.style.cursor = 'wait';

    try {
      const mode = App.state.actionMode; // "new" | "link"

      // fflate uses a simple object mapping paths to Uint8Arrays/Strings
      /** @type {import('fflate').Zippable} */
      const zipData = {};

      // Only include icons folder in "new" mode
      if (mode === 'new') {
        zipData._icons = {};
      }

      let xmlAppFilter = '';
      let txtCommands = '';

      /**
       * Tracks drawable names globally to prevent file overwrites (e.g. app.svg, app_2.svg)
       * @type {Set<string>}
       */
      const usedDrawables = new Set();

      /**
       * Maps a specific App Identity (Label + Package) to a Drawable.
       *
       * This ensures if we have "App (com.a/Act1)" and "App (com.a/Act2)", they both get "app.svg"
       * @type {Map<string, string>}
       */
      const assignedDrawables = new Map();
      /** @type {Promise<void>[]} */
      const fetchPromises = [];

      // --- LOOP ---
      selectedApps.forEach((app) => {
        const cmp = app.componentName;
        const cmdLabel = Actions.escapeCommandLabel(app.label);

        // Resolve Drawable Name
        const appIdentity = app.componentName;
        let drawable = assignedDrawables.get(appIdentity);

        if (!drawable) {
          drawable = Utils.sanitizeDrawableName(app.label);

          // Handle collision with DIFFERENT apps
          if (usedDrawables.has(drawable)) {
            let c = 2;
            while (usedDrawables.has(`${drawable}_${c}`)) c++;
            drawable = `${drawable}_${c}`;
          }

          usedDrawables.add(drawable);
          assignedDrawables.set(appIdentity, drawable);
        }

        // Appfilter entry
        xmlAppFilter += Actions.buildAppFilterItem(cmp, drawable, app.label);

        // Commands
        const cmdType = 'link';
        const svgPath = `"${drawable}.svg"`;
        txtCommands +=
          `python3 ./icontool.py ${cmdType} ${svgPath} ${cmp} '${cmdLabel}'\n`;

        if (mode === 'new') {
          const iconDir =
            /** @type {import('fflate').Zippable} */ (zipData._icons);
          Actions.queueIconFetch(
            iconDir,
            drawable,
            app.drawable,
            fetchPromises,
          );
        }
      });

      // --- FINALIZE OUTPUTS ---
      await Promise.all(fetchPromises);

      // 1. XML
      zipData['appfilter.xml'] = fflateLib.strToU8(xmlAppFilter);

      // 2. Config
      const filterConfig = {
        'label': 'Selection',
        'description': 'Sample description',
        'selection': selectedApps.map((a) => a.componentName),
      };
      zipData['filter_config.json'] = fflateLib.strToU8(
        JSON.stringify(filterConfig, null, 2),
      );

      // 3. Commands
      if (txtCommands) {
        zipData['icontool_commands.txt'] = fflateLib.strToU8(
          Actions.withIcontoolInstructions(txtCommands),
        );
      }

      // 4. Zip & Download
      const content =
        /** @type {BlobPart} */ (fflateLib.zipSync(zipData, { level: 6 }));

      const date = new Date().toISOString().slice(5, 10); // MM-DD
      const name = mode === 'new'
        ? `lawnicons-add-icons-${date}`
        : `lawnicons-link-app-ids-${date}`;
      Actions.downloadZip(content, `${name}.zip`);
    } catch (e) {
      console.error(e);
      Components.Toast.show('Failed to generate zip', 'error');
    } finally {
      document.body.style.cursor = 'default';
      App.dom.sbDownloadBtn.innerHTML = ICONS.download;
    }
  },

  async downloadContributionBundle() {
    /** @type {typeof import('fflate')} */
    let fflateLib;
    try {
      fflateLib = await loadFflate();
    } catch (e) {
      console.error(e);
      Components.Toast.show('fflate library missing', 'error');
      return;
    }

    const list = App.state.contribution;
    if (list.length === 0) return;

    /** @type {import('fflate').Zippable} */
    const zipData = {};
    let xmlAppFilter = '';
    let txtCommands = '';

    /** @type {Promise<void>[]} */
    const fetchPromises = [];

    // Sort by label from inputs
    const sorted = [...list].sort((a, b) => {
      const rowA = document.querySelector(
        `.contribution-row[data-id="${a.componentName}"]`,
      );
      const rowB = document.querySelector(
        `.contribution-row[data-id="${b.componentName}"]`,
      );
      const nameA = /** @type {string} */ (/** @type {HTMLInputElement} */ (rowA
        ?.querySelector('.contribution-name-input'))?.value || a.label);
      const nameB = /** @type {string} */ (/** @type {HTMLInputElement} */ (rowB
        ?.querySelector('.contribution-name-input'))?.value || b.label);
      return nameA.localeCompare(nameB);
    });

    sorted.forEach((app) => {
      const row = document.querySelector(
        `.contribution-row[data-id="${app.componentName}"]`,
      );
      const nameInput =
        /** @type {HTMLInputElement | null} */ (row?.querySelector(
          '.contribution-name-input',
        ));
      const svgInput =
        /** @type {HTMLInputElement | null} */ (row?.querySelector(
          '.contribution-svg-input',
        ));

      const label = nameInput?.value || app.label;
      const drawable = svgInput?.value || app.drawable;
      const mode =
        (App.state.contributionOverrides[app.componentName]?.mode === 'link')
          ? 'link'
          : 'new';

      const uniqueDrawable = drawable;

      xmlAppFilter += Actions.buildAppFilterItem(
        app.componentName,
        uniqueDrawable,
        label,
      );

      const cmdType = 'link';
      const svgPath = `"${drawable}.svg"`;
      const cmdLabel = Actions.escapeCommandLabel(label);
      txtCommands +=
        `python3 ./icontool.py ${cmdType} ${svgPath} ${app.componentName} '${cmdLabel}'\n`;

      if (mode === 'new') {
        if (!zipData['_icons']) zipData['_icons'] = {};
        const iconDir =
          /** @type {import('fflate').Zippable} */ (zipData['_icons']);
        Actions.queueIconFetch(
          iconDir,
          uniqueDrawable,
          app.drawable,
          fetchPromises,
        );
      }
    });

    zipData['appfilter.xml'] = fflateLib.strToU8(xmlAppFilter);

    if (txtCommands) {
      zipData['icontool_commands.txt'] = fflateLib.strToU8(
        Actions.withIcontoolInstructions(txtCommands),
      );
    }

    await Promise.all(fetchPromises);
    const content =
      /** @type {BlobPart} */ (fflateLib.zipSync(zipData, { level: 6 }));

    const date = new Date().toISOString().slice(5, 10);
    Actions.downloadZip(content, `lawnicons-contribution-${date}.zip`);
  },
};

// ==========================================
// 7. DATA PROCESSING
// ==========================================
const Data = {
  /** @param {string} url
   * @param fallback
   */
  async fetchJson(url, fallback = {}) {
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (err) {
      console.error(`Failed to fetch ${url}:`, err);
      return fallback;
    }
  },

  /**
   * @param {RawPriorities} raw
   * @returns {Record<string, PriorityVotes>}
   */
  normalizePriorities(raw) {
    /** @type {Record<string, PriorityVotes>} */
    const result = {};
    const ranks = /** @type {(keyof RawPriorities)[]} */ ([
      '5',
      '4',
      '3',
      '2',
      '1',
    ]);

    for (const rank of ranks) {
      for (const id of raw[rank] || []) {
        /** @type {PriorityVotes} */
        const p = result[id] || { sum: 0, count: 0 };

        p[rank] = (p[rank] || 0) + 1;
        p.sum += Number(rank);
        p.count += 1;

        result[id] = p;
      }
    }

    return result;
  },

  async init() {
    try {
      /** @type {InitTuple} */
      const [
        json,
        setsStats,
        domainStats,
        activityStats,
        prioritiesData,
        contributorPoints,
        ...filterObjects
      ] = await Promise.all([
        this.fetchJson(CONFIG.data.endpoint),
        this.fetchJson(CONFIG.data.setsStatsPath, {}),
        this.fetchJson(CONFIG.data.domainStatsPath, {}),
        this.fetchJson(CONFIG.data.activityStatsPath, []),
        this.fetchJson(CONFIG.data.prioritiesPath, {}),
        this.fetchJson(CONFIG.data.contributorPointsPath, {}),
        ...CONFIG.data.filters.map((id) => this.fetchFilterData(id)),
      ]);

      App.data = json.apps;
      App.state.setsStats = setsStats;
      App.state.domainStats = domainStats;
      App.state.activityStats = activityStats;
      App.state.lastUpdate = json.lastUpdate;
      App.state.prioritiesData = this.normalizePriorities(prioritiesData);
      App.state.contributorPoints = contributorPoints || {};

      App.state.idMap = new Map();
      App.data.forEach((app) => App.state.idMap.set(app.componentName, app));

      App.state.appTags = new Map();
      App.state.filterMetadata = new Map();
      App.state.filterMetadata.set('plan', {
        label: 'Plan',
        description: 'Requests added to your contribution plan.',
      });

      this._processFilters(filterObjects, App.state.filterMetadata);
    } catch (error) {
      console.error('Critical initialization failure:', error);
      Components.Toast.show('Failed to load data', 'error');
      return;
    }

    // URL is the source of truth on page load — resolve it before any render.
    this.loadUrlState();

    // Only deep links that genuinely need the graphs wait for them.
    const query = Utils.parseSearchQuery(App.state.search).text;
    const needsGraphData =
      (App.state.regexMode && query.length > 0) ||
      /^scr-\d+$/.test(query) ||
      (App.state.view === 'screens' && App.state.activeTab !== 'top-icon-creators') ||
      App.state.activeTab === 'homescreens';

    if (needsGraphData) {
      try {
        await this.loadGraphData();
      } catch (err) {
        console.error('Graph data initialization failure:', err);
      }
    }

    // Everything else arrives after the first table rows are on screen.
    UI.init();

    const scheduleDeferred = (/** @type {() => void} */ cb) => {
      if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(cb, { timeout: 500 });
      } else {
        setTimeout(cb, 0);
      }
    };

    scheduleDeferred(async () => {
      try {
        const tasks = [
          this.loadOptionalStats(),
          this.loadReviewIssues(),
          this.loadAppfilterXml(),
        ];
        if (!needsGraphData) tasks.push(this.loadGraphData());
        await Promise.all(tasks);
      } catch (err) {
        console.error('Deferred data initialization failure:', err);
      } finally {
        UI.refreshAfterDeferredData();
      }
    });
  },

  /** Load graph datasets and rebuild the indices derived from them. */
  async loadGraphData() {
    const [screensData, requestsGraph, homeScreensData] = await Promise.all([
      this.fetchJson(CONFIG.data.screensGraphPath, {}),
      this.fetchJson(CONFIG.data.requestsGraphPath, {}),
      this.fetchJson(CONFIG.data.homeScreensPath, []),
    ]);

    App.state.screensData = screensData;
    App.state.requestsGraph = requestsGraph;
    App.state.homeScreensData = homeScreensData;
    this.buildGeoPrefixIndex();
  },

  /** Load stats that enrich cards and row badges. */
  async loadOptionalStats() {
    await Promise.all([
      (async () => {
        /** @type {FulfillmentHistory[]} */
        const history = await this.fetchJson(
          'assets/stats/fulfillment_history.json',
          [],
        );
        if (!(history.length >= 3)) return;

        App.state._fulfillmentData = history;

        /** @type {FulfillmentHistory[]} */
        const filtered = history.filter(h => h.label_factor !== 5 && h.label_factor !== 1);

        if (filtered.length > 0) {

            // Date range + icons per day
            const dates = filtered.map(h => h.fulfilled).filter(Boolean);

            // Icons per day: last 30 days from the latest fulfilled date
            const latestDate = Math.max(...dates);
            const cutoff = latestDate - 30 * 86400;
            const last30 = filtered.filter(h => h.fulfilled >= cutoff);

            App.state.iconsPerDay = (last30.length / 30).toFixed(1);
            App.state.iconsPerDayCount = last30.length;
            App.state.iconsPerDaySpan = 30;
        }
      })(),
      (async () => {
        /** @type {TrendingBaseline} */
        const baseline = await this.fetchJson(
          'assets/stats/trending_baseline.json',
          {},
        );
        if (
          !(baseline?.period_start?.snapshot &&
            baseline?.period_end?.snapshot)
        ) return;

        const startSnapshot = baseline.period_start.snapshot;
        const endSnapshot = baseline.period_end.snapshot;
        App.state.trendingDeltas = {};
        for (const [comp, endCount] of Object.entries(endSnapshot)) {
          const startCount = startSnapshot[comp] || 0;
          const delta = endCount - startCount;
          if (delta > 0) {
            App.state.trendingDeltas[comp] = delta;
          }
        }
      })(),
    ]);
  },

  /**
   * Fetch the low-quality report and normalize it for the QA page.
   * @returns {Promise<ReviewIssues[]>}
   */
  async fetchLowQualityIcons() {
    const raw = /** @type {LowQualityReport | LowQualityIcon[]} */ (
      await this.fetchJson(
        'assets/low-quality-icons/low-quality-icons.json',
        { icons: [] },
      )
    );
    const icons = Array.isArray(raw) ? raw : (raw && raw.icons) || [];
    return icons.map((icon) => ({
      drawable: icon.file.replace(/\.svg$/, ''),
      issues: icon.feedback,
    }));
  },

  /** Load low-quality review issues used by the tools badge. */
  async loadReviewIssues() {
    App.state.lowQualityData = await this.fetchLowQualityIcons();
  },

  /**
   * @param {Filter[]} filterObjects
   * @param {Map<string, FilterMetadata>} filterMetadata
   */
  _processFilters(filterObjects, filterMetadata) {
    filterObjects.forEach((obj, index) => {
      if (!obj) return;
      const id = CONFIG.data.filters[index];

      filterMetadata.set(id, {
        label: obj.label,
        description: obj.description,
      });

      const filter = obj[id];

      if (id === 'unlabeled') {
        this.computeUnlabeled(id);
      } else if (filter && Array.isArray(filter)) {
        filter.forEach((item) => {
          const appId = typeof item === 'string' ? item : item.id;
          this.addTag(appId, id);
          if (typeof item === 'object' && item.existing_drawable) {
            if (!App.state.existingSvgs) App.state.existingSvgs = new Map();
            App.state.existingSvgs.set(appId, item.existing_drawable);
          }
        });
      }
    });
  },

  async loadAppfilterXml() {
    /** @type {Icon[]} */
    let icons = [];

    try {
      const response = await fetch('assets/appfilter.xml');
      if (!response.ok) throw new Error('Failed to fetch appfilter.xml');
      const xmlText = await response.text();

      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(xmlText, 'text/xml');
      const items = xmlDoc.querySelectorAll('item');

      items.forEach((item) => {
        const component = item.getAttribute('component') || '';
        const drawable = item.getAttribute('drawable') || '';
        const name = item.getAttribute('name') || '';

        if (drawable && component) {
          const match = component.match(/ComponentInfo\{([^}]+)}/);
          const componentName = match ? match[1] : component;

          icons.push({
            drawable: drawable,
            name: name,
            component: componentName,
          });
        }
      });
    } catch (e) {
      console.error('Error loading appfilter:', e);
      icons = [];
    }

    App.state.existingIcons = icons;
    App.state._dynamicMatchesCache = null;
    // UI.refreshAfterDeferredData() owns the single re-render after all
    // background datasets have arrived.
  },
  
  /**
   * @param {string} id
   * @returns {Promise<any>}
   */
  async fetchFilterData(id) {
    if (id === 'unlabeled') {
      return {
        label: 'Unlabeled',
        description: 'Requests with medium to high complexity.',
        unlabeled: [],
      };
    }
    try {
      const res = await fetch(`${CONFIG.data.filterPath}${id}.json`);
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  },

  /**
   * @param {string} tagId
   */
  computeUnlabeled(tagId) {
    App.data.forEach((app) => {
      const id = app.componentName;
      const existingTags = App.state.appTags.get(id);
      if (!existingTags || existingTags.size === 0) {
        this.addTag(id, tagId);
      }
    });
  },

  /**
   * @param {string} id
   * @param {string} tag
   */
  addTag(id, tag) {
    if (!App.state.appTags.has(id)) App.state.appTags.set(id, new Set());
    App.state.appTags.get(id)?.add(tag);
  },

  /** Precompute geo prefixes for list rows from the requests graph. */
  buildGeoPrefixIndex() {
    /** @type {Map<string, string>} */
    const prefixes = new Map();
    for (const [id, neighbors] of Object.entries(App.state.requestsGraph)) {
      const domain = id.split('/')[0].split('.')[0];
      if (ISO_COUNTRIES.has(domain)) continue;

      const geoCountries = [...new Set(
        Object.keys(neighbors || {})
          .map(n => n.split('/')[0].split('.')[0])
          .filter(d => ISO_COUNTRIES.has(d)),
      )];
      let prefix = '';
      if (geoCountries.length === 1) {
        prefix = geoCountries[0] + ' • ';
      } else if (geoCountries.length >= 2 && geoCountries.length <= 3) {
        prefix = geoCountries.join(', ') + ' • ';
      } else if (geoCountries.length >= 4) {
        prefix = 'global • ';
      }
      if (prefix) prefixes.set(id, prefix);
    }
    App.state._geoPrefixById = prefixes;
  },

  async getDynamicMatches() {
    // Reuse App.data: the old implementation re-fetched the 11 MB requests.json
    // on every render, even though it is already loaded during init().
    const cached = App.state._dynamicMatchesCache;
    if (cached !== null) return cached;
    if (App.data.length === 0) return [];

    const excluded = await this.fetchJson(CONFIG.data.excludedPackagesPath, {});
    const dynamicPkgs = new Set(excluded.dynamic || []);
    if (dynamicPkgs.size === 0) {
      // Do not memoize a transient fetch failure as a permanent empty result.
      if (!Array.isArray(excluded.dynamic)) return [];
      App.state._dynamicMatchesCache = [];
      return App.state._dynamicMatchesCache;
    }

    const openRequests = App.data.filter(app => {
      const comp = app.componentName || '';
      // Skip malformed componentNames (non-ASCII, no slash, etc.)
      if (!/^[a-zA-Z0-9._]+\/[a-zA-Z0-9._$]+$/.test(comp)) return false;
      const pkg = comp.split('/')[0];
      return dynamicPkgs.has(pkg);
    });

    if (openRequests.length === 0) {
      App.state._dynamicMatchesCache = [];
      return App.state._dynamicMatchesCache;
    }

    let appfilterIcons = App.state.existingIcons;
    if (!appfilterIcons || appfilterIcons.length === 0) {
      try {
        const res = await fetch('assets/appfilter.xml');
        const text = await res.text();
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(text, 'text/xml');
        appfilterIcons = Array.from(xmlDoc.querySelectorAll('item')).map(item => {
          const comp = item.getAttribute('component') || '';
          const match = comp.match(/ComponentInfo\{([^}]+)}/);
          return {
            component: match ? match[1] : comp,
            drawable: item.getAttribute('drawable') || '',
            name: item.getAttribute('name') || ''
          };
        });
      } catch (e) {
        console.error('Failed to load appfilter.xml for matches', e);
        return [];
      }
    }

    // Index by package prefix once instead of scanning all icons per request.
    /** @type {Map<string, Icon>} */
    const iconsByPkg = new Map();
    for (const icon of appfilterIcons) {
      const slash = icon.component.indexOf('/');
      if (slash === -1) continue;
      const key = icon.component.slice(0, slash + 1);
      if (!iconsByPkg.has(key)) iconsByPkg.set(key, icon);
    }

    const commands = [];
    for (const app of openRequests) {
      const existing = iconsByPkg.get(app.componentName.split('/')[0] + '/');

      const drawable = existing ? existing.drawable : (app.drawable || Utils.sanitizeDrawableName(app.label));
      const label = existing ? existing.name : app.label;
      const safeLabel = label.replace(/'/g, "'\\''");

      commands.push(`python3 ./icontool.py link "${drawable}.svg" ${app.componentName} '${safeLabel}'`);
    }

    App.state._dynamicMatchesCache = commands;
    return commands;
  },

  process() {
    let data = App.data;
    const s = App.state;

    // Search
    const query = Utils.parseSearchQuery(s.search);
    const activeFilters = new Set([...s.activeFilters, ...query.tags]);

    // Filter
    if (activeFilters.size > 0) {
      data = data.filter((app) => {
        const id = app.componentName;
        const tags = s.appTags.get(id);
        if (!tags) return false;
        return Array.from(activeFilters).every((fid) => tags.has(fid));
      });
    }

    // Text Search
    if (query.text) {
      const screenMatch = query.text.match(/^scr-(\d+)$/);
      if (screenMatch) {
        const screenId = `scr-${screenMatch[1]}`;
        const screenComps = App.state.screensData?.[screenId];
        if (screenComps) {
          data = data.filter(app => screenComps.includes(app.componentName));
        } else {
          data = [];
        }
      } else {
        if (s.regexMode) {
          try {
            const regex = new RegExp(query.text, 'i');
            const isUsSearch = query.text === '^us\\.';
            const graph = App.state.requestsGraph;
            
            data = data.filter((a) => {
              if (regex.test(a.label) || regex.test(a.componentName)) return true;
              
              if (isUsSearch) {
                const comp = a.componentName;
                const domain = comp.split('/')[0].split('.')[0];
                if (domain === 'com' && !graph[comp]) return true;
              }
              
              const domainMatch = s.search.match(/^\^([a-z]+)\\\./);
              if (domainMatch) {
                const searchDomain = domainMatch[1];
                const comp = a.componentName;
                const graph = App.state.requestsGraph;
                if (graph[comp]) {
                  const neighbors = Object.keys(graph[comp]);
                  return neighbors.some(n => n.split('/')[0].split('.')[0] === searchDomain);
                }
              }
              const multiDomainMatch = s.search.match(/^\^\(([a-z|]+)\)\\\./);
              if (multiDomainMatch) {
                const searchDomains = multiDomainMatch[1].split('|');
                const comp = a.componentName;
                const graph = App.state.requestsGraph;
                if (graph[comp]) {
                  const neighbors = Object.keys(graph[comp]);
                  return neighbors.some(n => searchDomains.includes(n.split('/')[0].split('.')[0]));
                }
                return false;
              }
            });
          } catch {
            data = [];
          }
        } else {
          const term = query.text.toLowerCase();
          data = data.filter((a) =>
            a.label.toLowerCase().includes(term) ||
            a.componentName.toLowerCase().includes(term)
          );
        }
      }
    }

    // Sort
    data = [...data];
    if (s.sort === 'rand') {
      for (let i = data.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [data[i], data[j]] = [data[j], data[i]];
      }
    } else {
      /** @type {(app: AppEntry) => number} */
      const getPop = (app) => {
        const pkg = app.componentName.split('/')[0];
        return App.state.setsStats[pkg] || app.requestCount;
      };

      /** @type {Record<string, (a: AppEntry, b: AppEntry) => number>} */
      const sorters = {
        'req-desc': (a, b) =>
          getPop(b) - getPop(a) ||
          a.componentName.split('/')[0].localeCompare(
            b.componentName.split('/')[0],
          ),
        'req-asc': (a, b) =>
          getPop(a) - getPop(b) ||
          a.componentName.split('/')[0].localeCompare(
            b.componentName.split('/')[0],
          ),
        'trending': (a, b) => {
          const deltaA = App.state.trendingDeltas[a.componentName] || 0;
          const deltaB = App.state.trendingDeltas[b.componentName] || 0;
          return deltaB - deltaA || getPop(b) - getPop(a);
        },
        'roi-desc': (a, b) => (b.roi_score || 0) - (a.roi_score || 0),
        'roi-asc': (a, b) => (a.roi_score || 0) - (b.roi_score || 0),
        'points-desc': (a, b) => {
          const pA = App.state.prioritiesData?.[a.componentName] || {};
          const pB = App.state.prioritiesData?.[b.componentName] || {};
          
          // 1. Number of 5s
          const fivesA = pA['5'] || 0;
          const fivesB = pB['5'] || 0;
          if (fivesA !== fivesB) return fivesB - fivesA;

          // 2. Total votes (count)
          const countA = pA.count || 0;
          const countB = pB.count || 0;
          if (countA !== countB) return countB - countA;

          // 3. Total sum
          return (pB.sum || 0) - (pA.sum || 0);
        },
        'points-asc': (a, b) => {
          const pA = App.state.prioritiesData?.[a.componentName] || {};
          const pB = App.state.prioritiesData?.[b.componentName] || {};
          
          // 1. Number of 5s
          const fivesA = pA['5'] || 0;
          const fivesB = pB['5'] || 0;
          if (fivesA !== fivesB) return fivesA - fivesB;

          // 2. Total votes (count)
          const countA = pA.count || 0;
          const countB = pB.count || 0;
          if (countA !== countB) return countA - countB;

          // 3. Total sum
          return (pA.sum || 0) - (pB.sum || 0);
        },
        'install-desc': (a, b) =>
          Utils.parseInstalls(b.installs) - Utils.parseInstalls(a.installs) ||
          getPop(b) - getPop(a) ||
          a.componentName.split('/')[0].localeCompare(
            b.componentName.split('/')[0],
          ),
        'install-asc': (a, b) =>
          Utils.parseInstalls(a.installs) - Utils.parseInstalls(b.installs) ||
          getPop(b) - getPop(a) ||
          a.componentName.split('/')[0].localeCompare(
            b.componentName.split('/')[0],
          ),
        'name-asc': (a, b) =>
          a.label.localeCompare(b.label) || getPop(b) - getPop(a),
        'name-desc': (a, b) =>
          b.label.localeCompare(a.label) || getPop(b) - getPop(a),
        'time-desc': (a, b) =>
          b.firstAppearance - a.firstAppearance || getPop(b) - getPop(a),
        'time-asc': (a, b) =>
          a.firstAppearance - b.firstAppearance || getPop(b) - getPop(a),
      };
      if (sorters[s.sort]) data.sort(sorters[s.sort]);
    }

    App.state.currentData = data;
  },

  loadUrlState() {
    const params = new URLSearchParams(location.search);
    if (params.has('q')) {
      App.state.search = params.get('q') || '';
      App.dom.inputSearch.value = App.state.search;
      Utils.setHidden(App.dom.clearBtn, !App.state.search);
    }
    if (params.has('view')) {
      const v = params.get('view');
      if (v === 'list' || v === 'grid' || v === 'screens') {
        App.state.view = v;
        if (v === 'screens') {
          App.state.activeTab = 'screens';
        } else {
          App.state.activeTab = 'requests';
        }
      }
    }
    if (params.has('regex')) {
      App.state.regexMode = true;
      App.dom.regexBtn.classList.add('active');
    }
    if (params.has('filters')) {
      params.get('filters')?.split(',').forEach((t) => {
        if (CONFIG.data.filters.includes(t)) App.state.activeFilters.add(t);
      });
    }
    if (params.has('page')) {
      const page = params.get('page');
      if (page === 'low-quality-icons') {
        App.state.lowQualityActive = true;
      } else if (page === 'contribution-plan') {
        App.state.contributionActive = true;
      } else if (page === 'icon-review') {
        App.state.iconReviewActive = true;
      }
    }
    if (params.has('tab')) {
      const t = params.get('tab');
      if (
        t === 'requests' ||
        t === 'top-icon-creators' ||
        t === 'homescreens'
      ) {
        App.state.activeTab = t;
      }
    }
    if (params.has('sort')) {
      const value = params.get('sort') || '';
      if (App.state.activeTab === 'top-icon-creators') {
        const opt = UI.contributorSortOptions.find((o) => o.value === value);
        App.state.contributorSort = opt ? opt.value : DEFAULTS.contributorSort;
        App.dom.sortLabel.textContent = opt ? opt.label : App.state.contributorSort;
      } else {
        App.state.sort = value || DEFAULTS.sort;
        const opt = UI.sortOptions.find((o) => o.value === App.state.sort);
        App.dom.sortLabel.textContent = opt ? opt.label : App.state.sort;
      }
    }
  },

  syncUrlState() {
    const s = App.state;
    const params = new URLSearchParams(location.search);

    if (s.search) params.set('q', s.search);
    else params.delete('q');
    if (s.view !== DEFAULTS.view) params.set('view', s.view);
    else params.delete('view');
    const activeSort =
      s.activeTab === 'top-icon-creators' ? s.contributorSort : s.sort;
    const defaultSort =
      s.activeTab === 'top-icon-creators'
        ? DEFAULTS.contributorSort
        : DEFAULTS.sort;
    if (activeSort !== defaultSort) params.set('sort', activeSort);
    else params.delete('sort');
    if (s.regexMode) params.set('regex', '1');
    else params.delete('regex');

    if (s.activeFilters.size > 0) {
      const sortedFilters = Array.from(s.activeFilters).sort();
      params.set('filters', sortedFilters.join(','));
    } else {
      params.delete('filters');
    }

    if (App.state.lowQualityActive) {
      params.set('page', 'low-quality-icons');
    } else if (App.state.contributionActive) {
      params.set('page', 'contribution-plan');
    } else if (App.state.iconReviewActive) {
      params.set('page', 'icon-review');
    } else {
      params.delete('page');
    }

    if (s.activeTab !== 'requests') params.set('tab', s.activeTab);
    else params.delete('tab');

    const queryString = params.toString();
    const newUrl = queryString
      ? `${location.pathname}?${queryString}`
      : location.pathname;

    if (newUrl !== location.pathname + location.search) {
      history.replaceState({}, '', newUrl);
    }
  },
};

// ==========================================
// 8. HEURISTICS
// Pure mathematical formulas for ranking.
// ==========================================
const Heuristics = {};

// ==========================================
// 9. UI LOGIC
// ==========================================
const UI = {
  /** @type {IntersectionObserver | null} */
  observer: null,

  /** @type {HTMLElement | null} */
  regexListEl: null,

  sortOptions: [
    { value: 'name-asc', label: 'Name (A-Z)' },
    { value: 'name-desc', label: 'Name (Z-A)' },
    { value: 'req-desc', label: 'Most requested' },
    { value: 'req-asc', label: 'Least requested' },
    { value: 'roi-desc', label: 'Highest impact' },
    { value: 'roi-asc', label: 'Lowest impact' },
    { value: 'points-desc', label: 'Most points' },
    { value: 'points-asc', label: 'Least points' },
    { value: 'install-desc', label: 'Most installed' },
    { value: 'install-asc', label: 'Least installed' },
    { value: 'time-desc', label: 'Newest' },
    { value: 'time-asc', label: 'Oldest' },
    { value: 'trending', label: 'Trending' },
    { value: 'rand', label: 'Random' },
  ],

  screenSortOptions: [
    { value: 'req-desc', label: 'Most requested' },
    { value: 'req-asc', label: 'Least requested' },
    { value: 'inst-desc', label: 'Most installed' },
    { value: 'inst-asc', label: 'Least installed' },
    { value: 'missing-desc', label: 'Most icons' },
    { value: 'missing-asc', label: 'Least icons' },
    { value: 'easy-desc', label: 'Easiest' },
    { value: 'easy-asc', label: 'Hardest' },
  ],

  contributorSortOptions: [
    { value: 'balance-desc', label: 'Highest balance' },
    { value: 'balance-asc', label: 'Lowest balance' },
    { value: 'earned-desc', label: 'Most earned' },
    { value: 'earned-asc', label: 'Least earned' },
    { value: 'spent-desc', label: 'Most spent' },
    { value: 'spent-asc', label: 'Least spent' },
    { value: 'boosted-desc', label: 'Most boosted' },
    { value: 'boosted-asc', label: 'Least boosted' },
    { value: 'nick-asc', label: 'Contributor (A-Z)' },
    { value: 'nick-desc', label: 'Contributor (Z-A)' },
  ],

  syncTabState() {
    const activeTab = App.state.activeTab === 'screens'
      ? 'requests'
      : App.state.activeTab;

    document.querySelectorAll('#mainTabs .tab').forEach((tab) => {
      const el = /** @type HTMLElement */ (tab);
      el.classList.toggle('active', el.dataset.tab === activeTab);
    });
  },

  /**
   * Restore the shared chrome that tool pages hide (including the header
   * subtitle). This runs at the start of every render so all main views get
   * it, including renderHomeScreens() which returns before the old
   * restoration block. Tool pages re-apply their own state afterwards.
   */
  restoreMainChrome() {
    document.getElementById('mainTabs')?.classList.remove('is-hidden');
    document.querySelector('.controls')?.classList.remove('is-hidden');
    document.getElementById('viewBtn')?.classList.remove('is-hidden');
    document.getElementById('lowQualityBtn')?.parentElement
      ?.classList.remove('is-hidden');
    const contributionCountBadge = document.getElementById(
      'contributionCountBadge',
    );
    if (contributionCountBadge) contributionCountBadge.style.display = '';
    Utils.setHidden(document.getElementById('iconLibraryResults'), true);

    document.getElementById('lowQualityBackBtn')?.remove();
    document.getElementById('contributionBackBtn')?.remove();
    document.getElementById('iconReviewBackBtn')?.remove();

    document.querySelector('.header-icon')?.classList.remove('is-hidden');
    document.getElementById('search-wrapper')?.classList.remove('is-hidden');
    document.querySelector('.header')?.classList.remove('header-compact');
    document.querySelector('.list-viewport')?.classList.remove('is-hidden');
    document.getElementById('sectionTitle')?.classList.remove('is-hidden');
    App.dom.header.textContent = App.dom.defaultHeader;
    this.updateHeaderSubtitle();

    const headerRight = document.querySelector('.header-right');
    headerRight?.querySelectorAll('a:not(#appfilterLink)')?.forEach((a) =>
      a.classList.remove('is-hidden')
    );
    document.getElementById('appfilterLink')?.classList.add('is-hidden');
    document.getElementById('guidesLink')?.classList.add('is-hidden');

    document.querySelector('.cards-row')?.classList.remove('is-hidden');
    document.getElementById('mainCards')?.classList.remove('is-hidden');
    document.getElementById('contributionCards')?.classList.add('is-hidden');

    this.updateContributionBadge();
    this.updateLowQualityBadge();
    this.syncTabState();

    const leaderboard = App.state.activeTab === 'top-icon-creators';
    const activeSort = leaderboard
      ? App.state.contributorSort
      : App.state.sort;
    const sortOptions = leaderboard
      ? UI.contributorSortOptions
      : UI.sortOptions;
    const sortOption = sortOptions.find((opt) => opt.value === activeSort);
    App.dom.sortBtn.title = leaderboard ? 'Sort creators' : 'Sort by';
    App.dom.sortLabel.textContent = sortOption?.label || activeSort;
  },

  init() {
    if (App.state.regexMode) {
      App.dom.regexBtn.classList.add('active');
    }

    const savedList = localStorage.getItem('lawnicons_contribution');
    if (savedList) {
      try {
        /** @type {AppEntry[]} */
        const parsed = JSON.parse(savedList);
        App.state.contribution = parsed;

        const savedOverrides = localStorage.getItem(
          'lawnicons_contribution_overrides',
        );
        if (savedOverrides) {
          /** @type {Record<string, Overrides>} */
          const parsedOverrides = JSON.parse(savedOverrides);
          App.state.contributionOverrides = {};
          for (const [id, overrides] of Object.entries(parsedOverrides)) {
            if (App.state.contribution.some((a) => a.componentName === id)) {
              App.state.contributionOverrides[id] = overrides;
            }
          }
        }

        App.state.contribution.forEach((app) => {
          const tags = App.state.appTags.get(app.componentName) || new Set();
          tags.add('plan');
          App.state.appTags.set(app.componentName, tags);
        });
      } catch { /* no-op */ }
    }

    if (performance.navigation.type === 0) {
      localStorage.setItem('lawnicons_contribution_active', 'false');
    }

    const savedActive = localStorage.getItem('lawnicons_contribution_active');
    if (savedActive === 'true') {
      App.state.contributionActive = true;
    }

    App.dom.defaultHeader = App.dom.header.textContent;

    this.updateContributionBadge();
    this.renderDomainStats();
    this.renderActivityCard();
    this.renderPriorityChart();
    this.generateFilters();
    this.initObserver();
    this.initRegexAutocomplete();
    this.handleEvents();
    this.syncTabState();
    this.render();
  },

  handleEvents() {

    document.querySelectorAll('#mainTabs .tab').forEach(tab => {
      tab.addEventListener('click', () => {
        const tabName = tab.dataset.tab;
        App.state.activeTab = tabName;
        
        if (tabName === 'homescreens' || tabName === 'top-icon-creators') {
          App.state.view = 'list';
          App.dom.viewLabel.textContent = 'Table';
        }
        
        this.syncTabState();
        this.render();
        Data.syncUrlState();
      });
    });

    document.getElementById('toolsContribution')?.addEventListener('click', () => {
      App.state.contributionActive = true;
      this.render();
      Data.syncUrlState();
    });

    document.getElementById('toolsIconReview')?.addEventListener('click', () => {
      App.state.iconReviewActive = true;
      this.render();
      Data.syncUrlState();
    });

    document.getElementById('toolsLowQuality')?.addEventListener('click', () => {
      App.state.lowQualityActive = true;
      this.render();
      Data.syncUrlState();
    });

    document.getElementById('copyDynamicMatchesBtn')?.addEventListener('click', async () => {
      const commands = await Data.getDynamicMatches();
      if (commands.length === 0) return;

      navigator.clipboard.writeText(commands.join('\n')).then(() => {
        Components.Toast.show('Copied!');
      });
    });

    document.querySelectorAll("[data-action='domain-stats-mode']").forEach(
      (el) => {
        el.addEventListener('click', () => {
          const e = /** @type HTMLElement */ (el);
          const mode = e.dataset.mode;
          if (!mode) return;
          App.state.domainStatsMode = mode;
          document.querySelectorAll("[data-action='domain-stats-mode']")
            .forEach((sp) => {
              const s = /** @type HTMLElement */ (sp);
              const span = s.closest('span');
              if (span) {
                span.classList.toggle('active', s.dataset.mode === mode);
              }
            });
          this.renderDomainStats();
        });
      },
    );

    const activeMode = App.state.domainStatsMode;
    const activeSvg = document.querySelector(
      `[data-action='domain-stats-mode'][data-mode='${activeMode}']`,
    );
    if (activeSvg) {
      const span = activeSvg.closest('span');
      if (span) span.classList.add('active');
    }

    let resizeTimer = 0;
    addEventListener('resize', () => {
      this.renderDomainStats();
      this.renderActivityCard();
      if (App.state.activeTab === 'homescreens') {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => UI.layoutMasonry(), 100);
      }
    });

    App.dom.container.addEventListener('error', (event) => {
      Utils.handleImageError(event);
    }, true);

    /** @type {number | undefined} */
    let searchTimeout;
    App.dom.inputSearch.addEventListener('input', (e) => {
        const target = /** @type HTMLInputElement */ (e.target);
        const val = target.value;
        App.state.search = val;
        Utils.setHidden(App.dom.clearBtn, val.length === 0);
        this.renderIconLibrary();

        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(async () => {
            this.render();
        }, 300);
    });

    App.dom.clearBtn.addEventListener('click', () => {
      clearTimeout(searchTimeout);
      App.state.search = '';
      App.dom.inputSearch.value = '';
      Utils.setHidden(App.dom.clearBtn, true);
      App.dom.inputSearch.focus();
      App.dom.regexBtn.style.display = '';
      this.renderIconLibrary();
      this.render();
    });

    App.dom.sortBtn.addEventListener('click', () => this.showSortMenu());

    App.dom.screenSortBtn?.addEventListener('click', () => {
      const menu = App.dom.sortMenu;
      menu.innerHTML = UI.screenSortOptions.map(opt => `
        <div class="ctx-item ${App.state.screenSort === opt.value ? 'active' : ''}" 
            data-action="screen-sort-option" data-value="${opt.value}">
          <span>${opt.label}</span>
        </div>
      `).join('');
      const rect = App.dom.screenSortBtn.getBoundingClientRect();
      menu.style.left = rect.left + 'px';
      menu.style.top = (rect.bottom + 8) + 'px';
      menu.showPopover();
    });    

    App.dom.viewBtn.addEventListener('click', () => {
      const menu = App.dom.sortMenu;
      menu.innerHTML = `
        <div class="ctx-item ${App.state.view === 'list' && App.state.activeTab === 'requests' ? 'active' : ''}" data-action="view-option" data-value="table">
          <span>Table</span>
        </div>
        <div class="ctx-item ${App.state.view === 'grid' && App.state.activeTab === 'requests' ? 'active' : ''}" data-action="view-option" data-value="grid">
          <span>Grid</span>
        </div>
        <div class="ctx-item ${App.state.activeTab === 'screens' ? 'active' : ''}" data-action="view-option" data-value="screens">
          <span>Screens</span>
        </div>
      `;
      const rect = App.dom.viewBtn.getBoundingClientRect();
      menu.style.left = rect.left + 'px';
      menu.style.top = (rect.bottom + 8) + 'px';
      menu.showPopover();
    });

    App.dom.regexBtn.addEventListener('click', () => {
      clearTimeout(searchTimeout);
      App.state.regexMode = !App.state.regexMode;
      App.dom.regexBtn.classList.toggle('active', App.state.regexMode);
      this.render();
    });

    App.dom.headerCheck.addEventListener(
      'change',
      (e) =>
        Actions.toggleSelectAll(
          (/** @type {HTMLInputElement} */ (e.target)).checked,
        ),
    );

    App.dom.mobileFilterBtn.addEventListener('click', () => {
      this.showMobileFilterPopover();
    });

    document.getElementById('sbContributeBtn')?.addEventListener(
      'click',
      () => {
        App.state.selected.forEach((id) => {
          const app = App.state.idMap.get(id);
          if (
            app && !App.state.contribution.some((a) => a.componentName === id)
          ) {
            App.state.contribution.push(app);
            const tags = App.state.appTags.get(id.toString()) || new Set();
            tags.add('plan');
            App.state.appTags.set(id.toString(), tags);
          }
        });
        this.saveContribution();
        const count = App.state.selected.size;
        Components.Toast.show(
          `${count} icon${count !== 1 ? 's' : ''} added to contribution plan.`,
        );
        Actions.clearAllSelections();
        this.render();
      },
    ); 

    App.dom.sbDownloadBtn.addEventListener('click', () => {
      App.state.actionMode = 'new';
      Actions.downloadBundle();
    });

    App.dom.sbMenuBtn.addEventListener('click', (e) => {
      const menu = document.getElementById('sbMenu');
      if (!menu) return;

      menu.innerHTML = Templates.selectionBarMenu();
      const rect =
        /** @type {DOMRect} */ (/** @type {HTMLElement} */ (e.currentTarget)
          .getBoundingClientRect());

      menu.style.visibility = 'hidden';
      menu.showPopover();

      const x = rect.right - menu.offsetWidth;
      const y = rect.top - menu.offsetHeight - 8;

      menu.style.left = `${x}px`;
      menu.style.top = `${y}px`;
      menu.style.transformOrigin = 'bottom right';
      menu.style.visibility = 'visible';
    });

    document.getElementById('sbHint')?.addEventListener('click', () => {
      Actions.clearAllSelections();
    });

    const headers = {
      '.col.name': 'name',
      '.col.req': 'req',
      '.col.roi': 'roi',
      '.col.points': 'points',
      '.col.install': 'install',
      '.col.first': 'time',
    };

    Object.entries(headers).forEach(([selector, key]) => {
      const el =
        /** @type {HTMLElement} */ (App.dom.listHeader.querySelector(selector));
      if (el) {
        el.title = 'Click to sort';
        el.onclick = () =>
          Actions.toggleSortHeader(/** @type {SortKeys} */ (key));
      }
    });

    document.addEventListener('click', (el) => {
      const e = /** @type {MouseEvent} */ (el);
      const target = /** @type {HTMLElement} */ (e.target);

      const actionEl =
        /** @type {HTMLElement | null} */ (target.closest('[data-action]'));
      if (actionEl) {
        const action = actionEl.dataset.action;

        if (action === 'download-image') {
          const url = actionEl.dataset.url;
          const drawable = actionEl.dataset.drawable;
          if (url && drawable) {
            fetch(url)
              .then((r) => r.blob())
              .then(async (blob) => {
                try {
                  // @ts-expect-error: File System Access API
                  const handle = await showSaveFilePicker({
                    suggestedName: `${drawable}${CONFIG.data.iconExtension}`,
                    types: [
                      {
                        description: 'Image',
                        accept: { 'image/webp': [CONFIG.data.iconExtension] },
                      },
                    ],
                  });
                  const writable = await handle.createWritable();
                  await writable.write(blob);
                  await writable.close();
                } catch (e) {
                  const err = /** @type {Error} */ (e);
                  if (err.name === 'AbortError') {
                    console.log('User cancelled the save dialog.');
                    return;
                  }

                  const a = document.createElement('a');
                  a.href = URL.createObjectURL(blob);
                  a.download = `${drawable}${CONFIG.data.iconExtension}`;
                  a.click();
                  URL.revokeObjectURL(a.href);
                }
              })
              .catch(() =>
                Components.Toast.show('Failed to download image', 'error')
              );
          }
          return;
        }

        if (action === 'library-download-svg') {
          const url = actionEl.dataset.url;
          const drawable = actionEl.dataset.drawable;
          if (url && drawable) {
            fetch(url)
              .then((r) => r.blob())
              .then((blob) => {
                const a = document.createElement('a');
                a.href = URL.createObjectURL(blob);
                a.download = `${drawable}.svg`;
                a.click();
                URL.revokeObjectURL(a.href);
              })
              .catch(() =>
                Components.Toast.show('Failed to download SVG', 'error')
              );
          }
          UI.closeContextMenu();
          return;
        }

        if (action === 'library-copy-svg') {
          const drawable = actionEl.dataset.drawable;
          if (drawable) {
            const svgUrl =
              `${CONFIG.data.svgPath}${drawable}.svg`;
            fetch(svgUrl)
              .then((r) => r.text())
              .then((svgText) => {
                Actions.copyToClipboard(svgText);
              })
              .catch(() => {
                Components.Toast.show('Failed to copy SVG', 'error');
              });
          }
          UI.closeContextMenu();
          return;
        }

        if (action === 'library-copy-name') {
          const drawable = actionEl.dataset.drawable;
          if (drawable) {
            Actions.copyToClipboard(drawable);
          }
          UI.closeContextMenu();
          return;
        }

        if (action === 'open-link') {
          const url = actionEl.dataset.url;
          if (url) {
            const a = document.createElement('a');
            a.href = url;
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
            a.click();
            UI.closeContextMenu();
          }
          return;
        }

        if (action === 'restore-original') {
          const id = actionEl.dataset.id;
          const app = App.state.contribution.find((a) =>
            a.componentName === id
          );
          if (app && id) {
            delete App.state.contributionOverrides[id];
            UI.saveContribution();
            UI.render();
          }
          UI.closeContextMenu();
          return;
        }

        if (action === 'remove-from-contribution') {
          const id = actionEl.dataset.id ?? '';
          App.state.contribution = App.state.contribution.filter((a) =>
            a.componentName !== id
          );
          const tags = App.state.appTags.get(id.toString());
          if (tags) tags.delete('plan');
          if (App.state.contribution.length === 0) {
            App.state.contributionActive = false;
            App.state.activeFilters.delete('plan');
          }
          UI.saveContribution();
          UI.render();
          UI.closeContextMenu();
          return;
        }

        if (action === 'copy-appfilter-entry') {
          const id = actionEl.dataset.id;
          if (id) Actions.copyAppFilterEntry(id);
          return;
        }

        if (action === 'copy-name-id-entry') {
          const id = actionEl.dataset.id;
          if (id) Actions.copyNamesAndIDs([id]);
          return;
        }

        if (action === 'copy-pkg-entry') {
          const id = actionEl.dataset.id;
          if (id) Actions.copyPkgName(id);
          return;
        }

        if (action === 'copy-filter-entry') {
          const id = actionEl.dataset.id;
          if (id) Actions.copyFilterEntry(id);
          return;
        }

        if (action === 'copy-app-id') {
          const id = actionEl.dataset.id;
          if (id) Actions.copyAppId(id);
          return;
        }

        if (action === 'sb-download-metadata') {
          App.state.actionMode = 'link';
          Actions.downloadBundle();
          Actions.closeSbMenu();
          return;
        }

        if (action === 'sb-remove-from-plan') {
          App.state.selected.forEach(id => {
            const app = App.state.contribution.find(a => a.componentName === id);
            if (app) {
              App.state.contribution = App.state.contribution.filter(a => a.componentName !== id);
              const tags = App.state.appTags.get(id);
              if (tags) tags.delete('plan');
            }
          });
          UI.saveContribution();
          const count = App.state.selected.size;
          Components.Toast.show(`${count} icon${count !== 1 ? 's' : ''} removed from plan.`);
          Actions.clearAllSelections();
          UI.render();
          Actions.closeSbMenu();
          return;
        }

        if (action === 'sb-copy-appfilter') {
          Actions.copyAppFilter();
          Actions.closeSbMenu();
          return;
        }

        if (action === 'sb-copy-nameid') {
          Actions.copyNamesAndIDs();
          Actions.closeSbMenu();
          return;
        }

        if (action === 'sb-copy-pkgs') {
          Actions.copySelectedPkgs();
          return;
        }

        if (action === 'sb-copy-app-ids') {
          Actions.copySelectedAppIds();
          return;
        }

        if (action === 'sb-copy-filter-entries') {
          const entries = [...App.state.selected]
            .map((id) => `"${id}",`)
            .join('\n');
          Actions.copyToClipboard(entries);
          Actions.closeSbMenu();
          return;
        }

        if (action === 'view-option') {
          const value = actionEl.dataset.value;
          if (value === 'screens') {
            App.state.activeTab = 'requests';
            App.state.view = 'screens';
            App.dom.viewLabel.textContent = 'Screens';
          } else {
            App.state.activeTab = 'requests';
            App.state.view = value === 'table' ? 'list' : value;
            App.dom.viewLabel.textContent = value === 'table' ? 'Table' : 'Grid';
          }
          App.dom.sortMenu.hidePopover();
          this.render();
          return;
        }

        if (action === 'sort-option') {
          const value = actionEl.dataset.value;
          if (!value) return;
          if (App.state.activeTab === 'top-icon-creators') {
            App.state.contributorSort = value;
            const opt = UI.contributorSortOptions.find(
              (o) => o.value === value,
            );
            App.dom.sortLabel.textContent = opt?.label || value;
          } else {
            App.state.sort = value;
            const opt = UI.sortOptions.find((o) => o.value === value);
            App.dom.sortLabel.textContent = opt?.label || value;
          }
          App.dom.sortMenu.hidePopover();
          this.render();
          return;
        }

        if (action === 'screen-sort-option') {
          const value = actionEl.dataset.value;
          if (!value) return;
          App.state.screenSort = value;
          App.dom.screenSortLabel.textContent = actionEl.textContent.trim();
          App.dom.sortMenu.hidePopover();
          this.render();
          return;
        }

        if (action === 'screen-add-to-plan') {
          const screenId = actionEl.dataset.screenId;
          if (screenId && App.state.screensData[screenId]) {
            const ids = App.state.screensData[screenId];
            ids.forEach(id => {
              const app = App.state.idMap.get(id);
              if (app && !App.state.contribution.some(a => a.componentName === id)) {
                App.state.contribution.push(app);
                const tags = App.state.appTags.get(id) || new Set();
                tags.add('plan');
                App.state.appTags.set(id, tags);
              }
            });
            UI.saveContribution();
            UI.updateContributionBadge();
            Components.Toast.show(`${ids.length} icons added to plan`);
          }
          return;
        }

        if (action === 'filter-tag-toggle') {
          const id = actionEl.dataset.filterId;
          if (!id) return;
          const s = App.state.activeFilters;
          Utils.mutualExclusiveTags(id, s);
          this.render();
          return;
        }

        if (action === 'mobile-filter-toggle') {
          const id = actionEl.dataset.filterId;
          if (!id) return;
          const s = App.state.activeFilters;
          Utils.mutualExclusiveTags(id, s);
          this.render();
          this.showMobileFilterPopover();
          return;
        }

        if (action === 'regex-suggestion') {
          const value = actionEl.dataset.value;
          if (!value) return;
          App.dom.inputSearch.value = value;
          App.dom.inputSearch.focus();
          App.dom.inputSearch.dispatchEvent(new Event('input'));
          this.hideRegexAutocomplete();
          return;
        }

        if (action === 'sort-header-toggle') {
          const key = actionEl.dataset.sortKey;
          if (key) Actions.toggleSortHeader(/** @type {SortKeys} */ (key));
          return;
        }

        if (action === 'domain-filter') {
          const domain = actionEl.dataset.domain;
          if (!domain) return;

          App.state.regexMode = true;
          App.dom.regexBtn.classList.add('active');
          App.state.search = `^${domain}\\.`;
          App.dom.inputSearch.value = App.state.search;
          Utils.setHidden(App.dom.clearBtn, false);
          UI.render();
          return;
        }

        if (action === 'issue-jump') {
          const issueId = actionEl.dataset.issue;
          if (issueId) UI.jumpToIssue(issueId);
          return;
        }

        if (action === 'mode-select') {
          const id =
            /** @type {'link' | 'new' | undefined} */ (actionEl.dataset.id);
          const e = /** @type HTMLInputElement */ (actionEl);
          const mode =
            /** @type {'link' | 'new' | 'set-all-new' | 'set-all-link'} */ (e
              .value);

          if (mode === 'set-all-new' || mode === 'set-all-link') {
            const newMode = mode === 'set-all-new' ? 'new' : 'link';
            App.state.contribution.forEach((a) => {
              if (!App.state.contributionOverrides[a.componentName]) {
                App.state.contributionOverrides[a.componentName] = {};
              }
              App.state.contributionOverrides[a.componentName].mode = newMode;
            });
            UI.saveContribution();
            UI.render();
            return;
          }

          if (!id) return;

          if (!App.state.contributionOverrides[id]) {
            App.state.contributionOverrides[id] = {};
          }
          App.state.contributionOverrides[id].mode = mode;
          UI.saveContribution();
          UI.updateIssues();
          return;
        }
      }

      const input = target.closest(
        '.contribution-name-input, .contribution-svg-input',
      );
      if (input) {
        input.classList.remove('issue-highlight');
      }

      const libraryCard =
        /** @type {HTMLElement} */ (target.closest('.library-icon-card'));
      if (libraryCard) {
        if (libraryCard.closest('#iconReviewResults')) return;
        e.stopPropagation();
        const drawable = libraryCard.dataset.drawable;
        const icon = App.state.existingIcons.find((i) =>
          i.drawable === drawable
        );
        if (icon) this.showLibraryIconMenu(e, icon);
        return;
      }

      const trigger = target.closest('.ctx-trigger');
      if (trigger) {
        if (App.state.contributionActive) {
          e.stopPropagation();
          const row = /** @type {HTMLElement} */ (trigger.closest('[data-id]'));
          if (!row) return;
          const id = row.dataset.id;
          const app = App.state.contribution.find((a) =>
            a.componentName === id
          );
          if (app) {
            App.dom.rowMenu.innerHTML = Templates.contributionRowMenu(app);
            const rect = trigger.getBoundingClientRect();
            const menu = App.dom.rowMenu;
            menu.style.visibility = 'hidden';
            menu.showPopover();
            const w = menu.offsetWidth || 220;
            let x = rect.right - w;
            let y = rect.bottom + 4;
            if (x < 0) x = rect.right - w;
            if (y + 200 > innerHeight) y = rect.top - 200 - 4;
            menu.style.left = `${x}px`;
            menu.style.top = `${y}px`;
            menu.style.transformOrigin = 'top right';
            menu.style.visibility = 'visible';
          }
          return;
        }
        e.stopPropagation();
        const row = /** @type {HTMLElement} */ (trigger.closest('[data-id]'));
        if (!row) return;
        const id = row.dataset.id;
        if (!id) return;
        const app = App.state.idMap.get(id);
        if (app) this.showRowMenu(e, app);
        return;
      }

      if (target.closest('a')) {
        e.stopPropagation();
        return;
      }

      if (
        this.regexListEl && !this.regexListEl.contains(target) &&
        target !== App.dom.inputSearch
      ) {
        this.hideRegexAutocomplete();
      }

      const item = /** @type {HTMLElement} */ (target.closest('[data-id]'));
      if (!item || !item.dataset.id) return;
      if (!App.state.contributionActive) {
        Actions.toggleSelection(item.dataset.id, /** @type {MouseEvent} */ (e));
      }
    });

    document.addEventListener('keydown', (el) => {
      const e = /** @type {KeyboardEvent} */ (el);
      const target = /** @type {HTMLElement} */ (e.target);

      // Esc on search input — remove focus
      if (e.key === 'Escape' && target === App.dom.inputSearch) {
        App.dom.inputSearch.blur();
        return;
      }

      if (
        target.tagName === 'INPUT' && /** @type {HTMLInputElement} */
        (target).type !== 'checkbox'
      ) return;

      // 1. Focus Search (/ or Ctrl + K)
      if (e.key === '/' || (e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        App.dom.inputSearch.focus();
      }

      // 2. Select All (Ctrl+A)
      if ((e.ctrlKey || e.metaKey) && e.key === 'a') {
        e.preventDefault();
        Actions.toggleSelectAll(true);
      }

      // 3. Clear Selection (Esc)
      if (e.key === 'Escape') {
        if (App.state.selected.size > 0) Actions.clearAllSelections();
      }

      // 4. Focus selection bar (Ctrl + Enter)
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        if (App.state.selected.size > 0) {
          e.preventDefault();
          App.dom.sbDownloadBtn.focus();
          App.dom.sbDownloadBtn.click();
        }
      }
    });

    App.dom.container.addEventListener(
      'keydown',
      (/** @type {KeyboardEvent} */ e) => {
        const target = /** @type {HTMLElement | null} */ (e.target);
        if (!target) return;

        if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return;

        // --- 1. Selection & Actions (Enter/Space) ---
        if (!(e.ctrlKey || e.metaKey) && e.key === 'Enter' || e.key === ' ') {
          // A. Row/Card Selection
          if (
            target.classList.contains('list-row') ||
            target.classList.contains('grid-card')
          ) {
            e.preventDefault(); // Prevent page scroll on Space
            const id = target.dataset.id;
            if (!id) return;
            Actions.toggleSelection(id, e); // Pass event for Shift logic
          }

          // B. Context Menu Trigger
          if (target.classList.contains('ctx-trigger')) {
            e.preventDefault();
            e.stopPropagation();
            const row =
              /** @type {HTMLElement | null} */ (target.closest('[data-id]'));
            if (!row) return;
            const id = row.dataset.id;
            if (!id) return;
            const app = App.state.idMap.get(id);
            if (!app) return;

            const rect = target.getBoundingClientRect();
            const fakeEvent = {
              clientX: rect.left + rect.width / 2,
              clientY: rect.top + rect.height / 2,
            };

            UI.showRowMenu(fakeEvent, app);
          }
          return; // Done with Enter/Space
        }

        // --- 2. Navigation (Arrow Keys) ---
        if (
          ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)
        ) {
          const item =
            /** @type {HTMLElement | null} */ (target.closest('[data-id]'));
          if (!item) return;

          e.preventDefault(); // Prevent scrolling

          // Get only valid items (ignore loaders/sentinels)
          const items = /** @type {HTMLElement[]} */ (Array.from(
            App.dom.container.querySelectorAll('[data-id]'),
          ));
          const index = items.indexOf(item);
          let nextIndex = index;

          if (App.state.view === 'list') {
            // List: Up/Down only
            if (e.key === 'ArrowUp') nextIndex = index - 1;
            if (e.key === 'ArrowDown') nextIndex = index + 1;
          } else {
            // Grid: Calculate columns dynamically
            const itemWidth = item.getBoundingClientRect().width + 16; // Width + Gap
            const containerWidth = App.dom.container.clientWidth;
            const cols = Math.floor(containerWidth / itemWidth) || 1;

            if (e.key === 'ArrowLeft') nextIndex = index - 1;
            if (e.key === 'ArrowRight') nextIndex = index + 1;
            if (e.key === 'ArrowUp') nextIndex = index - cols - 1;
            if (e.key === 'ArrowDown') nextIndex = index + cols + 1;
          }

          // Apply Focus if valid
          if (nextIndex >= 0 && nextIndex < items.length) {
            items[nextIndex].focus();
          }
        }
      },
    );

    const menus = ['rowMenu', 'mobileFilterMenu', 'sortMenu'];
    menus.forEach((id) => {
      const menu = /** @type {HTMLElement} */ (App
        .dom[/** @type {keyof typeof App.dom} */ (id)]);
      if (!menu) return;

      if (menu) {
        menu.addEventListener('toggle', (e) => {
          if (e.newState === 'closed') {
            // Wait for CSS transition
            setTimeout(() => menu.innerHTML = '', 200);
          }
        });
      }

      menu.addEventListener('keydown', (e) => {
        const items = /** @type {HTMLElement[]} */ (Array.from(
          menu.querySelectorAll('.ctx-item'),
        ));
        const index = items.indexOf(
          /** @type {HTMLElement} */ (document.activeElement),
        );

        if (e.key === 'ArrowDown') {
          e.preventDefault();
          const next = items[index + 1] || items[0];
          next.focus();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          const prev = items[index - 1] || items[items.length - 1];
          prev.focus();
        } else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          (/** @type {HTMLElement} */ (document.activeElement)).click();
        } else if (e.key === 'Tab') {
          e.preventDefault();
          this.closeContextMenu();
        }
      });
    });
  },

  initObserver() {
    this.observer = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
            const more = this.loadMore();
            App.dom.sentinel.style.opacity = more ? '1' : '0';
        }
    }, { rootMargin: '400px' });
    this.observer.observe(App.dom.sentinel);
  },

  async render() {
    App.state.homeRenderId = (App.state.homeRenderId || 0) + 1;
    this.restoreMainChrome();

    App.dom.container.style.position = '';
    App.dom.container.style.height = '';
    
    if (App.state.lowQualityActive) {
      document.getElementById('sectionTitle')?.classList.add('is-hidden');
      this.renderLowQualityMode();
      return;
    }

    if (App.state.iconReviewActive) {
      document.getElementById('sectionTitle')?.classList.add('is-hidden');
      this.renderIconReview();
      return;
    }

    if (App.state.contributionActive) {
      document.getElementById('sectionTitle')?.classList.add('is-hidden');
      await this.renderContributionMode();
      return;
    }

    if (App.state.activeTab === 'top-icon-creators') {
      this.renderContributorPoints();
      return;
    }

    if (App.state.activeTab === 'homescreens') {
      this.renderHomeScreens();
      return;
    }

    const s = App.state;
    if (s.view === 'screens') {
      App.dom.viewLabel.textContent = 'Screens';
    } else if (s.view === 'grid') {
      App.dom.viewLabel.textContent = 'Grid';
    } else {
      App.dom.viewLabel.textContent = 'Table';
    }
    App.dom.container.innerHTML = '';
    App.dom.container.style.position = '';
    App.dom.container.style.height = '';
    App.dom.container.className = s.view === 'grid' ? 'grid-container' : s.view === 'screens' ? 'screens-grid' : '';

    this.generateFilters();
    this.syncFilterTagState();
    Data.process();
    Data.syncUrlState();
    this.updateHeader();
    this.renderIconLibrary();

    const requestsCount = document.getElementById('requestsCount');
    if (requestsCount) {
      requestsCount.textContent = Utils.compactNumber(s.currentData.length);
    }

    const copyMatchesBtn = document.getElementById('copyDynamicMatchesBtn');
    if (copyMatchesBtn) {
      Data.getDynamicMatches().then(commands => {
        if (commands.length > 0) {
          copyMatchesBtn.querySelector('.copy-count').textContent = `${commands.length}`;
          copyMatchesBtn.classList.remove('is-hidden');
        } else {
          copyMatchesBtn.classList.add('is-hidden');
        }
      });
    }

    if (App.state.view === 'screens' && App.state.activeTab === 'requests') {
      App.dom.sortBtn.classList.add('is-hidden');
      App.dom.screenSortBtn.classList.remove('is-hidden');
      document.getElementById('filterContainer')?.classList.add('is-hidden');
      App.dom.mobileFilterBtn.classList.add('is-hidden');
      const activeLabel = UI.screenSortOptions.find(o => o.value === s.screenSort)?.label || 'Most requested';
      App.dom.screenSortLabel.textContent = activeLabel;
      App.dom.listHeader.style.display = 'none';
      App.dom.sentinel.style.display = 'none';
      this.renderScreens();
      return;
    }

    App.dom.sortBtn.classList.remove('is-hidden');
    App.dom.screenSortBtn.classList.add('is-hidden');
    document.getElementById('filterContainer')?.classList.remove('is-hidden');
    App.dom.mobileFilterBtn.classList.remove('is-hidden');

    if (s.currentData.length === 0) {
      App.dom.container.innerHTML = Templates.emptyState();
      this.updateHeader();
      App.dom.listHeader.style.display = s.view === 'list' ? 'grid' : 'none';
      App.dom.sentinel.style.display = '';
      App.dom.screenSortBtn.classList.add('is-hidden');
      document.querySelector('.controls')?.classList.remove('is-hidden');
      return;
    }

    s.renderedCount = 0;
    this.loadMore();

    App.dom.listHeader.style.display = s.view === 'list' ? 'grid' : 'none';
    App.dom.sentinel.style.display = '';
    App.dom.screenSortBtn.classList.add('is-hidden');
    document.querySelector('.controls')?.classList.remove('is-hidden');
  },

  /**
   * Re-run the views affected by background datasets, keeping the user's
   * place in the list when the refresh happens mid-scroll.
   */
  async refreshAfterDeferredData() {
    this.renderActivityCard();
    this.renderPriorityChart();
    this.updateLowQualityBadge();

    const s = App.state;
    const isList =
      !s.lowQualityActive &&
      !s.iconReviewActive &&
      !s.contributionActive &&
      s.activeTab === 'requests' &&
      s.view !== 'screens';
    const renderedCount = isList ? s.renderedCount : 0;
    const scrollY = window.scrollY;

    await this.render();

    if (isList) {
      while (s.renderedCount < renderedCount && this.loadMore()) { /* restore */ }
      if (window.scrollY !== scrollY) window.scrollTo(0, scrollY);
    }
  },

  /**
   * @returns {boolean}
   */
  loadMore() {
    const s = App.state;
    if (s.renderedCount >= s.currentData.length) return false;

    const end = Math.min(
      s.renderedCount + CONFIG.ui.batchSize,
      s.currentData.length,
    );
    const batch = s.currentData.slice(s.renderedCount, end);
    /** @type {string[]} */
    const htmlParts = [];

    batch.forEach((app) => {
      const id = app.componentName;
      const isSelected = s.selected.has(id);
      const iconUrl =
        `${CONFIG.data.assetsPath}${app.drawable}${CONFIG.data.iconExtension}`;

      let html;
      const tags = Utils.getTagsForApp(id);
      if (s.view === 'list') {
        html = Templates.listRow(
          app,
          isSelected,
          tags,
          iconUrl,
          Utils.formatDate(app.firstAppearance),
          Utils.formatDate(app.lastRequested),
        );
      } else {
        html = Templates.gridCard(app, tags, isSelected, iconUrl);
      }

      htmlParts.push(html.trim());
    });

    // Parse the whole batch once instead of 500 separate innerHTML assignments.
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = htmlParts.join('');
    const fragment = document.createDocumentFragment();
    while (tempDiv.firstChild) {
      fragment.appendChild(tempDiv.firstChild);
    }

    App.dom.container.appendChild(fragment);
    s.renderedCount = end;
    return true;
  },

  layoutMasonry() {
    if (App.state.activeTab !== 'homescreens') return;

    const container = App.dom.container;
    
    if (!container.classList.contains('screens-grid')) return;

    const targetCards = container.querySelectorAll('.home-screen-card, .add-home-screen-card');
    if (targetCards.length === 0) return;

    const cards = Array.from(targetCards);
    const gap = parseFloat(getComputedStyle(container).gap) || 16;
    const containerWidth = container.offsetWidth;
    if (containerWidth === 0) return;

    const isMobile = containerWidth < 500;
    const columnCount = isMobile ? 2 : Math.max(1, Math.floor((containerWidth + gap) / (216 + gap)));
    const cardWidth = (containerWidth - (columnCount - 1) * gap) / columnCount;

    container.style.cssText = `position: relative; height: 0`;
    
    cards.forEach(c => {
      c.style.cssText = `width: ${cardWidth}px`;
    });

    const colHeights = new Array(columnCount).fill(0);
    const positions = cards.map(card => {
      const shortestCol = colHeights.reduce((min, h, i) => h < colHeights[min] ? i : min, 0);
      const top = colHeights[shortestCol];
      const left = shortestCol * (cardWidth + gap);
      colHeights[shortestCol] += card.offsetHeight + gap;
      return { left, top };
    });

    cards.forEach((card, i) => {
      card.style.cssText += `; position: absolute; left: ${positions[i].left}px; top: ${positions[i].top}px`;
    });

    container.style.height = `${Math.max(...colHeights)}px`;
  },

  showSortMenu() {
    const menu = App.dom.sortMenu;
    const leaderboard = App.state.activeTab === 'top-icon-creators';
    const options = leaderboard
      ? UI.contributorSortOptions
      : UI.sortOptions.filter((opt) => {
        return !(opt.value === 'trending' &&
          Object.keys(App.state.trendingDeltas).length === 0);
      });
    const activeSort = leaderboard
      ? App.state.contributorSort
      : App.state.sort;

    menu.innerHTML = Templates.sortMenuItems(options, activeSort);

    menu.querySelectorAll('.ctx-item').forEach((i) => {
      const item = /** @type {HTMLElement} */ (i);
      item.onclick = () => {
        const value = item.dataset.value;
        if (!value) return;
        if (leaderboard) {
          App.state.contributorSort = value;
        } else {
          App.state.sort = value;
        }
        const opt = options.find((o) => o.value === value);
        App.dom.sortLabel.textContent = opt?.label || item.textContent.trim();
        menu.hidePopover();
        this.render();
      };
    });

    const rect = App.dom.sortBtn.getBoundingClientRect();
    menu.style.left = rect.left + 'px';
    menu.style.top = (rect.bottom + 8) + 'px';
    menu.showPopover();
  },

  generateFilters() {
    const c = App.dom.filterBox;
    if (!c) return;
    c.innerHTML = '';

    CONFIG.data.filters.forEach((id) => {
      let count = 0;
      App.state.appTags.forEach((tags) => {
        if (tags.has(id)) count++;
      });
      if (count === 0) return;

      const meta = App.state.filterMetadata.get(id);
      if (!meta) return;

      const btn = document.createElement('button');
      btn.className = `tag tag-${id} chip`;
      btn.textContent = meta.label;
      btn.title = meta.description || `Filter by ${meta.label}`;
      btn.dataset.action = 'filter-tag-toggle';
      btn.dataset.filterId = id;
      btn.setAttribute('aria-pressed', String(App.state.activeFilters.has(id)));
      if (App.state.activeFilters.has(id)) btn.classList.add('active');
      c.appendChild(btn);
    });
  },

  syncFilterTagState() {
    const c = App.dom.filterBox;
    if (!c) return;

    const active = App.state.activeFilters;
    c.querySelectorAll('[data-filter-id]').forEach((el) => {
      if (!(el instanceof HTMLElement)) return;
      const id = el.dataset.filterId;
      if (!id) return;
      const isActive = active.has(id);
      el.classList.toggle('active', isActive);
      el.setAttribute('aria-pressed', String(isActive));
    });
  },

  /**
   * @param {string} id
   */
  updateItemVisuals(id) {
    const isSelected = App.state.selected.has(id);
    document.querySelectorAll(`[data-id="${id}"]`).forEach((el) => {
      el.classList.toggle('selected', isSelected);
      const cb = /** @type {HTMLInputElement} */ (el.querySelector(
        "input[type='checkbox']",
      ));
      if (cb) cb.checked = isSelected;
    });
  },

  /** Restore the shared "Updated …" subtitle used by all main views. */
  updateHeaderSubtitle() {
    const subtitleEl = App.dom.headerSubtitle;
    if (App.state.lastUpdate) {
      const timeAgo = Utils.timeAgo(App.state.lastUpdate);
      const fullDate = new Date(App.state.lastUpdate + 'T00:00:00')
        .toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const displayText = timeAgo === 'Today'
        ? 'Updated today'
        : `Updated ${timeAgo} ago`;
      subtitleEl.innerHTML =
        `<a href="https://github.com/LawnchairLauncher/lawnicons-requests-dashboard" target="_blank" title="Last update: ${fullDate}">${displayText}</a>`;
    } else {
      subtitleEl.innerHTML = '';
    }
  },

  updateHeader() {
    const total = App.state.currentData.length;

    // Text
    this.updateHeaderSubtitle();

    // Checkbox
    const hc = App.dom.headerCheck;
    if (total === 0) {
      hc.checked = false;
      hc.indeterminate = false;
      return;
    }

    let count = 0;
    App.state.currentData.forEach((app) => {
      if (App.state.selected.has(app.componentName)) count++;
    });

    hc.checked = count === total;
    hc.indeterminate = count > 0 && count < total;

    const filterCount = App.state.activeFilters.size;
    if (filterCount > 0) {
      App.dom.mobileFilterCount.textContent = `(${filterCount})`;
    } else {
      App.dom.mobileFilterCount.textContent = '';
    }

    this.updateSelectionBar();
  },

  updateSelectionBar() {
    const count = App.state.selected.size;
    const bar = App.dom.sbBar;

    if (count > 0) {
      bar.classList.add('visible');
      App.dom.sbCount.textContent = `${count} icon${count !== 1 ? 's' : ''}`;
    } else {
      bar.classList.remove('visible');
    }
  },

  renderScreens() {
    const s = App.state;
    
    App.dom.container.innerHTML = '';
    App.dom.container.removeAttribute('style');
    App.dom.container.className = 'screens-grid view-screens'; 
    
    App.dom.sbBar.classList.remove('visible');

    const screens = s.screensData;
    if (!screens || Object.keys(screens).length === 0) {
      App.dom.container.innerHTML = '<div class="empty-state"><h3>No screens yet</h3><p>Screens will appear after email parsing.</p></div>';
      return;
    }

    let entries = Object.entries(screens).map(([id, ids]) => {
      let totalReq = 0;
      let totalInst = 0;
      let easyCount = 0;
      let supportedCount = 0;
      const previewIcons = [];

      ids.forEach(comp => {
        const app = s.idMap.get(comp);
        if (!app) return;
        totalReq += app.requestCount || 0;
        const inst = Utils.parseInstalls(app.installs);
        if (inst > 0) totalInst += inst;
        const tags = s.appTags.get(comp);
        if (tags?.has('easy')) easyCount++;
        if (tags?.has('supported')) supportedCount++;
        
        if (previewIcons.length < 4) {
          previewIcons.push({
            drawable: app.drawable,
            label: app.label,
          });
        }
      });

      return {
        id,
        ids,
        count: ids.length,
        sumReq: totalReq,
        sumInst: totalInst,
        easyPct: ids.length ? Math.round(easyCount / ids.length * 100) : 0,
        supportedCount,
        previewIcons,
      };
    });

    const [sortKey, sortDir] = s.screenSort.split('-');
    entries.sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'missing') cmp = a.count - b.count;
      else if (sortKey === 'req') cmp = a.sumReq - b.sumReq;
      else if (sortKey === 'inst') cmp = a.sumInst - b.sumInst;
      else if (sortKey === 'easy') cmp = a.easyPct - b.easyPct;
      return sortDir === 'desc' ? -cmp : cmp;
    });

    const query = Utils.parseSearchQuery(s.search);
    const activeFilters = new Set([...s.activeFilters, ...query.tags]);

    if (query.text) {
      entries = entries.filter(screen => {
        return screen.ids.some(comp => {
          const app = s.idMap.get(comp);
          if (!app) return false;

          if (s.regexMode) {
            try {
              const regex = new RegExp(query.text, 'i');
              return regex.test(app.label) || regex.test(app.componentName);
            } catch { return false; }
          } else {
            const term = query.text.toLowerCase();
            return app.label.toLowerCase().includes(term) ||
              app.componentName.toLowerCase().includes(term);
          }
        });
      });
    }

    if (entries.length === 0) {
      App.dom.container.innerHTML = '<div class="empty-state"><svg><use href="#ic-search"/></svg><h3>No screens found</h3><p>Try adjusting your search or filters.</p></div>';
      App.dom.container.className = '';
      return;
    }    

    entries.forEach(screen => {
      const card = document.createElement('div');
      card.className = 'screen-card';
      card.dataset.screenId = screen.id;

      let previewHtml = '<div class="screen-preview">';
      screen.previewIcons.forEach(icon => {
        previewHtml += '<img src="' + CONFIG.data.assetsPath + icon.drawable + CONFIG.data.iconExtension + '" class="screen-preview-icon" loading="lazy" onerror="this.style.display=\'none\'" alt="' + icon.label + '" />';
      });
      previewHtml += '</div>';

      const iconLabel = screen.count === 1 ? 'icon' : 'icons';
      const reqLabel = screen.count === 1 ? 'request' : 'requests';
      const supLabel = screen.supportedCount === 1 ? 'supported icon' : 'supported icons';

      card.innerHTML = 
        (screen.supportedCount > 0 ? '<span class="status-pill status-supported screen-card-supported">' + screen.supportedCount + ' ' + supLabel + '</span>' : '') +
        previewHtml +
        (function() {
          const countries = new Set();
          const graph = App.state.requestsGraph;
          if (graph) {
            screen.ids.forEach(comp => {
              const domain = comp.split('/')[0].split('.')[0];
              if (ISO_COUNTRIES.has(domain)) {
                countries.add(domain);
              } else if (graph[comp]) {
                const geoNeighbors = Object.keys(graph[comp]).filter(n => ISO_COUNTRIES.has(n.split('/')[0].split('.')[0]));
                if (geoNeighbors.length > 0) {
                  geoNeighbors.forEach(n => countries.add(n.split('/')[0].split('.')[0]));
                } else {
                  countries.add('us');
                }
              } else {
                countries.add('us');
              }
            });
          }
          const arr = [...countries].sort();
          const countryStr = arr.length > 3 ? 'global' : arr.join(', ');
          return '<div class="screen-card-header"><span>' + screen.id + '</span>' + (countryStr ? '<span class="screen-card-countries">' + countryStr + '</span>' : '') + '</div>';
        })() +
        '<div class="screen-card-description">' + screen.count + ' ' + iconLabel + '</div>' +
        '<div class="screen-card-description">' + Utils.compactNumber(screen.sumReq) + ' ' + reqLabel + '</div>' +
        (screen.sumInst > 0 ? '<div class="screen-card-description">' + Utils.compactNumber(screen.sumInst) + ' installs</div>' : '') +   
        (screen.easyPct > 0 ? '<div class="screen-card-description">' + screen.easyPct + '% easy</div>' : '') +
        '<button class="screen-card-add-to-plan" data-action="screen-add-to-plan" data-screen-id="' + screen.id + '" title="Add to plan"><svg><use href="#ic-add-to-plan"/></svg></button>';

      card.addEventListener('click', (e) => {
        if (e.target instanceof HTMLElement && e.target.closest('[data-action]')) return;
        App.state.activeTab = 'requests';
        App.state.view = 'list';
        App.dom.viewLabel.textContent = 'Table';
        App.state.search = screen.id;
        App.dom.inputSearch.value = screen.id;
        Utils.setHidden(App.dom.clearBtn, false);
        Data.syncUrlState();
        this.render();
      });

      App.dom.container.appendChild(card);
    });
  },

  renderContributorPoints() {
    App.state.homeRenderId = (App.state.homeRenderId || 0) + 1;

    App.dom.container.innerHTML = '';
    App.dom.container.removeAttribute('style');
    App.dom.container.className = 'contributor-leaderboard';

    document.querySelector('.controls')?.classList.remove('is-hidden');
    document.getElementById('copyDynamicMatchesBtn')?.classList.add('is-hidden');
    document.getElementById('filterContainer')?.classList.add('is-hidden');
    App.dom.mobileFilterBtn.classList.add('is-hidden');
    App.dom.viewBtn.classList.add('is-hidden');
    App.dom.sortBtn.classList.remove('is-hidden');
    App.dom.sortBtn.title = 'Sort creators';
    App.dom.screenSortBtn.classList.add('is-hidden');
    App.dom.listHeader.style.display = 'none';
    App.dom.sentinel.style.display = 'none';
    App.dom.sbBar.classList.remove('visible');

    const countEl = document.getElementById('contributorsCount');
    if (countEl) {
      countEl.textContent = String(
        Object.keys(App.state.contributorPoints || {}).length,
      );
    }

    const [key, dir] = App.state.contributorSort.split('-');
    const rows = Object.entries(App.state.contributorPoints || {}).map(
      ([nick, points]) => {
        const earned = Number(points?.earned) || 0;
        return {
          rank: 0,
          nick,
          earned,
          spent: Number(points?.spent) || 0,
          boosted: Number(points?.boosted) || 0,
          balance: Number(points?.balance) || 0,
          accent: points?.accent || SECONDARY_ACCENT_RGB,
          icons: Math.floor(earned / 5),
        };
      },
    );

    const rankByNick = new Map(
      [...rows]
        .sort((a, b) => b.balance - a.balance || a.nick.localeCompare(b.nick))
        .map((row, index) => /** @type {[string, number]} */ ([row.nick, index + 1])),
    );
    rows.forEach((row) => {
      row.rank = rankByNick.get(row.nick) || 0;
    });

    const sorters = {
      nick: (/** @type {typeof rows[number]} */ a, /** @type {typeof rows[number]} */ b) =>
        a.nick.localeCompare(b.nick),
      earned: (a, b) => a.earned - b.earned,
      spent: (a, b) => a.spent - b.spent,
      boosted: (a, b) => a.boosted - b.boosted,
      balance: (a, b) => a.balance - b.balance,
    };
    const sorter = sorters[/** @type {keyof typeof sorters} */ (key)] || sorters.balance;
    rows.sort((a, b) => {
      const result = sorter(a, b);
      return (dir === 'asc' ? result : -result) || a.nick.localeCompare(b.nick);
    });

    App.dom.container.innerHTML = Templates.contributorLeaderboard(rows);
    Data.syncUrlState();
  },

  renderHomeScreens() {
    const oldImages = App.dom.container.querySelectorAll('img');
    oldImages.forEach(img => {
      img.onload = null;
      img.onerror = null;
      img.src = '';
    });

    App.state.homeRenderId = (App.state.homeRenderId || 0) + 1;
    const currentId = App.state.homeRenderId;

    App.dom.container.innerHTML = '';
    App.dom.container.removeAttribute('style');
    App.dom.container.className = '';

    App.dom.container.style.opacity = '0';

    const entries = [...(App.state.homeScreensData || [])].reverse();
    if (!entries || entries.length === 0) {
      App.dom.container.innerHTML = `
        <div class="home-screens-empty">
          ${Templates.addHomeScreenCard()}
          <div class="empty-state"><h3>No home screens yet</h3><p>Submissions will appear here.</p></div>
        </div>
      `;
      App.dom.container.style.opacity = '1';
      document.getElementById('mainTabs')?.classList.remove('is-hidden');
      return;
    }

    App.dom.container.className = 'screens-grid';
    App.dom.sbBar.classList.remove('visible');
    document.querySelector('.controls')?.classList.add('is-hidden');
    App.dom.screenSortBtn.classList.add('is-hidden');
    App.dom.listHeader.style.display = 'none';
    App.dom.sentinel.style.display = 'none';

    const fragment = document.createDocumentFragment();
    const addCardWrapper = document.createElement('div');
    addCardWrapper.innerHTML = Templates.addHomeScreenCard().trim();
    while (addCardWrapper.firstChild) {
      fragment.appendChild(addCardWrapper.firstChild);
    }

    entries.forEach(entry => {
      const imgUrl = `assets/home_screens/images/${entry.image}.webp`;
      const card = document.createElement('div');
      card.className = 'home-screen-card';
      card.innerHTML = `
        <img class="home-screen-card-bg" src="${imgUrl}" loading="lazy" alt="${entry.author}" />
        <div class="home-screen-card-overlay">
          <span class="home-screen-card-author">${entry.author}</span>
          ${entry.description ? `<p class="home-screen-card-desc">${entry.description}</p>` : ''}
        </div>
      `;
      card.addEventListener('click', () => {
        window.open(imgUrl);
      });
      fragment.appendChild(card);
    });
    App.dom.container.appendChild(fragment);

    const images = App.dom.container.querySelectorAll('img');
    let loaded = 0;
    const total = images.length;

    // Функция показа контейнера
    const reveal = () => {
      if (App.state.homeRenderId !== currentId) return;
      App.dom.container.style.opacity = '1';
    };

    if (total === 0) {
      this.layoutMasonry();
      reveal();
    } else {
      // Fallback: показать через 2 секунды даже если картинки не загрузились
      const fallbackTimer = setTimeout(() => {
        if (App.state.homeRenderId !== currentId) return;
        this.layoutMasonry();
        reveal();
      }, 2000);

      images.forEach(img => {
        const onDone = () => {
          if (App.state.homeRenderId !== currentId) return;
          
          loaded++;
          if (loaded === total) {
            clearTimeout(fallbackTimer);
            setTimeout(() => {
              if (App.state.homeRenderId !== currentId) return;
              this.layoutMasonry();
              setTimeout(() => {
                if (App.state.homeRenderId !== currentId) return;
                this.layoutMasonry();
                reveal();  // ← показываем после финальной раскладки
              }, 100);
            }, 200);
          }
        };
        
        if (img.complete && img.naturalWidth > 0) {
          onDone();
        } else {
          img.onload = onDone;
          img.onerror = onDone;
        }
      });
    }
  },

  renderLowQualityMode() {
    document.querySelector('.header-icon')?.classList.add('is-hidden');
    document.querySelector('.controls')?.classList.add('is-hidden');
    document.getElementById('iconLibraryResults')?.classList.add('is-hidden');
    document.getElementById('search-wrapper')?.classList.add('is-hidden');
    document.querySelector('.header')?.classList.add('header-compact');
    document.getElementById('mainTabs')?.classList.add('is-hidden');
    App.dom.screenSortBtn.classList.add('is-hidden');
    App.dom.listHeader.style.display = 'none';
    App.dom.sentinel.style.display = 'none';

    App.dom.header.textContent = 'Low quality icons';
    App.dom.headerSubtitle.textContent = '';
    App.dom.sbBar.classList.remove('visible');
    App.dom.container.className = '';

    if (!document.getElementById('lowQualityBackBtn')) {
      document.querySelector('.header-left')?.insertAdjacentHTML(
        'afterbegin',
        `
              <button class="header-link back-btn" id="lowQualityBackBtn" title="Back to requests">
                  <svg><use href="#ic-arrow-back"/></svg>
              </button>
          `,
      );
      const newLowQABack = document.getElementById('lowQualityBackBtn');
      if (newLowQABack) {
        newLowQABack.onclick = () => {
          App.state.lowQualityActive = false;
          this.render();
          Data.syncUrlState();
        };
      }
    }

    const headerRight = document.querySelector('.header-right');
    const count = App.state.lowQualityData
      ? App.state.lowQualityData.length
      : 0;
    App.dom.headerSubtitle.textContent = `${count} icon${count !== 1 ? 's' : ''}`;
    headerRight?.querySelectorAll('a')?.forEach((a) =>
      a.classList.add('is-hidden')
    );

    if (!document.getElementById('appfilterLink')) {
      headerRight?.insertAdjacentHTML(
        'afterbegin',
        `
              <a id="appfilterLink" href="https://raw.githubusercontent.com/LawnchairLauncher/lawnicons/refs/heads/develop/app/assets/appfilter.xml" class="header-link" title="Current appfilter.xml">
                  <svg><use href="#ic-code-xml"/></svg>
              </a>
          `,
      );
    } else {
      document.getElementById('appfilterLink')?.classList.remove('is-hidden');
    }

    document.getElementById('mainCards')?.classList.add('is-hidden');
    App.dom.container.innerHTML = '';

    Data.fetchLowQualityIcons()
      .then((d) => {
        const data = d;
        App.state.lowQualityData = data;
        const count = data.length;
        App.dom.headerSubtitle.textContent = `${count} icon${
          count !== 1 ? 's' : ''
        }`;
        if (data.length === 0) {
          App.state.lowQualityActive = false;
          Components.Toast.show('All existing icons look good.');
          this.render();
          return;
        }

        if (count === 0) {
          App.dom.container.innerHTML = '';
          return;
        }

        data.sort(
          /** @type {(a: ReviewIssues, b: ReviewIssues) => number} */
          (a, b) =>
            b.issues.length - a.issues.length ||
            a.drawable.localeCompare(b.drawable),
        );

        let html = `
          <div class="card add-home-screen-card qa-card-info">
            <div class="card-header">
              <span class="card-title">False positives</span>
            </div>
            <div class="card-sub">This section contains a small percentage of false positives. Please verify each issue before updating an icon to avoid unnecessary changes.</div>
          </div>
        `;
        data.forEach((item) => {
          const svgUrl =
            `${CONFIG.data.svgPath}${item.drawable}.svg`;
          const issueList = item.issues
            .map((i) => `<div class="screen-card-description">${i}</div>`)
            .join('');
          html += `
            <div class="library-icon-card qa-card" data-drawable="${item.drawable}" title="${item.issues.join('\n')}">
              <div class="qa-icon-tile">
                <img src="${svgUrl}" alt="${item.drawable}" loading="lazy" onerror="this.closest('.qa-card').remove()" />
              </div>
              <div class="screen-card-header qa-card-name">
                <span>${item.drawable}</span>
              </div>
              <div class="qa-problems">${issueList}</div>
            </div>
          `;
        });

        App.dom.container.innerHTML = html;
        App.dom.container.className = 'qa-container';
      })
      .catch(() => {
        App.state.lowQualityData = [];
        App.dom.headerSubtitle.textContent = '0 icons';
        UI.updateLowQualityBadge();
      });
  },

  updateLowQualityBadge() {
    const toolsLowQualityCount = document.getElementById('toolsLowQualityCount');
    const count = App.state.lowQualityData ? App.state.lowQualityData.length : 0;

    if (toolsLowQualityCount) {
      toolsLowQualityCount.textContent = count > 0 ? count.toString() : '';
    }
  },

  renderIconReview() {
    document.querySelector('.header-icon')?.classList.add('is-hidden');
    document.querySelector('.controls')?.classList.add('is-hidden');
    document.getElementById('iconLibraryResults')?.classList.add('is-hidden');
    document.getElementById('search-wrapper')?.classList.add('is-hidden')
    document.querySelector('.header')?.classList.add('header-compact');
    document.getElementById('mainTabs')?.classList.add('is-hidden');
    App.dom.screenSortBtn.classList.add('is-hidden');
    App.dom.listHeader.style.display = 'none';
    App.dom.sentinel.style.display = 'none';

    App.dom.header.textContent = 'Icon review';
    App.dom.headerSubtitle.textContent = 'Beta • Core checks only';
    App.dom.sbBar.classList.remove('visible');
    App.dom.container.className = '';

    if (!document.getElementById('iconReviewBackBtn')) {
      document.querySelector('.header-left')?.insertAdjacentHTML('afterbegin', `
        <button class="header-link back-btn" id="iconReviewBackBtn" title="Back to requests">
          <svg><use href="#ic-arrow-back"/></svg>
        </button>
      `);
      document.getElementById('iconReviewBackBtn')?.addEventListener('click', () => {
        App.state.iconReviewActive = false;
        this.render();
        Data.syncUrlState();
      });
    }

    document.getElementById('mainCards')?.classList.add('is-hidden');

    const headerRight = document.querySelector('.header-right');
    if (headerRight) {
      headerRight.querySelectorAll('a').forEach(a => a.classList.add('is-hidden'));
      if (!document.getElementById('guidesLink')) {
        headerRight.insertAdjacentHTML('afterbegin', `
          <a id="guidesLink" href="https://github.com/LawnchairLauncher/lawnicons/blob/develop/CONTRIBUTING.md#contributing-icons-tldr" class="header-link" title="Design guidelines" target="_blank" rel="noopener">
            <svg><use href="#ic-guides"/></svg>
          </a>
        `);
      } else {
        document.getElementById('guidesLink')?.classList.remove('is-hidden');
      }
    }    

    App.dom.container.innerHTML = `
      <div id="iconReviewDrop" class="empty-state">
        <svg><use href="#ic-upload"/></svg>
        <h3>Drop SVGs</h3>
      </div>
      <div id="iconReviewResults" class="qa-container"></div>
    `;

    const hasFiles = (App.state._iconReviewFiles?.length > 0) || (document.getElementById('iconReviewResults')?.querySelectorAll('.qa-card').length > 0);

    if (hasFiles) {
      document.getElementById('iconReviewDrop')?.classList.add('is-hidden');
      const clearBtn = document.createElement('button');
      clearBtn.id = 'iconReviewClearBtn';
      clearBtn.className = 'sb-action-btn sb-action-btn-icon contribution-clear-btn';
      clearBtn.title = 'Remove all';
      clearBtn.style.cssText = 'position:fixed; bottom:var(--space-xxl); left:var(--space-xxl); z-index:900;';
      clearBtn.innerHTML = '<svg><use href="#ic-remove"/></svg>';
      clearBtn.addEventListener('click', () => {
        const resultsContainer = document.getElementById('iconReviewResults');
        if (resultsContainer) resultsContainer.innerHTML = '';
        const dropZone = document.getElementById('iconReviewDrop');
        if (dropZone) dropZone.classList.remove('is-hidden');
        clearBtn.remove();
      });
      App.dom.container.appendChild(clearBtn);
    }

    const dropZone = document.getElementById('iconReviewDrop');

    let overlay = document.getElementById('iconReviewOverlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'iconReviewOverlay';
      overlay.className = 'icon-review-overlay';
      overlay.innerHTML = `<svg><use href="#ic-upload"/></svg><span>Drop SVGs</span>`;
      document.body.appendChild(overlay);
    }

    const fileInput = document.getElementById('iconReviewInput');
    const resultsContainer = document.getElementById('iconReviewResults');

    fileInput?.addEventListener('change', () => {
      if (fileInput.files) this.handleIconReviewFiles(fileInput.files);
    });

    document.addEventListener('dragover', (e) => {
      if (!App.state.iconReviewActive) return;
      e.preventDefault();
      overlay.style.display = 'flex';
      const dropZone = document.getElementById('iconReviewDrop');
      if (dropZone) dropZone.classList.add('is-hidden');
    });

    document.addEventListener('dragleave', (e) => {
      if (!App.state.iconReviewActive) return;
      if (e.clientX <= 0 || e.clientY <= 0 || e.clientX >= window.innerWidth || e.clientY >= window.innerHeight) {
        overlay.style.display = 'none';
        const dropZone = document.getElementById('iconReviewDrop');
        const hasCards = document.getElementById('iconReviewResults')?.querySelectorAll('.qa-card').length > 0;
        if (dropZone && !hasCards) dropZone.classList.remove('is-hidden');
      }
    });

    overlay.addEventListener('drop', (e) => {
      e.preventDefault();
      overlay.style.display = 'none';
      if (e.dataTransfer?.files) {
        this.handleIconReviewFiles(e.dataTransfer.files);
        const dropZoneAfter = document.getElementById('iconReviewDrop');
        if (dropZoneAfter) dropZoneAfter.classList.add('is-hidden');
      }
    });

    document.getElementById('iconReviewClearBtn')?.addEventListener('click', () => {
      if (resultsContainer) resultsContainer.innerHTML = '';
      const dropZone = document.getElementById('iconReviewDrop');
      if (dropZone) dropZone.classList.remove('is-hidden');
      document.getElementById('iconReviewClearBtn')?.remove();
    });    
  },

  handleIconReviewFiles(files) {
    const resultsContainer = document.getElementById('iconReviewResults');
    if (!resultsContainer) return;

    Array.from(files).forEach(file => {
      if (!file.name.endsWith('.svg')) return;
      
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result;
        if (typeof content !== 'string') return;
        
        const drawable = file.name.replace('.svg', '');
        const existingCard = resultsContainer.querySelector(`.qa-card[data-drawable="${drawable}"]`);
        if (existingCard) existingCard.remove();
        const issues = this.reviewSingleSvg(content);
        
        const card = document.createElement('div');
        card.className = 'library-icon-card qa-card';
        card.dataset.drawable = drawable;
        card.title = drawable;
        
        if (issues.length > 0) {
          const issueList = issues.map(i => `<div class="item-sub">${i}</div>`).join('');
          card.innerHTML = `
            <img src="data:image/svg+xml;base64,${btoa(content)}" alt="${drawable}" loading="lazy" />
            <div class="qa-filename">${drawable}</div>
            <div class="qa-issues">${issueList}</div>
          `;
        } else {
          card.innerHTML = `
            <img src="data:image/svg+xml;base64,${btoa(content)}" alt="${drawable}" loading="lazy" />
            <div class="qa-filename">${drawable}</div>
            <div class="qa-issues"><div class="item-sub" style="color:var(--on-pine-container)">Pass</div></div>
          `;
        }
        
        resultsContainer.appendChild(card);
        const dropZone = document.getElementById('iconReviewDrop');
        if (dropZone) dropZone.classList.add('is-hidden');

        let clearBtn = document.getElementById('iconReviewClearBtn');
        if (!clearBtn) {
          clearBtn = document.createElement('button');
          clearBtn.id = 'iconReviewClearBtn';
          clearBtn.className = 'sb-action-btn sb-action-btn-icon contribution-clear-btn';
          clearBtn.title = 'Remove all';
          clearBtn.style.cssText = 'position:fixed; bottom:var(--space-xxl); left:var(--space-xxl); z-index:900;';
          clearBtn.innerHTML = '<svg><use href="#ic-remove"/></svg>';
          clearBtn.addEventListener('click', () => {
            const rc = document.getElementById('iconReviewResults');
            if (rc) rc.innerHTML = '';
            const dz = document.getElementById('iconReviewDrop');
            if (dz) dz.classList.remove('is-hidden');
            clearBtn.remove();
          });
          App.dom.container.appendChild(clearBtn);
        }        
      };
      reader.readAsText(file);
    });
  },

  reviewSingleSvg(content) {
    return lintSVG(content);
  },

  async renderContributionMode() {

    // Clean up dead entries from contribution plan
    const beforeCount = App.state.contribution.length;
    App.state.contribution = App.state.contribution.filter((app) =>
        App.data.some((d) => d.componentName === app.componentName)
    );
    if (App.state.contribution.length < beforeCount) {
        UI.saveContribution();
        console.log(`Cleaned ${beforeCount - App.state.contribution.length} dead contributions`);
    }

    document.querySelector('.header-icon')?.classList.add('is-hidden');
    document.querySelector('.controls')?.classList.add('is-hidden');
    document.getElementById('iconLibraryResults')?.classList.add('is-hidden');
    document.getElementById('search-wrapper')?.classList.add('is-hidden');
    document.querySelector('.header')?.classList.add('header-compact');
    document.getElementById('mainTabs')?.classList.add('is-hidden');
    document.getElementById('lowQualityBtn')?.parentElement?.classList.add('is-hidden');
    App.dom.screenSortBtn.classList.add('is-hidden');
    const contributionCountBadge = document.getElementById(
      'contributionCountBadge',
    );
    if (contributionCountBadge) contributionCountBadge.style.display = 'none';
    App.dom.listHeader.style.display = 'none';
    App.dom.sentinel.style.display = 'none';

    App.dom.header.textContent = 'Contribution plan';

    if (!document.getElementById('contributionBackBtn')) {
      document.querySelector('.header-left')?.insertAdjacentHTML(
        'afterbegin',
        `
              <button class="header-link back-btn" id="contributionBackBtn" title="Back to requests">
                  <svg><use href="#ic-arrow-back"/></svg>
              </button>
          `,
      );
      const newContributionBackBtn = document.getElementById(
        'contributionBackBtn',
      );
      if (newContributionBackBtn) {
        newContributionBackBtn.onclick = () => {
          App.state.contributionActive = false;
          this.saveContribution();
          this.render();
          Data.syncUrlState();
        };
      }
    }

    App.dom.container.className = 'contribution-container';
    App.dom.sbBar.classList.remove('visible');

    const headerRight = document.querySelector('.header-right');
    headerRight?.querySelectorAll('a').forEach((a) =>
      a.classList.add('is-hidden')
    );

    if (!document.getElementById('appfilterLink')) {
      headerRight?.insertAdjacentHTML(
        'afterbegin',
        `
          <a id="appfilterLink" href="https://raw.githubusercontent.com/LawnchairLauncher/lawnicons/refs/heads/develop/app/assets/appfilter.xml" class="header-link" title="Current appfilter.xml">
            <svg><use href="#ic-code-xml"/></svg>
          </a>
        `,
      );
    } else {
      document.getElementById('appfilterLink')?.classList.remove('is-hidden');
    }

    const headerHtml = `
          <div class="contribution-header">
              <div class="col mode">Mode</div>
              <div class="col icon">Icon</div>
              <div class="col name">Name</div>
              <div class="col svg-name">SVG name</div>
              <div class="col library-icon"></div>
              <div class="col actions"></div>  
          </div>
      `;

    document.getElementById('mainCards')?.classList.add('is-hidden');

    const cardsRow = document.querySelector('.cards-row');
    cardsRow?.classList.remove('is-hidden');

    if (!document.getElementById('contributionCards')) {
      cardsRow?.insertAdjacentHTML(
        'beforeend',
        `
          <div id="contributionCards" style="display:contents;">
            <div class="card" id="contributionDomainsCard">
              <canvas id="domainsPie"></canvas>
              <div class="tooltip" id="domainsTooltip"></div>
            </div>
            <div class="issues-list" id="contributionIssuesList"></div>
          </div>
        `,
      );
    } else {
      document.getElementById('contributionCards')?.classList.remove(
        'is-hidden',
      );
    }

    // Draw domains pie chart
    /** @type {Record<string, number> } */
    const domainCounts = {};
    App.state.contribution.forEach((app) => {
      const pkg = app.componentName.split('/')[0];
      const domain = pkg.split('.')[0];
      domainCounts[domain] = (domainCounts[domain] || 0) + 1;
    });

    const canvas =
      /** @type {HTMLCanvasElement} */ (document.getElementById('domainsPie'));
    const tooltip = document.getElementById('domainsTooltip');
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const entries = Object.entries(domainCounts).sort((a, b) => b[1] - a[1]);
      const total = entries.reduce((s, e) => s + e[1], 0);

      const dpr = devicePixelRatio || 1;
      const size = 88;
      canvas.width = size * dpr;
      canvas.height = size * dpr;
      canvas.style.width = size + 'px';
      canvas.style.height = size + 'px';
      ctx.scale(dpr, dpr);

      let angle = -Math.PI / 2;
      const style = getComputedStyle(document.documentElement);
      /** @type {(string | CanvasGradient | CanvasPattern)[]} */
      const colors = [];
      for (let i = 1; i <= 10; i++) {
        colors.push(style.getPropertyValue(`--chart-${i}`).trim());
      }

      entries.forEach((entry, i) => {
        const slice = (entry[1] / total) * Math.PI * 2;
        const midAngle = angle + slice / 2;
        const pct = entry[1] / total;

        ctx.beginPath();
        ctx.moveTo(size / 2, size / 2);
        ctx.arc(size / 2, size / 2, size / 2 - 2, angle, angle + slice);
        ctx.closePath();
        ctx.fillStyle = colors[i % colors.length];
        ctx.fill();

        const label = entry[0].length <= 4
          ? entry[0]
          : entry[0][0] + '...' + entry[0][entry[0].length - 1];

        if (pct >= 0.2) {
          const labelR = size / 2 * 0.6;
          const lx = size / 2 + Math.cos(midAngle) * labelR;
          const ly = size / 2 + Math.sin(midAngle) * labelR;
          ctx.fillStyle = getComputedStyle(document.documentElement)
            .getPropertyValue('--surface').trim();
          ctx.font = '600 10px ' +
            getComputedStyle(document.documentElement).getPropertyValue(
              '--font-main',
            ).trim();
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(label, lx, ly);
        }

        angle += slice;
      });

      canvas.onmousemove = (e) => {
        if (!tooltip) return;

        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left - size / 2;
        const y = e.clientY - rect.top - size / 2;
        const dist = Math.sqrt(x * x + y * y);
        const r = size / 2 - 2;

        if (dist > r) {
          Components.Tooltip.hide(tooltip);
          return;
        }

        let mouseAngle = Math.atan2(y, x);
        if (mouseAngle < -Math.PI / 2) mouseAngle += Math.PI * 2;

        let a = -Math.PI / 2;
        for (let i = 0; i < entries.length; i++) {
          const slice = (entries[i][1] / total) * Math.PI * 2;
          if (mouseAngle >= a && mouseAngle < a + slice) {
            const pct = ((entries[i][1] / total) * 100).toFixed(1);
            const html = `<div class="tooltip-label">${
              entries[i][0]
            }</div><div class="tooltip-value">${entries[i][1]} icon${
              entries[i][1] !== 1 ? 's' : ''
            } (${pct}%)</div>`;
            const card = document.getElementById('contributionDomainsCard');
            const cardRect = card?.getBoundingClientRect();
            if (!cardRect) return;
            const left = e.clientX - cardRect.left + 12;
            const top = e.clientY - cardRect.top;
            Components.Tooltip.show(tooltip, html, left, top, card);
            break;
          }
          a += slice;
        }
      };

      canvas.onmouseleave = () => {
        if (tooltip) Components.Tooltip.hide(tooltip);
      };
    }

    const issues = [
      { id: 'nameinuse', label: 'SVG name in use' },
      { id: 'nameconflict', label: 'Duplicate in plan' },
      { id: 'emptyfields', label: 'Empty fields' },
      { id: 'invalidsvg', label: 'Bad chars in SVG' },
      { id: 'startdigit', label: 'No _ before digit' },
    ];

    /** @type {{ [key: string]: number }} */
    const issueCounts = {};
    issues.forEach((issue) => issueCounts[issue.id] = 0);

    App.state.contribution.forEach((app) => {
      const ov = App.state.contributionOverrides[app.componentName] || {};
      const name = ov.label !== undefined ? ov.label : app.label;
      const rawSvg = Utils.sanitizeDrawableName(name);
      const defaultSvg = (rawSvg === 'icon' || rawSvg === 'unknown')
        ? ''
        : rawSvg;
      const drawable = ov.drawable !== undefined ? ov.drawable : defaultSvg;

      if (
        drawable &&
        App.state.existingIcons.some((icon) => icon.drawable === drawable)
      ) {
        issueCounts.nameinuse++;
      }

      if (
        drawable && App.state.contribution.filter((a) => {
            const aOv = App.state.contributionOverrides[a.componentName] || {};
            const aName = aOv.label !== undefined ? aOv.label : a.label;
            const aDrawable = aOv.drawable !== undefined
              ? aOv.drawable
              : Utils.sanitizeDrawableName(aName);
            return aDrawable === drawable;
          }).length > 1
      ) {
        issueCounts.nameconflict++;
      }

      if (!name.trim()) issueCounts.emptyfields++;
      if (!drawable.trim()) issueCounts.emptyfields++;
      if (drawable && /[^a-z0-9_]/.test(drawable)) issueCounts.invalidsvg++;
      if (drawable && /^[0-9]/.test(drawable)) issueCounts.startdigit++;
      if (name.includes('&') && !name.includes('&amp;')) {
        issueCounts.unescaped++;
      }
    });

    const issueEntries = issues
      .map((issue) => ({ ...issue, count: issueCounts[issue.id] }))
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));

    const issuesList = document.getElementById('contributionIssuesList');
    if (issuesList) {
      issuesList.innerHTML = issueEntries.map((issue) => `
          <div class="issue-item" data-action="issue-jump" data-issue="${issue.id}" ${
        issue.count > 0
          ? `title="Show ${issue.count} issue${issue.count !== 1 ? 's' : ''}"`
          : ''
      }>
            <div class="issue-label">${issue.label}</div>
            <div class="issue-count">${issue.count}</div>
          </div>
        `).join('');
    }

    const sorted = [...App.state.contribution].sort((a, b) =>
      a.label.localeCompare(b.label)
    );
    const rowsHtml = sorted.map((app) => {
      const iconUrl =
        `${CONFIG.data.assetsPath}${app.drawable}${CONFIG.data.iconExtension}`;
      return Templates.contributionRow(app, iconUrl);
    }).join('');

    const downloadReady = issueCounts.emptyfields === 0 &&
      issueCounts.invalidsvg === 0 && issueCounts.startdigit === 0;

    const hasIcons = App.state.contribution.length > 0;
    if (!hasIcons) {
      document.getElementById('contributionCards')?.classList.add('is-hidden');
      App.dom.headerSubtitle.textContent = '0 icons';
      
      App.dom.container.innerHTML = `
        <div id="contributionDrop" class="empty-state">
          <svg><use href="#ic-upload"/></svg>
          <h3>Drop appfilter.xml</h3>
          <p>or add at least 1 request from the icon request dashboard</p>
        </div>
      `;
      
      this.initContributionDrop();
      return;
    }

    const newCount =
      App.state.contribution.filter((a) =>
        (App.state.contributionOverrides[a.componentName]?.mode || 'new') ===
          'new'
      ).length;
    const linkCount = App.state.contribution.length - newCount;
    const parts = [];
    if (newCount > 0) {
      parts.push(`${newCount} new icon${newCount !== 1 ? 's' : ''}`);
    }
    if (linkCount > 0) {
      parts.push(`${linkCount} link${linkCount !== 1 ? 's' : ''}`);
    }
    App.dom.headerSubtitle.textContent = parts.join(' \u2022 ') || '0 icons';

    const clearHtml = hasIcons
      ? `
        <button class="sb-action-btn sb-action-btn-icon contribution-clear-btn" id="contributionClearBtn" title="Remove all" style="position:fixed; bottom:var(--space-xxl); left:var(--space-xxl); z-index:900;">
          <svg><use href="#ic-remove"/></svg>
        </button>
      `
      : '';

      const downloadHtml = `
          <div class="contribution-download-wrapper">
            <button class="sb-action-btn" id="contributionDownloadBtn">
              <svg><use href="#ic-download"/></svg>
              <span>Download</span>
            </button>
          </div>
        `;

    App.dom.container.innerHTML = clearHtml + downloadHtml + headerHtml +
      rowsHtml;

    const clearBtn = document.getElementById('contributionClearBtn');
    if (clearBtn) {
      clearBtn.onclick = () => {
        App.state.contribution.forEach((a) => {
          const tags = App.state.appTags.get(a.componentName);
          if (tags) tags.delete('plan');
        });
        App.state.contribution = [];
        App.state.activeFilters.delete('plan');
        App.state.contributionOverrides = {};
        App.state.contributionActive = false;
        UI.saveContribution();
        UI.render();
      };
    }

    if (downloadReady) {
      const downloadBtn = document.getElementById('contributionDownloadBtn');
      if (downloadBtn) {
        downloadBtn.onclick = () => {
          Actions.downloadContributionBundle();
        };
      }
    }
  },

  initContributionDrop() {
    const dropZone = document.getElementById('contributionDrop');
    if (!dropZone) return;

    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = '.xml';
    fileInput.style.display = 'none';
    document.body.appendChild(fileInput);

    dropZone.addEventListener('click', () => fileInput.click());

    fileInput.addEventListener('change', () => {
      if (fileInput.files) this.importAppfilterXml(fileInput.files[0]);
    });

    // Global drop zone
    let overlay = document.getElementById('contributionOverlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'contributionOverlay';
      overlay.className = 'icon-review-overlay';
      overlay.innerHTML = `<svg><use href="#ic-upload"/></svg><span>Drop appfilter.xml</span>`;
      document.body.appendChild(overlay);
    }

    document.addEventListener('dragover', (e) => {
      if (App.state.contributionActive && App.state.contribution.length === 0) {
        e.preventDefault();
        overlay.style.display = 'flex';
      }
    });

    document.addEventListener('dragleave', (e) => {
      if (e.clientX <= 0 || e.clientY <= 0 || e.clientX >= window.innerWidth || e.clientY >= window.innerHeight) {
        overlay.style.display = 'none';
      }
    });

    document.addEventListener('drop', (e) => {
      if (App.state.contributionActive && App.state.contribution.length === 0) {
        e.preventDefault();
        overlay.style.display = 'none';
        const file = e.dataTransfer?.files?.[0];
        if (file) UI.importAppfilterXml(file);
      }
    });
  },

  importAppfilterXml(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      const xmlText = e.target?.result;
      if (typeof xmlText !== 'string') return;

      // Accept both full XML (with root) and fragment (items only)
      const trimmed = xmlText.trim().replace(/^<\?xml[^>]*\?>\s*/, '');
      const hasRoot = /^<appfilter[\s>]/.test(trimmed) || /^<resources[\s>]/.test(trimmed);
      const wrapped = hasRoot ? trimmed : `<appfilter>${trimmed}</appfilter>`;

      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(wrapped, 'text/xml');
      const items = xmlDoc.querySelectorAll('item');

      let added = 0;
      items.forEach((item) => {
        const component = item.getAttribute('component') || '';
        const drawable = item.getAttribute('drawable') || '';
        const name = item.getAttribute('name') || '';

        const match = component.match(/ComponentInfo\{([^}]+)\}/);
        const componentName = match ? match[1] : component;

        const app = App.state.idMap.get(componentName);
        if (app && !App.state.contribution.some((a) => a.componentName === componentName)) {
          App.state.contribution.push(app);
          const tags = App.state.appTags.get(componentName) || new Set();
          tags.add('plan');
          App.state.appTags.set(componentName, tags);

          if (drawable || name) {
            App.state.contributionOverrides[componentName] = {
              drawable: drawable || undefined,
              label: name || undefined,
              mode: 'link',
            };
          }
          added++;
        }
      });

      this.saveContribution();
      Components.Toast.show(
        `${added} icon${added !== 1 ? 's' : ''} added to contribution plan.`,
      );
      this.render();
    };
    reader.readAsText(file);
  },
  
  updateIssues() {
    const list = document.getElementById('contributionIssuesList');
    if (!list) return null;

    const issues = [
      { id: 'nameinuse', label: 'SVG name in use' },
      { id: 'nameconflict', label: 'Duplicate in plan' },
      { id: 'emptyfields', label: 'Empty fields' },
      { id: 'invalidsvg', label: 'Bad chars in SVG' },
      { id: 'startdigit', label: 'No _ before digit' },
    ];

    /** @type {{ [key: string]: number }} */
    const issueCounts = {};
    issues.forEach((issue) => issueCounts[issue.id] = 0);

    App.state.contribution.forEach((app) => {
      const ov = App.state.contributionOverrides[app.componentName] || {};
      const name = ov.label !== undefined ? ov.label : app.label;
      const rawSvg = Utils.sanitizeDrawableName(name);
      const defaultSvg = (rawSvg === 'icon' || rawSvg === 'unknown')
        ? ''
        : rawSvg;
      const drawable = ov.drawable !== undefined ? ov.drawable : defaultSvg;

      if (
        drawable &&
        App.state.existingIcons.some((icon) => icon.drawable === drawable)
      ) {
        issueCounts.nameinuse++;
      }

      const sameDrawable = App.state.contribution.filter((a) => {
        const aOv = App.state.contributionOverrides[a.componentName] || {};
        const aName = aOv.label !== undefined ? aOv.label : a.label;
        const aDrawable = aOv.drawable !== undefined
          ? aOv.drawable
          : Utils.sanitizeDrawableName(aName);
        return aDrawable === drawable;
      }).length;
      if (drawable && sameDrawable > 1) {
        issueCounts.nameconflict++;
      }

      if (!name.trim()) issueCounts.emptyfields++;
      if (!drawable.trim()) issueCounts.emptyfields++;
      if (drawable && /[^a-z0-9_]/.test(drawable)) issueCounts.invalidsvg++;
      if (drawable && /^[0-9]/.test(drawable)) issueCounts.startdigit++;
    });

    const issueEntries = issues
      .map((issue) => ({ ...issue, count: issueCounts[issue.id] }))
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));

    list.innerHTML = issueEntries.map((issue) => `
      <div class="issue-item" data-action="issue-jump" data-issue="${issue.id}" ${
      issue.count > 0
        ? `title="Show ${issue.count} issue${issue.count !== 1 ? 's' : ''}"`
        : ''
    }>
        <div class="issue-label">${issue.label}</div>
        <div class="issue-count">${issue.count}</div>
      </div>
    `).join('');

    const downloadReady = issueCounts.emptyfields === 0 &&
      issueCounts.invalidsvg === 0 && issueCounts.startdigit === 0;
    const btn = document.getElementById('contributionDownloadBtn');
    if (btn) {
      btn.style.display = (App.state.contribution.length > 0 && downloadReady)
        ? ''
        : 'none';
    }

    const newCount =
      App.state.contribution.filter((a) =>
        (App.state.contributionOverrides[a.componentName]?.mode || 'new') ===
          'new'
      ).length;
    const linkCount = App.state.contribution.length - newCount;
    const parts = [];
    if (newCount > 0) {
      parts.push(`${newCount} new icon${newCount !== 1 ? 's' : ''}`);
    }
    if (linkCount > 0) {
      parts.push(`${linkCount} link${linkCount !== 1 ? 's' : ''}`);
    }
    App.dom.headerSubtitle.textContent = parts.join(' \u2022 ') || '0 icons';

    return issueCounts;
  },

  /**
   * @param {string} issueId
   */
  jumpToIssue(issueId) {
    const rows =
      /** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll(
        '.contribution-row',
      ));
    if (!rows.length) return;

    document.querySelectorAll('.issue-highlight').forEach((el) =>
      el.classList.remove('issue-highlight')
    );

    for (const row of rows) {
      const appId = row.dataset.id ?? '';
      const app = App.state.contribution.find((a) => a.componentName === appId);
      if (!app) continue;

      const ov = App.state.contributionOverrides[appId] || {};
      const name = ov.label !== undefined ? ov.label : app.label;
      const rawSvg = Utils.sanitizeDrawableName(name);
      const defaultSvg = (rawSvg === 'icon' || rawSvg === 'unknown')
        ? ''
        : rawSvg;
      const drawable = ov.drawable !== undefined ? ov.drawable : defaultSvg;

      let match = false;
      let highlightName = false;
      let highlightSvg = false;

      switch (issueId) {
        case 'nameinuse':
          match = !!drawable &&
            App.state.existingIcons.some((icon) => icon.drawable === drawable);
          highlightSvg = match;
          break;
        case 'nameconflict':
          match = !!drawable && App.state.contribution.filter((a) => {
                const aOv = App.state.contributionOverrides[a.componentName] ||
                  {};
                const aName = aOv.label !== undefined ? aOv.label : a.label;
                const aDrawable = aOv.drawable !== undefined
                  ? aOv.drawable
                  : Utils.sanitizeDrawableName(aName);
                return aDrawable === drawable;
              }).length > 1;
          highlightSvg = match;
          break;
        case 'emptyfields':
          match = !name.trim() || !drawable.trim();
          highlightName = !name.trim();
          highlightSvg = !drawable.trim();
          break;
        case 'invalidsvg':
          match = !!drawable && /[^a-z0-9_]/.test(drawable);
          highlightSvg = match;
          break;
        case 'startdigit':
          match = !!drawable && /^[0-9]/.test(drawable);
          highlightSvg = match;
          break;
      }

      if (match) {
        if (highlightName) {
          const nameInput = row.querySelector('.contribution-name-input');
          if (nameInput) nameInput.classList.add('issue-highlight');
        }
        if (highlightSvg) {
          const svgInput = row.querySelector('.contribution-svg-input');
          if (svgInput) svgInput.classList.add('issue-highlight');
        }
      }
    }

    if (rows.length > 0 && document.querySelector('.issue-highlight')) {
      document.querySelector('.issue-highlight')?.closest('.contribution-row')
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  },

  /**
   * @param {HTMLInputElement} input
   */
  updateContributionField(input) {
    const id = input.dataset.id ?? '';
    const field = input.dataset.field ?? '';

    if (!App.state.contributionOverrides[id]) {
      App.state.contributionOverrides[id] = {};
    }
    App.state.contributionOverrides[id][field] = input.value;

    const row = input.closest('.contribution-row');
    if (!row) return;
    const nameInput =
      /** @type {HTMLInputElement | null} */ (row?.querySelector(
        '.contribution-name-input',
      ));
    const svgInput = /** @type {HTMLInputElement | null} */ (row?.querySelector(
      '.contribution-svg-input',
    ));
    const svgHint =
      /** @type {HTMLElement | null} */ (svgInput?.nextElementSibling);
    const libraryIconCol =
      /** @type {HTMLDivElement | null} */ (row?.querySelector(
        '.col.library-icon',
      ));

    const name = nameInput?.value ?? '';
    let drawable = svgInput?.value;
    const defaultSvg = Utils.sanitizeDrawableName(name);

    if (field === 'label') {
      const sanitized = Utils.sanitizeDrawableName(input.value);
      if (sanitized === 'icon' || sanitized === 'unknown') {
        drawable = '';
        if (svgInput) svgInput.value = '';
        App.state.contributionOverrides[id].drawable = '';
      } else {
        drawable = sanitized;
        if (svgInput) svgInput.value = drawable;
        App.state.contributionOverrides[id].drawable = drawable;
      }
    }

    const existingIcon = App.state.existingIcons.find((icon) =>
      icon.drawable === drawable
    );
    const existsInLibrary = !!existingIcon;
    const isCustom = drawable !== defaultSvg;
    const libraryTitle = existingIcon
      ? `${existingIcon.name}\n${drawable}.svg`
      : 'Found in Lawnicons.';

    if (svgHint && svgHint.classList.contains('item-sub')) {
      svgHint.textContent = existsInLibrary
        ? 'Name in use.'
        : (isCustom ? 'Custom.' : 'Generated from name.');
    }

    if (libraryIconCol) {
      if (existsInLibrary) {
        libraryIconCol.innerHTML =
          `<span class="library-icon-card" title="${libraryTitle}">
                  <img src="${CONFIG.data.svgPath}${drawable}.svg" 
                      alt="${drawable}" 
                      loading="lazy"
                      onerror="this.parentElement.remove()" />
              </span>`;
      } else {
        libraryIconCol.innerHTML = '';
      }
    }

    this.saveContribution();
    const issueCounts = this.updateIssues();
    if (issueCounts) {
      const downloadReady = issueCounts.emptyfields === 0 &&
        issueCounts.invalidsvg === 0 && issueCounts.startdigit === 0;
      const btn = document.getElementById('contributionDownloadBtn');
      if (btn) {
        btn.style.display = (App.state.contribution.length > 0 && downloadReady)
          ? ''
          : 'none';
      }
    }
  },

  saveContribution() {
    localStorage.setItem(
      'lawnicons_contribution',
      JSON.stringify(App.state.contribution),
    );
    localStorage.setItem(
      'lawnicons_contribution_active',
      App.state.contributionActive.toString(),
    );
    localStorage.setItem(
      'lawnicons_contribution_overrides',
      JSON.stringify(App.state.contributionOverrides),
    );
    if (!App.state.contributionActive) {
      this.updateContributionBadge();
    }
  },

  updateContributionBadge() {
    const count = App.state.contribution.length;

    const toolsCount = document.getElementById('toolsContributionCount');
    if (toolsCount) toolsCount.textContent = count > 0 ? count.toString() : '';
  },

  renderDomainStats() {
    const data = App.state.domainStats;
    const card = document.getElementById('domainStatsCard');
    if (!card) return;

    if (!data || Object.keys(data).length === 0) {
      card.style.display = 'none';
      return;
    }
    card.style.display = '';

    const container = document.getElementById('domainStats');
    if (!container) return;

    const isCountry = (/** @type {string} */ domain) =>
      ISO_COUNTRIES.has(domain);
    const mode = App.state.domainStatsMode;
    const population = (data._population) || {};

    if (!App.state._domainAvgInstalls) {
      App.state._domainAvgInstalls = {};
      /** @type {Record<string, number>} */
      const domainCountsI = {};
      /** @type {Record<string, number>} */
      const domainSumsI = {};
      App.data.forEach((app) => {
        const pkg = app.componentName.split('/')[0];
        const domain = pkg.split('.')[0];
        if (isCountry(domain)) {
          const instStr = app.installs
            ? app.installs.replace(/[,+]/g, '')
            : '0';
          const inst = parseInt(instStr, 10) || 0;
          const pop = population[domain] || 1;
          if (inst / 1_000_000 > pop) return;
          domainSumsI[domain] = (domainSumsI[domain] || 0) + inst;
          domainCountsI[domain] = (domainCountsI[domain] || 0) + 1;
        }
      });

      for (const [domain, stats] of Object.entries(data)) {
        if (isCountry(domain) && stats.global_installs > 0 && stats.global > 0) {
          const avgGlobalInst = stats.global_installs / stats.global;
          const pop = population[domain] || 1;
          if (avgGlobalInst / 1_000_000 > pop) continue;
          domainSumsI[domain] = (domainSumsI[domain] || 0) + stats.global_installs;
          domainCountsI[domain] = (domainCountsI[domain] || 0) + stats.global;
        }
      }

      for (const d of Object.keys(domainSumsI)) {
        App.state._domainAvgInstalls[d] = Math.round(
          domainSumsI[d] / domainCountsI[d],
        );
      }
    }

    /** @type {DomainEntry[]} */
    let entries = Object.entries(data)
      .filter(([domain]) => isCountry(domain))
      .map(([domain, stats]) => [
        domain,
        stats.done,
        stats.requests,
        stats.total,
        stats.global || 0,
        0,
      ]);

    entries = entries.filter(([, , requests, total]) => (total - requests) >= 1 && total >= 10);

    /** @type {Record<string, number>} */
    const avgInstalls = App.state._domainAvgInstalls ?? {};

    /**
     * @param {DomainEntry} e
     * @returns {number}
     */
    const getMetric = (e) => {
      const [domain, , requests, total] = e;
      if (mode === 'local') {
        const inst = avgInstalls[domain] || 0;
        const pop = population[domain] || 1;
        return (inst / 1_000_000 / pop) * 100;
      }
      if (mode === 'coverage') {
        return total > 0 ? (requests / total) * 100 : 0;
      }
      return total;
    };

    entries = entries
      .map((e) => /** @type {DomainEntry} */ ([
        e[0], e[1], e[2], e[3], e[4], getMetric(e),
      ]))
      .sort((a, b) => b[5] - a[5]);

    const max = mode === 'requests'
      ? Math.max(...entries.map((e) => e[5]), 1)
      : 100;

    const title = document.querySelector('#domainStatsCard .card-title');
    if (title) {
      if (mode === 'local') title.textContent = 'Local impact';
      else if (mode === 'coverage') title.textContent = 'Lowest coverage';
      else title.textContent = 'Country distribution';
    }

    const sub = /** @type {HTMLElement} */ (document.querySelector(
      '#domainStatsCard .card-sub',
    ));
    if (sub) sub.style.display = 'none';

    container.innerHTML = Templates.domainStatsCard(entries, max, mode);

    /** @type {HTMLElement | null} */
    const tooltip = container.querySelector('.tooltip');
    if (!tooltip) return;

    container.addEventListener('mousemove', (el) => {
      const e = /** @type {MouseEvent} */ (el);
      const col =
        /** @type {HTMLElement} */ (/** @type {HTMLElement} */ (e.target)
          .closest('.domain-col'));
      if (!col) {
        Components.Tooltip.hide(tooltip);
        return;
      }
      const domain = col.dataset.domain;
      const done = parseInt(col.dataset.done ?? '');
      const requests = parseInt(col.dataset.requests ?? '');
      const total = parseInt(col.dataset.total ?? '');
      const globalVal = parseInt(col.dataset.global ?? '0');
      const avgInst = avgInstalls[domain ?? ''] || 0;
      const pop = population[domain ?? ''] || 0;
      const html = Templates.domainStatsTooltip(
        domain ?? '',
        done,
        requests,
        total,
        mode,
        avgInst,
        pop,
        globalVal
      );

      const rect = col.getBoundingClientRect();
      const containerRect = container.getBoundingClientRect();
      const left = rect.left - containerRect.left + rect.width;

      Components.Tooltip.show(tooltip, html, left, 0, container);
    });

    container.addEventListener('mouseleave', () => {
      Components.Tooltip.hide(tooltip);
    });
  },

  renderPriorityChart() {
    const canvas =
      /** @type {HTMLCanvasElement | null} */ (
        document.getElementById('priorityPie')
      );
    const tooltip = document.getElementById('priorityTooltip');
    if (!canvas || !tooltip) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    /** @type {Set<string>} */
    const packages = new Set();
    App.state.existingIcons.forEach((icon) => {
      const pkg = icon.component.split('/')[0];
      if (pkg) packages.add(pkg);
    });

    /** @type {Record<string, number>} */
    const counts = {
      Done: packages.size,
      Critical: 0,
      High: 0,
      Medium: 0,
      Low: 0,
      '—': 0,
    };
    /** @type {Record<string, string>} */
    const byPriority = {
      critical: 'Critical',
      high: 'High',
      medium: 'Medium',
      low: 'Low',
    };
    App.data.forEach((app) => {
      const key = byPriority[(app.priority || '').trim().toLowerCase()] || '—';
      counts[key]++;
    });

    /** @type {PriorityChartEntry[]} */
    const entries = PRIORITY_SLICES.map((slice) => ({
      ...slice,
      count: counts[slice.key] || 0,
      color: '',
    }));

    canvas.setAttribute('aria-label', PRIORITY_SLICES.map((slice) => {
      const unit = slice.key === 'Done' ? 'packages' : 'requests';
      return `${slice.label}: ${(counts[slice.key] || 0).toLocaleString()} ${unit}`;
    }).join('; '));

    const style = getComputedStyle(document.documentElement);
    entries.forEach((entry) => {
      entry.color = style.getPropertyValue(entry.colorVar).trim();
    });

    const size = 88;
    const dpr = devicePixelRatio || 1;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);

    const total = entries.reduce((sum, entry) => sum + entry.count, 0);
    if (total === 0) {
      canvas.setAttribute('aria-label', 'No priority data');
      return;
    }

    let angle = -Math.PI / 2;
    entries.forEach((entry) => {
      if (entry.count === 0) return;
      const slice = entry.count / total * Math.PI * 2;
      const midAngle = angle + slice / 2;

      ctx.beginPath();
      ctx.moveTo(size / 2, size / 2);
      ctx.arc(size / 2, size / 2, size / 2 - 1, angle, angle + slice);
      ctx.closePath();
      ctx.fillStyle = entry.color;
      ctx.fill();

      if (entry.count / total >= 0.2) {
        const labelR = size / 2 * 0.6;
        ctx.fillStyle = style.getPropertyValue('--surface').trim();
        ctx.font = `600 10px ${style.getPropertyValue('--font-main').trim()}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(
          entry.short,
          size / 2 + Math.cos(midAngle) * labelR,
          size / 2 + Math.sin(midAngle) * labelR,
        );
      }

      angle += slice;
    });

    const tooltipHtml = Templates.priorityTooltip(entries);
    const hideTooltip = () => Components.Tooltip.hide(tooltip);

    // The tooltip is anchored to the pie, not to the cursor, so it doesn't jump
    // between the right and left side while the pointer moves across the chart.
    const showTooltip = () => {
      if (tooltip.classList.contains('visible')) return;

      Components.Tooltip.show(tooltip, tooltipHtml, 0, 0);
      const rect = canvas.getBoundingClientRect();
      const width = tooltip.offsetWidth;
      const height = tooltip.offsetHeight;

      let left = rect.right + 4;
      if (left + width > innerWidth - 10) {
        left = rect.left - width - 4;
      }
      left = Math.max(10, Math.min(left, innerWidth - width - 10));

      // .tooltip is vertically centered on its top coordinate.
      const top = Math.max(
        10 + height / 2,
        Math.min(rect.top + rect.height / 2, innerHeight - 10 - height / 2),
      );
      tooltip.style.left = `${left}px`;
      tooltip.style.top = `${top}px`;
    };

    canvas.onmouseenter = showTooltip;
    canvas.onmouseleave = hideTooltip;
    canvas.onfocus = showTooltip;
    canvas.onblur = hideTooltip;
    canvas.onkeydown = (e) => {
      if (e.key === 'Escape') hideTooltip();
    };

    // Fixed positioning keeps the tooltip out of the scrollable cards row,
    // but its anchor can move when the page is scrolled or resized.
    addEventListener('scroll', hideTooltip, true);
    addEventListener('resize', hideTooltip);
  },

  renderActivityCard() {
    const history = App.state.activityStats;
    const container = document.getElementById('activityChart');
    if (!container) return;

    if (!history || history.length < 2) {
      container.innerHTML = Templates.activityCardEmpty();
      return;
    }

    const rawDays = history.slice(-30);

    // Fill gaps between days with zero entries
    const filledDays = [];
    if (rawDays.length > 0) {
      filledDays.push(rawDays[0]);
      for (let i = 1; i < rawDays.length; i++) {
        const prevDate = /** @type {Date} */ (new Date(
          filledDays[filledDays.length - 1].date + 'T12:00:00',
        ));
        const currDate = new Date(rawDays[i].date + 'T12:00:00');
        while (prevDate.getTime() + 86400000 < currDate.getTime()) {
          prevDate.setTime(prevDate.getTime() + 86400000);
          filledDays.push({
            date: prevDate.toISOString().slice(0, 10),
            total: filledDays[filledDays.length - 1].total,
            added: 0,
            fulfilled: 0,
            expired: 0,
          });
        }
        filledDays.push(rawDays[i]);
      }
    }

    const days = filledDays.length >= 2 ? filledDays : rawDays;

    const totalNew = days.reduce((sum, d) => sum + (d.added || 0), 0);

    const fulfilledValues = days.map(d => d.fulfilled || 0);
    const maxFulfilled = Math.max(...fulfilledValues, 1);

    const resolvedPoints = days.map((d, i) => ({
        x: i / (days.length - 1) * 100,
        y: 100 - fulfilledValues[i] / maxFulfilled * 100,
    }));

    const maxAdded = Math.max(...days.map((d) => d.added || 0), 1);

    if (maxFulfilled === 0 && maxAdded === 0) return;

    const makePath = (/** @type {{x: number, y: number}[]} */ points) => {
      if (points.length < 2) return '';
      let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
      for (let i = 1; i < points.length; i++) {
        const cp1x = ((points[i - 1].x + points[i].x) / 2).toFixed(1);
        const cp1y = points[i - 1].y.toFixed(1);
        const cp2x = ((points[i - 1].x + points[i].x) / 2).toFixed(1);
        const cp2y = points[i].y.toFixed(1);
        d += ` C ${cp1x},${cp1y} ${cp2x},${cp2y} ${points[i].x.toFixed(1)},${
          points[i].y.toFixed(1)
        }`;
      }
      return d;
    };

    const pathResolved = makePath(resolvedPoints);

    const monthNames = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ];
    const firstDate = new Date(days[0].date + 'T12:00:00');
    const lastDate = new Date(days[days.length - 1].date + 'T12:00:00');
    const firstLabel = `${
      monthNames[firstDate.getMonth()]
    } ${firstDate.getDate()}`;
    const lastLabel = `${
      monthNames[lastDate.getMonth()]
    } ${lastDate.getDate()}`;

    const dayLabels = `
        <span class="chart-label">${firstLabel}</span>
        <span class="chart-label" id="activityPace"></span>
        <span class="chart-label">${lastLabel}</span>
    `;

    container.innerHTML = Templates.activityCard(pathResolved, '', dayLabels);

    const dotsSvg = container.querySelector('.activity-dots-svg');
    if (dotsSvg) {
      const chartEl = container.querySelector('.card-chart');
      if (!chartEl) return;

      const w = chartEl.clientWidth;
      const h = chartEl.clientHeight;
      dotsSvg.setAttribute('viewBox', `0 0 ${w} ${h}`);

      const getSize = (/** @type {number} */ added) => {
        if (added >= 1000) return 7;
        if (added >= 251) return 5;
        return 3;
      };

      dotsSvg.innerHTML = days.map((d, i) => {
        const x = (i / (days.length - 1) * w).toFixed(1);
        const added = d.added || 0;
        if (added === 0) return '';
        const r = getSize(added);
        return `<circle cx="${x}" cy="${
          r + 2
        }" r="${r}" class="activity-added-dot" />`;
      }).join('');
    }

    const totalFulfilled = days.reduce((sum, d) => sum + (d.fulfilled || 0), 0);
    const subEl = document.getElementById('activitySub');
    if (subEl) {
      subEl.textContent = `${Utils.compactNumber(totalNew)} new • ${
        Utils.compactNumber(totalFulfilled)
      } done`;
    }

    const paceEl = document.getElementById('activityPace');
    if (paceEl && App.state.iconsPerDay !== null) {
        paceEl.textContent = `${App.state.iconsPerDay} new icons per day`;
        paceEl.title = `${App.state.iconsPerDayCount} icons over the last 30 days (excluding matches and name-in-use).`;
    }

    /** @type {SVGElement | null} */
    const svg = container.querySelector('.activity-svg');
    if (!svg) return;

    const tooltip =
      /** @type {HTMLElement | null} */ (container.querySelector('.tooltip'));
    if (!tooltip) return;

    const vLine = document.createElementNS(
      'http://www.w3.org/2000/svg',
      'line',
    );
    vLine.classList.add('activity-vline');
    vLine.style.display = 'none';
    svg.appendChild(vLine);

    svg.addEventListener('mouseleave', () => {
      vLine.style.display = 'none';
      tooltip.style.display = 'none';
    });

    svg.addEventListener('mousemove', (e) => {
      const svgRect = svg.getBoundingClientRect();
      const x = (e.clientX - svgRect.left) / svgRect.width * 100;
      const idx = Math.round(x / 100 * (days.length - 1));
      const clamped = Math.min(days.length - 1, Math.max(0, idx));
      const snapX = clamped / (days.length - 1) * 100;

      vLine.setAttribute('x1', snapX.toString());
      vLine.setAttribute('x2', snapX.toString());
      vLine.setAttribute('y1', '0');
      vLine.setAttribute('y2', '100');
      vLine.style.display = '';

      const added = days[clamped].added || 0;
      const fulfilled = days[clamped].fulfilled || 0;

      if (added === 0 && fulfilled === 0) {
          Components.Tooltip.hide(tooltip);
          return;
      }

      const dateParts = days[clamped].date.toString().split('-');
      const formattedDate = `${monthNames[parseInt(dateParts[1]) - 1]} ${
        parseInt(dateParts[2])
      }`;
      const html = Templates.activityTooltip(formattedDate, added, fulfilled);

      const left = snapX / 100 * svgRect.width + 12;

      Components.Tooltip.show(tooltip, html, left, 0, container);
    });
  },

  initRegexAutocomplete() {
    const input = App.dom.inputSearch;
    const wrapper = document.getElementById('search-wrapper');
    if (!wrapper) return;

    input.addEventListener('input', () => {
      this.hideRegexAutocomplete();
      if (!App.state.regexMode) return;

      const val = input.value;
      if (!val || val.includes('.')) return;

      const domains = Object.keys(App.state.domainStats);
      if (!domains.length) return;

      const matches = domains
        .filter((d) => d.toLowerCase().startsWith(val.toLowerCase()))
        .slice(0, 5);
      if (!matches.length) return;

      const listEl = document.createElement('div');
      listEl.className = 'autocomplete-list';
      listEl.setAttribute('role', 'listbox');
      listEl.innerHTML = Templates.regexAutocompleteList(matches);
      listEl.style.top = `${input.offsetTop + input.offsetHeight + 4}px`;
      listEl.style.left = `${input.offsetLeft}px`;
      listEl.style.width = `${input.offsetWidth}px`;

      wrapper.appendChild(listEl);
      this.regexListEl = listEl;
    });
  },

  hideRegexAutocomplete() {
    if (!this.regexListEl) return;
    this.regexListEl.remove();
    this.regexListEl = null;
  },

  /**
   * @param {any} e
   * @param {AppEntry} app
   */
  showRowMenu(e, app) {
    App.dom.rowMenu.innerHTML = Templates.rowMenu(app);
    const trigger =
      /** @type {HTMLElement} */ (e.target.closest('.ctx-trigger'));
    const rect = trigger.getBoundingClientRect();
    const menu = App.dom.rowMenu;

    // Hide first to measure
    menu.style.visibility = 'hidden';
    menu.showPopover();

    const w = menu.offsetWidth || 255;
    let x = rect.right - w;
    let y = rect.bottom + 4;

    if (x < 0) x = rect.right - w;
    if (y + 290 > innerHeight) y = rect.top - 290 - 4;

    menu.style.left = `${x}px`;
    menu.style.top = `${y}px`;
    menu.style.transformOrigin = 'top right';
    menu.style.visibility = 'visible';
  },

  showMobileFilterPopover() {
    const menu = App.dom.mobileFilterMenu;
    menu.innerHTML = '';

    const s = App.state.activeFilters;
    menu.innerHTML += CONFIG.data.filters.map((id) => {
      let count = 0;
      App.state.appTags.forEach((tags) => {
        if (tags.has(id)) count++;
      });
      if (count === 0) return '';

      const meta = App.state.filterMetadata.get(id);
      if (!meta) return '';
      return Templates.mobileFilterItem(id, meta.label, s.has(id));
    }).join('');

    const rect = App.dom.mobileFilterBtn.getBoundingClientRect();
    menu.style.visibility = 'hidden';
    menu.showPopover();
    menu.style.left = `${rect.right - menu.offsetWidth}px`;
    menu.style.top = `${rect.bottom + 8}px`;
    menu.style.visibility = 'visible';
  },

  renderIconLibrary() {
    const s = App.state;
    const container = document.getElementById('iconLibraryResults');
    const cardsRow = document.querySelector('.cards-row');

    if (!container || !cardsRow) return;

    const query = s.search.trim();

    if (!query || !s.existingIcons || s.existingIcons.length === 0) {
      Utils.setHidden(container, true);
      Utils.setHidden(cardsRow, false);
      return;
    }

    const term = query.toLowerCase();
    const seen = new Set();
    const matches = s.existingIcons.filter((icon) => {
      if (seen.has(icon.drawable)) return false;
      const match = icon.name.toLowerCase().includes(term) ||
        icon.drawable.toLowerCase().includes(term) ||
        icon.component.toLowerCase().includes(term);
      if (match) seen.add(icon.drawable);
      return match;
    });

    if (matches.length === 0) {
      Utils.setHidden(container, true);
      Utils.setHidden(cardsRow, false);
      return;
    }

    matches.sort((a, b) => {
      const aDrawStarts = a.drawable.toLowerCase().startsWith(term);
      const bDrawStarts = b.drawable.toLowerCase().startsWith(term);
      if (aDrawStarts !== bDrawStarts) return aDrawStarts ? -1 : 1;

      const aNameStarts = a.name.toLowerCase().startsWith(term);
      const bNameStarts = b.name.toLowerCase().startsWith(term);
      if (aNameStarts !== bNameStarts) return aNameStarts ? -1 : 1;

      const aDrawHas = a.drawable.toLowerCase().includes(term);
      const bDrawHas = b.drawable.toLowerCase().includes(term);
      if (aDrawHas !== bDrawHas) return aDrawHas ? -1 : 1;

      const aNameHas = a.name.toLowerCase().includes(term);
      const bNameHas = b.name.toLowerCase().includes(term);
      if (aNameHas !== bNameHas) return aNameHas ? -1 : 1;

      return a.drawable.localeCompare(b.drawable);
    });

    Utils.setHidden(cardsRow, true);
    Utils.setHidden(container, false);

    const title = container.querySelector('.library-title');
    if (title) {
      title.innerHTML = `Found in Lawnicons <span style="color: var(--on-surface-variant); margin-left: var(--space-xs)">${matches.length}</span>`;
    }

    const grid = container.querySelector('.library-grid');
    const expandBtn = document.getElementById('expandLibraryBtn');
    let isExpanded = false;

    if (grid && expandBtn) {
      grid.innerHTML = matches.slice(0, 20).map((icon) =>
        Templates.libraryIconCard(icon)
      ).join('');

      if (matches.length > 20) {
        expandBtn.classList.remove('is-hidden');
        expandBtn.querySelector('.copy-count').textContent = 'Show all';
        expandBtn.title = `Show all ${matches.length} icons`;

        expandBtn.onclick = null;
        expandBtn.onclick = (e) => {
          e.stopPropagation();
          isExpanded = !isExpanded;
          
          if (isExpanded) {
            grid.innerHTML = matches.map((icon) =>
              Templates.libraryIconCard(icon)
            ).join('');
            container.classList.add('expanded');
            expandBtn.querySelector('.copy-count').textContent = 'Show less';
            expandBtn.title = 'Show less';
          } else {
            grid.innerHTML = matches.slice(0, 20).map((icon) =>
              Templates.libraryIconCard(icon)
            ).join('');
            container.classList.remove('expanded');
            expandBtn.querySelector('.copy-count').textContent = 'Show all';
            expandBtn.title = `Show all ${matches.length} icons`;
          }
        };
      } else {
        expandBtn.classList.add('is-hidden');
      }
    }
  },

  /**
   * @param {MouseEvent} e
   * @param {Icon} icon
   */
  showLibraryIconMenu(e, icon) {
    const menu = App.dom.rowMenu;
    menu.innerHTML = Templates.libraryIconMenu(icon);
    const target =
      /** @type {HTMLElement} */ (/** @type {HTMLElement} */ (e.target)
        ?.closest('.library-icon-card'));
    const rect = target.getBoundingClientRect();

    menu.style.visibility = 'hidden';
    menu.showPopover();

    const w = menu.offsetWidth || 220;
    const h = menu.offsetHeight || 150;
    const gap = 8;
    const vw = innerWidth;
    const vh = innerHeight;
    const inLowQuality = !!(target.closest('.qa-container') &&
      App.state.lowQualityActive);

    let x;
    let y;
    let origin = 'top left';

    if (inLowQuality) {
      const rightX = rect.right + gap;
      const leftX = rect.left - w - gap;
      const canRight = rightX + w <= vw - gap;
      const canLeft = leftX >= gap;

      if (canRight) {
        x = rightX;
        origin = 'left top';
      } else if (canLeft) {
        x = leftX;
        origin = 'right top';
      } else {
        x = rect.left;
        if (x + w > vw - gap) x = vw - w - gap;
        if (x < gap) x = gap;
        y = rect.bottom + gap;
        if (y + h > vh - gap) y = rect.top - h - gap;
        origin = 'top left';
      }

      if (y === undefined) {
        y = rect.top;
        if (y + h > vh - gap) y = vh - h - gap;
        if (y < gap) y = gap;
      }
    } else {
      x = rect.left;
      y = rect.bottom + 4;
      if (x < 8) x = 8;
      if (x + w > vw - 8) x = vw - w - 8;
      if (y + h > vh - 8) y = rect.top - h - 4;
      if (y < 8) y = 8;
    }

    menu.style.left = `${x}px`;
    menu.style.top = `${y}px`;
    menu.style.transformOrigin = origin;
    menu.style.visibility = 'visible';
  },

  closeContextMenu() {
    try {
      /** @type {any} */ (App.dom.sortMenu).hidePopover();
    } catch { /* no-op*/ }
    try {
      /** @type {any} */ (App.dom.rowMenu).hidePopover();
    } catch { /* no-op */ }
    try {
      /** @type {any} */ (App.dom.mobileFilterMenu).hidePopover();
    } catch { /* no-op */ }

    setTimeout(() => {
      App.dom.rowMenu.innerHTML = '';
      App.dom.mobileFilterMenu.innerHTML = '';
    }, 200);
  },
};

// Start
Data.init();
