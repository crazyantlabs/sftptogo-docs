// Runs after `docusaurus gen-api-docs` (see the gen-api-docs script) and
// adjusts each generated operation page (api/*.api.mdx).

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const yaml = require('js-yaml');
const { clean } = require('docusaurus-plugin-openapi-docs/lib/markdown/utils');
const { API_DIR, API_ROUTE, SPEC_PATH, HAND_WRITTEN_FILES, ERROR_IDS_PARTIAL, errorIdsTable } = require('./api-reference');

const dir = path.join(__dirname, '..', API_DIR);

// The theme turns `info_path` into the link in the page's Authorization box
// (`/<info_path>#authentication`). The generator points it at the introduction
// and sets it only after page generators have run, so it is repointed here, at
// the hand-written Authentication page (api/authentication.mdx).
function linkAuthenticationPage(source) {
  return source.replace(/^info_path: .*$/m, `info_path: ${API_ROUTE}/authentication`);
}

// The request panel ("Try it") reads the compressed `api:` front matter, and
// pre-fills its fields from the spec's example and default values: parameters
// (including an example organization ID and paging cursors) and a request body
// sampled from the schema. A reader who clicks Send without editing would send
// those values to their live organization. The panel starts empty instead; the
// examples stay on the page, which renders from the separate JSON files.
function stripParameter(parameter) {
  const { example, examples, ...rest } = parameter;
  if (rest.schema) {
    const { default: _default, example: _example, examples: _examples, ...schema } = rest.schema;
    rest.schema = schema;
  }
  return rest;
}

function emptyTryIt(source) {
  return source.replace(/^api: (.+)$/m, (line, encoded) => {
    const api = JSON.parse(zlib.inflateSync(Buffer.from(encoded, 'base64')).toString());
    if (Array.isArray(api.parameters)) api.parameters = api.parameters.map(stripParameter);
    delete api.jsonRequestBodyExample;
    for (const media of Object.values(api.requestBody?.content ?? {})) {
      delete media.schema;
      delete media.example;
      delete media.examples;
    }
    return `api: ${zlib.deflateSync(JSON.stringify(api)).toString('base64')}`;
  });
}

// The page description is plain text in link previews, search results and the
// Credentials page's cards, where Markdown backticks show up literally.
function plainDescription(source) {
  return source.replace(/^description: "(.*)"$/m, (line, text) => `description: "${text.replace(/`/g, '')}"`);
}

// The hand-written pages share api/ with the generated ones, which
// `clean-api-docs` deletes before every generation: *.api.mdx, *.info.mdx,
// *.tag.mdx, *.json, sidebar.js and sidebar.ts. Fail if a hand-written page is
// missing or named so that the clean step could delete it.
const CLEANED = /\.(api|info|tag)\.mdx$|\.json$|^sidebar\.(js|ts)$/;
for (const file of Object.values(HAND_WRITTEN_FILES)) {
  if (CLEANED.test(file)) throw new Error(`${API_DIR}/${file} is named like generated output, which clean-api-docs deletes.`);
  if (!fs.existsSync(path.join(dir, file))) throw new Error(`${API_DIR}/${file}, a hand-written page, is missing.`);
}

for (const file of fs.readdirSync(dir)) {
  if (!file.endsWith('.api.mdx')) continue;
  const fullPath = path.join(dir, file);
  const source = fs.readFileSync(fullPath, 'utf8');
  const processed = plainDescription(emptyTryIt(linkAuthenticationPage(source)));
  if (processed !== source) fs.writeFileSync(fullPath, processed);
}

// The Errors page imports its table of error ids from this partial, written
// from the spec's Error schema so the page always lists what the spec does.
const spec = yaml.load(fs.readFileSync(path.join(__dirname, '..', SPEC_PATH), 'utf8'));
fs.writeFileSync(path.join(dir, ERROR_IDS_PARTIAL), `${errorIdsTable(spec, clean)}\n`);
