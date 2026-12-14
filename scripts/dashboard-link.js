// The dashboard link a signed-in visitor sees in the navbar instead of
// "Sign in" and "Free trial" (src/theme/NavbarItem/SignedInSwapNavbarItem.js).
//
// SFTP To Go sets a readable cookie on the whole domain alongside the
// dashboard session and clears it on sign-out. Its value is the URL-encoded
// dashboard path to send the visitor to. It is a display hint only: a value
// that is not one of the dashboard's own paths falls back to /organizations.

const SIGNED_IN_COOKIE = 'sftptogo-signed-in';
const DEFAULT_DASHBOARD_PATH = '/organizations';
const DASHBOARD_PATH = /^\/organizations(\/[A-Za-z0-9_-]+(\/dashboard)?)?$/;

// The dashboard path for a `document.cookie` string, or null when the navbar
// should stay as it is for signed-out visitors: no cookie, an empty one, or
// one that is not valid percent-encoding.
function dashboardPath(cookieHeader) {
  if (typeof cookieHeader !== 'string') return null;
  const prefix = `${SIGNED_IN_COOKIE}=`;
  const cookie = cookieHeader
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(prefix));
  if (cookie === undefined) return null;
  const value = cookie.slice(prefix.length);
  if (value === '') return null;
  let path;
  try {
    path = decodeURIComponent(value);
  } catch {
    return null;
  }
  return DASHBOARD_PATH.test(path) ? path : DEFAULT_DASHBOARD_PATH;
}

module.exports = { SIGNED_IN_COOKIE, DEFAULT_DASHBOARD_PATH, dashboardPath };
