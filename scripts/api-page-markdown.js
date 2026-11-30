// Page generators for the API reference (markdownGenerators in
// docusaurus.config.js), wrapping the plugin's own:
// - createApiPageMDWithPlan renders each operation page, adds a plan box when
//   the operation has an `x-plan` extension and a pointer to Pagination on list
//   operations, and ends the page with a link to the Errors page;
// - createInfoPageMDWithLinks ends the introduction with the list of documented
//   resources (from the spec's tags) and links to the hand-written pages.
//
// The box follows the guides' convention for plan-gated features: an `:::info`
// admonition linking to the pricing page. It goes under the operation's
// description. `x-plan` is an object (or a list of them), for example:
//
//   x-plan:
//     feature: inbound-rules                 # "Only some plans include inbound rules (`Settings...`)."
//     appliesTo: Settings.Network.InboundRules
//
//   x-plan:
//     limit: credentials                     # "Counts against your plan's credentials limit."
//
// An entry with both `feature` and `limit` gets both sentences.
//
// Any other shape still gets a box with a general sentence, so a change to the
// extension in the spec never breaks the build or hides that a plan applies.

const { createApiPageMD, createInfoPageMD } = require('docusaurus-plugin-openapi-docs/lib/markdown');
const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');
const { clean } = require('docusaurus-plugin-openapi-docs/lib/markdown/utils');
const {
  SPEC_PATH,
  siblingLink,
  isPaged,
  documentedTags,
  resourcesSection,
  versionLabel,
  pricingSentence,
  paginationNote,
  errorsSentence,
  referenceLinksSection,
} = require('./api-reference');

// Spec values become prose inside MDX: keep letters, digits and spaces only.
function words(value) {
  return typeof value === 'string'
    ? value.replace(/[-_]+/g, ' ').replace(/[^A-Za-z0-9 ]/g, '').replace(/\s+/g, ' ').trim()
    : '';
}

// A field path in backticks: keep the characters a path or name can contain.
function codeSpan(value) {
  const text = typeof value === 'string' ? value.replace(/[^A-Za-z0-9_.\-[\]]/g, '') : '';
  return text ? `\`${text}\`` : '';
}

// What an entry applies to: a field path (no spaces) stays code, as in
// `Settings.Network.InboundRules`; anything else is words. It's left out when
// it only repeats the feature.
function appliesTo(value, feature) {
  if (typeof value !== 'string' || !value.trim()) return '';
  if (!/\s/.test(value.trim())) return codeSpan(value);
  const text = words(value);
  return text && text.toLowerCase() !== feature.toLowerCase() ? text : '';
}

function sentences(entry) {
  const found = [];
  if (entry && typeof entry === 'object') {
    const feature = words(entry.feature);
    if (feature) {
      const field = appliesTo(entry.appliesTo, feature);
      found.push(`Only some plans include ${feature}${field ? ` (${field})` : ''}.`);
    }
    const limit = words(entry.limit);
    if (limit) found.push(`Counts against your plan's ${limit} limit.`);
  }
  return found.length ? found : ['What this operation can do depends on your plan.'];
}

// The plan requirements and the pricing link, as plain Markdown. A single
// requirement (an object, or a list of one) is one paragraph; a list of several
// is a bullet per requirement, with the pricing link once below them.
function planText(xPlan) {
  const entries = Array.isArray(xPlan) ? xPlan : [xPlan];
  if (entries.length <= 1) {
    const lines = [...new Set(entries.flatMap(sentences))];
    return `${lines.join(' ')} ${pricingSentence()}`;
  }
  const items = [...new Set(entries.map((entry) => sentences(entry).join(' ')))];
  return ['This operation depends on your plan:', '', ...items.map((item) => `- ${item}`), '', pricingSentence()].join('\n');
}

function planNotice(xPlan) {
  return `:::info\n\n${planText(xPlan)}\n\n:::`;
}

function createApiPageMDWithPlan(pageData) {
  const xPlan = (pageData.api.extensions || []).find((extension) => extension.key === 'x-plan');
  const hasPlan = Boolean(xPlan) && xPlan.value !== undefined && xPlan.value !== null;
  const notes = [
    isPaged(pageData.api.parameters) ? paginationNote(siblingLink) : null,
    hasPlan ? planNotice(xPlan.value) : null,
  ].filter(Boolean);
  const page = notes.length
    ? { ...pageData, api: { ...pageData.api, description: [pageData.api.description, ...notes].filter(Boolean).join('\n\n') } }
    : pageData;
  return `${createApiPageMD(page)}\n\n${errorsSentence(siblingLink)}\n`;
}

// The introduction lists the documented resources, read from the spec's tags,
// then links the hand-written pages.
function createInfoPageMDWithLinks(pageData) {
  const spec = yaml.load(fs.readFileSync(path.join(__dirname, '..', SPEC_PATH), 'utf8'));
  const resources = resourcesSection(documentedTags(spec), (slug) => `./${slug}.tag.mdx`, clean);
  // The generator labels its badge "Version"; it shows when the spec last changed.
  const label = versionLabel(pageData.info && pageData.info.version);
  const page = createInfoPageMD(pageData).replace(/children=\{"Version: [^"]*"\}/, () => `children={${JSON.stringify(label)}}`);
  return `${page}\n\n${resources}\n\n${referenceLinksSection(siblingLink)}`;
}

module.exports = { createApiPageMDWithPlan, createInfoPageMDWithLinks, planNotice, planText };
