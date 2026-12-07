// Who the first-party tracker leaves out. Shared by the tracker and the blog admin.

const COOKIE_DOMAIN = () => (location.hostname.endsWith('veermickey.com') ? '; domain=.veermickey.com' : '');

/** Marks this browser as opted out for a year: a localStorage flag plus a .veermickey.com cookie so it covers the blog too. */
export function setOptOut() {
  try {
    localStorage.setItem('notrack', '1');
    document.cookie = `notrack=1${COOKIE_DOMAIN()}; path=/; max-age=31536000; samesite=lax; secure`;
  } catch {}
}

export function clearOptOut() {
  try {
    localStorage.removeItem('notrack');
    document.cookie = `notrack=${COOKIE_DOMAIN()}; path=/; max-age=0`;
  } catch {}
}

/** Automated browsers: agents' browsers, Lighthouse and PageSpeed, test runners and crawlers. They never count. */
const AUTOMATED_UA = /headless|lighthouse|pagespeed|speed insights|playwright|puppeteer|selenium|webdriver|phantomjs|electron|bot\b|bot\/|crawler|spider|slurp|gtmetrix|pingdom|vercel/i;

export function isAutomated() {
  try {
    if (navigator.webdriver) return true;
    if (AUTOMATED_UA.test(navigator.userAgent)) return true;
    // Headless Chrome reports no plugins and no languages more often than real browsers do.
    if (!navigator.languages || navigator.languages.length === 0) return true;
  } catch {}
  return false;
}

/**
 * True when this visit must not be counted by any tracker: automated browsers, a ?notrack=1 opt-out
 * (applied here, so whichever tracker runs first honors it), a saved opt-out, or DNT/GPC.
 */
export function optedOut() {
  if (isAutomated()) return true;
  const flag = new URLSearchParams(location.search).get('notrack');
  if (flag === '1') setOptOut();
  if (flag === '0') clearOptOut();
  try {
    if (localStorage.getItem('notrack') === '1' || /(?:^|;\s*)notrack=1/.test(document.cookie)) return true;
  } catch {}
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
  return navigator.doNotTrack === '1' || nav.globalPrivacyControl === true;
}
