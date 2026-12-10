// Keeps the page's Markdown link right as the reader moves around the site in
// the browser. The build writes the link into each API page's HTML (see
// index.js); this replaces it after client-side navigation, using the same
// rule: an API reference page at <base>/api/<slug> has its copy at
// <base>/api/<slug>.md, which the build checks for every page. It goes by the
// path, not the <html> classes, which Docusaurus updates after this runs.
import siteConfig from '@generated/docusaurus.config';
import { API_ROUTE, markdownCopyPath } from '@site/scripts/api-reference';

const SELECTOR = 'link[rel="alternate"][type="text/markdown"]';

export function onRouteDidUpdate({ location, previousLocation }) {
  if (!previousLocation || location.pathname === previousLocation.pathname) return;
  document.querySelectorAll(SELECTOR).forEach((element) => element.remove());

  const base = `${siteConfig.baseUrl}${API_ROUTE}/`;
  const pathname = location.pathname.replace(/\/$/, '');
  const slug = pathname.startsWith(base) ? pathname.slice(base.length) : '';
  if (!slug || slug.includes('/')) return;

  const link = document.createElement('link');
  link.rel = 'alternate';
  link.type = 'text/markdown';
  link.href = markdownCopyPath(`${siteConfig.url}${pathname}`);
  document.head.appendChild(link);
}
