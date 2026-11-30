// What the API reference's pieces share: the site configuration, the page
// generators (scripts/api-page-markdown.js), the post-processing
// (scripts/postprocess-api-docs.js), the Markdown copies (plugins/api-markdown)
// and the theme components. Each value and sentence lives here once.
//
// The sentences take a `link(slug)` function, so the same text links to the
// sibling page in the generated MDX and to the absolute .md copy in the
// Markdown copies.

// The API reference's docs instance: its plugin id, its folder in the repo,
// and its route under the site's base URL.
const API_DOCS_ID = 'api';
const API_DIR = 'api';
const API_ROUTE = 'api';

// The introduction's slug. scripts/api-info-page.mustache sets the same slug
// (a template can't import it); the /docs/api/ redirect's build check fails if
// the two ever differ.
const INTRODUCTION_SLUG = 'introduction';

// The bundled spec, served as /docs/openapi/management.yaml.
const SPEC_PATH = 'static/openapi/management.yaml';

const PRICING_URL = 'https://sftptogo.com/pricing';

// The hand-written pages in API_DIR, by slug.
const HAND_WRITTEN_FILES = {
  authentication: 'authentication.mdx',
  errors: 'errors.mdx',
  pagination: 'pagination.mdx',
};

// A link from a generated page to a hand-written page beside it, which the
// build checks.
function siblingLink(slug) {
  return `./${HAND_WRITTEN_FILES[slug]}`;
}

// Where a page's Markdown copy is served.
function markdownCopyPath(pagePath) {
  return `${pagePath}.md`;
}

const kebabCase = require('lodash/kebabCase');

const METHODS = ['get', 'put', 'post', 'patch', 'delete', 'head', 'options', 'trace'];

// The spec's tags that have at least one operation, in the spec's tag order:
// the resources the reference documents. Tags without operations yet have no
// page, so they are left out until they get one.
function documentedTags(spec) {
  const used = new Set();
  for (const item of Object.values(spec.paths || {})) {
    for (const method of METHODS) {
      if (item && item[method]) (item[method].tags || []).forEach((tag) => used.add(tag));
    }
  }
  return (spec.tags || [])
    .filter((tag) => used.has(tag.name))
    .map((tag) => ({ name: tag.name, slug: kebabCase(tag.name), description: tag.description || '' }));
}

// The first sentence of a description, on one line.
function firstSentence(text) {
  const line = (text || '').trim().replace(/\s*\n\s*/g, ' ');
  const match = line.match(/^(.*?[.!?])(?=\s|$)/);
  return match ? match[1] : line;
}

// The introduction's list of resources: each documented tag, linked to its
// page, with the first sentence of its description. `escape` makes the
// sentence safe for where it goes (MDX for the page, nothing for Markdown).
function resourcesSection(tags, tagLink, escape = (text) => text) {
  return [
    '## Resources',
    '',
    ...tags.map((tag) => {
      const sentence = firstSentence(tag.description);
      return `- [${tag.name}](${tagLink(tag.slug)})${sentence ? `: ${escape(sentence)}` : ''}`;
    }),
  ].join('\n');
}

// The Errors page's table of error ids, from the spec's Error schema: each id
// in its enum, with its x-enumDescriptions text. The status comes from the
// description's "Returned with `NNN`." sentence, which moves to its column.
const ERROR_IDS_PARTIAL = '_error-ids.md';

function errorIds(spec) {
  const id = (((spec.components || {}).schemas || {}).Error || {}).properties?.id || {};
  const descriptions = id['x-enumDescriptions'] || {};
  return (id.enum || []).map((value) => {
    const text = (descriptions[value] || '').trim().replace(/\s*\n\s*/g, ' ');
    const status = (text.match(/Returned with `(\d{3})`\./) || [])[1] || '';
    return { id: value, status, description: text.replace(/\s*Returned with `\d{3}`\.\s*/, ' ').trim() };
  });
}

// `escape` makes the descriptions safe for where the table goes (MDX for the
// page's partial, nothing for the Markdown copy).
function errorIdsTable(spec, escape = (text) => text) {
  return [
    '| `id` | Status | Description |',
    '| --- | --- | --- |',
    ...errorIds(spec).map((error) => `| \`${error.id}\` | ${error.status ? `\`${error.status}\`` : ''} | ${escape(error.description)} |`),
  ].join('\n');
}

// The names in a rendered Resources section, for the build's check.
function resourceNames(markdown) {
  const section = (markdown.split(/^## Resources\s*$/m)[1] || '').split(/^## /m)[0];
  return [...section.matchAll(/^- \[([^\]]+)\]/gm)].map((match) => match[1]);
}

// What a deprecated operation's notice says when the spec gives no
// x-deprecated-description: the same words the generator's page notice uses
// (docusaurus-plugin-openapi-docs, createDeprecationNotice).
const DEPRECATION_NOTICE =
  'This endpoint has been deprecated and may be replaced or removed in future versions of the API.';

function deprecationNotice(operation) {
  const text = (operation['x-deprecated-description'] || '').trim().replace(/\s*\n\s*/g, ' ');
  return `**Deprecated.** ${text || DEPRECATION_NOTICE}`;
}

// The introduction's badge. The spec's info.version is the date the spec last
// changed (YYYY-MM-DD), shown as "Last updated"; anything else keeps the
// generator's "Version" label rather than being called a date.
function versionLabel(version) {
  const text = version === undefined || version === null ? '' : String(version).trim();
  if (!text) return '';
  const date = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  const parsed = date ? new Date(`${text}T00:00:00Z`) : null;
  const valid = Boolean(parsed) && !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(text);
  return valid ? `Last updated: ${text}` : `Version: ${text}`;
}

// A list operation is one that takes a paging cursor.
function isPaged(parameters) {
  return (parameters || []).some((p) => p && p.in === 'query' && (p.name === 'after' || p.name === 'before'));
}

function pricingSentence() {
  return `Read more about our different plans [here](${PRICING_URL}).`;
}

function paginationNote(link) {
  return `This list is paged: pass \`limit\` and follow the \`Link\` header. See [Pagination](${link('pagination')}).`;
}

function errorsSentence(link) {
  return `See [Errors](${link('errors')}) for the error body, the status codes and when to retry.`;
}

// The section that ends the introduction.
function referenceLinksSection(link) {
  return [
    '## Authentication, errors and pagination',
    '',
    `Send your API key with every request: see [Authentication](${link('authentication')}). For the status codes and error bodies the API returns, see [Errors](${link('errors')}). List endpoints return results a page at a time: see [Pagination](${link('pagination')}).`,
  ].join('\n');
}

module.exports = {
  API_DOCS_ID,
  API_DIR,
  API_ROUTE,
  INTRODUCTION_SLUG,
  SPEC_PATH,
  PRICING_URL,
  HAND_WRITTEN_FILES,
  siblingLink,
  markdownCopyPath,
  isPaged,
  versionLabel,
  deprecationNotice,
  documentedTags,
  firstSentence,
  resourcesSection,
  resourceNames,
  ERROR_IDS_PARTIAL,
  errorIds,
  errorIdsTable,
  pricingSentence,
  paginationNote,
  errorsSentence,
  referenceLinksSection,
};
