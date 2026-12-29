// Keeps the page's Markdown link right as the reader moves around the site in
// the browser. The build writes the link into each API reference page's and
// guide page's HTML (see index.js); this replaces it after client-side
// navigation, using the same rule: a page of either docs instance has its copy
// at markdownCopyPath(<its URL>), which the build checks for every page. It
// goes by the path, not the <html> classes, which Docusaurus updates after
// this runs.
import siteConfig from '@generated/docusaurus.config';
import globalData from '@generated/globalData';
import { API_DOCS_ID, markdownCopyPath } from '@site/scripts/api-reference';

const SELECTOR = 'link[rel="alternate"][type="text/markdown"]';

// The paths of every page of the guides and the API reference.
const docsData = globalData['docusaurus-plugin-content-docs'] || {};
const docPaths = new Set(
  ['default', API_DOCS_ID].flatMap((id) => (docsData[id]?.versions || []).flatMap((version) => version.docs.map((doc) => doc.path))),
);

export function onRouteDidUpdate({ location, previousLocation }) {
  if (!previousLocation || location.pathname === previousLocation.pathname) return;
  document.querySelectorAll(SELECTOR).forEach((element) => element.remove());

  const { pathname } = location;
  const page = [pathname, pathname.replace(/\/$/, ''), `${pathname}/`].find((candidate) => docPaths.has(candidate));
  if (!page) return;

  const link = document.createElement('link');
  link.rel = 'alternate';
  link.type = 'text/markdown';
  link.href = markdownCopyPath(`${siteConfig.url}${page}`);
  document.head.appendChild(link);
}
