#!/usr/bin/env node
// Leaves the sections that are not published yet out of the bundled spec.
//
//   node scripts/filter-api-spec.js <bundle.yaml>   (writes static/openapi/management.yaml)
//   node scripts/filter-api-spec.js <bundle.yaml> <output.yaml>
//
// The sections are the tags in UNPUBLISHED_TAGS (scripts/api-reference.js).
// From the bundle it removes:
//   - every operation with one of those tags, and a path left with none;
//   - the tags themselves;
//   - the components (schemas, responses, examples, parameters, headers) that
//     nothing left in the spec refers to;
//   - the error ids (the Error schema's `id`) that only the removed operations
//     return.
// It cuts those blocks out of the bundle's text, so everything else stays
// byte for byte as the bundler wrote it, then checks the result parses to
// exactly the spec with those parts removed. It fails rather than write a
// spec that still links to a removed page.
//
// `yarn test` checks the committed spec has none of these sections, so an
// update that skips this step fails the build.

const fs = require('fs');
const path = require('path');
const assert = require('node:assert/strict');
const yaml = require('js-yaml');
const kebabCase = require('lodash/kebabCase');
const { SPEC_PATH, UNPUBLISHED_TAGS } = require('./api-reference');

const METHODS = ['get', 'put', 'post', 'patch', 'delete', 'head', 'options', 'trace'];

// Every component that a value refers to, as "<type>/<name>": a reference to
// '#/components/<type>/<name>', or to something inside it.
function refsIn(value, found = new Set()) {
  if (typeof value === 'string') {
    const match = value.match(/^#\/components\/([^/]+)\/([^/]+)(?:\/.*)?$/);
    if (match) found.add(`${match[1]}/${match[2]}`);
  } else if (Array.isArray(value)) {
    value.forEach((item) => refsIn(item, found));
  } else if (value && typeof value === 'object') {
    Object.values(value).forEach((item) => refsIn(item, found));
  }
  return found;
}

// The components reachable from `roots`, following references between components.
function reachable(spec, roots) {
  const seen = new Set();
  const queue = [...refsIn(roots)];
  while (queue.length) {
    const key = queue.pop();
    if (seen.has(key)) continue;
    seen.add(key);
    const [type, name] = key.split('/');
    const component = ((spec.components || {})[type] || {})[name];
    if (component !== undefined) queue.push(...refsIn(component));
  }
  return seen;
}

// The spec without its components: what the components are reachable from.
// Security schemes are named by `security`, not referenced, so they count as used.
function roots(spec) {
  const { components, ...rest } = spec;
  const schemes = Object.keys((components || {}).securitySchemes || {}).map((name) => `#/components/securitySchemes/${name}`);
  return [rest, schemes];
}

function unusedComponents(spec) {
  const used = reachable(spec, roots(spec));
  const unused = [];
  for (const [type, entries] of Object.entries(spec.components || {})) {
    for (const name of Object.keys(entries || {})) {
      if (!used.has(`${type}/${name}`)) unused.push([type, name]);
    }
  }
  return unused;
}

// The error ids in the examples of `value`, references followed: every object
// with a string `id` and a `message`.
function errorIdsIn(spec, value) {
  const ids = new Set();
  const visit = (node) => {
    if (Array.isArray(node)) return node.forEach(visit);
    if (!node || typeof node !== 'object') return;
    if (typeof node.id === 'string' && 'message' in node) ids.add(node.id);
    Object.values(node).forEach(visit);
  };
  visit(value);
  for (const key of reachable(spec, value)) {
    const [type, name] = key.split('/');
    visit(((spec.components || {})[type] || {})[name]);
  }
  return ids;
}

// What to remove, as paths into the spec, and the spec without them.
function plan(spec, tags) {
  const hidden = new Set(tags);
  const removals = [];
  const removedOps = [];
  const out = structuredClone(spec);

  for (const [route, item] of Object.entries(spec.paths || {})) {
    const methods = METHODS.filter((method) => item[method]);
    const gone = methods.filter((method) => (item[method].tags || []).some((tag) => hidden.has(tag)));
    if (!gone.length) continue;
    gone.forEach((method) => removedOps.push(item[method]));
    if (gone.length === methods.length) {
      removals.push(['paths', route]);
      delete out.paths[route];
    } else {
      gone.forEach((method) => {
        removals.push(['paths', route, method]);
        delete out.paths[route][method];
      });
    }
  }

  (spec.tags || []).forEach((tag, index) => {
    if (hidden.has(tag.name)) removals.push(['tags', index]);
  });
  out.tags = (spec.tags || []).filter((tag) => !hidden.has(tag.name));

  // Error ids only the removed operations return.
  const idSchema = (((out.components || {}).schemas || {}).Error || {}).properties?.id;
  if (idSchema && Array.isArray(idSchema.enum)) {
    const before = errorIdsIn(spec, removedOps);
    const after = errorIdsIn(out, out.paths);
    const dropped = [...before].filter((id) => !after.has(id) && idSchema.enum.includes(id));
    const base = ['components', 'schemas', 'Error', 'properties', 'id'];
    for (const id of dropped) {
      removals.push([...base, 'enum', idSchema.enum.indexOf(id)]);
      if (idSchema['x-enumDescriptions'] && id in idSchema['x-enumDescriptions']) {
        removals.push([...base, 'x-enumDescriptions', id]);
      }
    }
    idSchema.enum = idSchema.enum.filter((id) => !dropped.includes(id));
    if (idSchema['x-enumDescriptions']) dropped.forEach((id) => delete idSchema['x-enumDescriptions'][id]);
  }

  // Components nothing refers to any more. Any the bundle already had unused stay.
  const unusedBefore = new Set(unusedComponents(spec).map(([type, name]) => `${type}/${name}`));
  for (const [type, name] of unusedComponents(out)) {
    if (unusedBefore.has(`${type}/${name}`)) continue;
    removals.push(['components', type, name]);
    delete out.components[type][name];
  }
  // A kind of component left with none goes as a whole.
  for (const [type, entries] of Object.entries(out.components || {})) {
    if (Object.keys(entries || {}).length || !Object.keys(spec.components[type] || {}).length) continue;
    delete out.components[type];
    const kept = removals.filter((r) => !(r[0] === 'components' && r[1] === type && r.length === 3));
    removals.splice(0, removals.length, ...kept, ['components', type]);
  }

  return { removals, removedOps, spec: out };
}

// --- Cutting blocks out of the text --------------------------------------
// The bundle is block-style YAML: a key's value runs until the next non-blank
// line indented as far as the key, or less.

const indentOf = (line) => line.match(/^ */)[0].length;
const isBlank = (line) => /^\s*$/.test(line);

function keyOf(line) {
  const match = line.match(/^ *(?:- )?('(?:[^']|'')*'|"(?:[^"\\]|\\.)*"|[^'"\s#][^:]*?):(?: |$)/);
  if (!match) return undefined;
  const token = match[1];
  return /^['"]/.test(token) ? yaml.load(token) : token;
}

// End (exclusive) of the block that starts at `start` with indent `indent`.
function blockEnd(lines, start, indent) {
  let end = start + 1;
  while (end < lines.length && (isBlank(lines[end]) || indentOf(lines[end]) > indent)) end++;
  // Trailing blank lines belong to what follows.
  while (end > start + 1 && isBlank(lines[end - 1])) end--;
  return end;
}

// The line range [start, end) of the node at `nodePath`.
function locate(lines, nodePath) {
  let from = 0;
  let to = lines.length;
  let indent = -1; // the indent of the parent's key; top-level keys are at 0
  let range;
  for (const step of nodePath) {
    range = undefined;
    if (typeof step === 'number') {
      // The step-th "- " item directly inside [from, to).
      let count = -1;
      let itemIndent;
      for (let i = from; i < to; i++) {
        if (isBlank(lines[i])) continue;
        const own = indentOf(lines[i]);
        if (itemIndent === undefined) itemIndent = own;
        if (own === itemIndent && lines[i].slice(own).startsWith('-') && ++count === step) {
          range = [i, blockEnd(lines, i, own)];
          indent = own;
          break;
        }
      }
    } else {
      let childIndent;
      for (let i = from; i < to; i++) {
        if (isBlank(lines[i])) continue;
        const own = indentOf(lines[i]);
        if (childIndent === undefined) childIndent = own;
        if (own === childIndent && keyOf(lines[i]) === String(step)) {
          range = [i, blockEnd(lines, i, own)];
          indent = own;
          break;
        }
      }
    }
    if (!range) throw new Error(`Can't find ${JSON.stringify(nodePath)} in the bundle's text.`);
    // Inside this node: the lines after its key.
    [from, to] = [range[0] + 1, range[1]];
  }
  return range;
}

function filterSpec(text, tags = UNPUBLISHED_TAGS) {
  const spec = yaml.load(text);
  const { removals, removedOps, spec: expected } = plan(spec, tags);

  const lines = text.split('\n');
  const ranges = removals.map((nodePath) => locate(lines, nodePath));
  const drop = new Set();
  ranges.forEach(([start, end]) => { for (let i = start; i < end; i++) drop.add(i); });
  const result = lines.filter((_, i) => !drop.has(i)).join('\n');

  assert.deepStrictEqual(yaml.load(result), expected, 'The filtered text does not parse to the filtered spec.');

  // Every reference left must still resolve.
  for (const key of refsIn(expected)) {
    const [type, name] = key.split('/');
    if (((expected.components || {})[type] || {})[name] === undefined) {
      throw new Error(`The filtered spec still refers to #/components/${key}, which it no longer has.`);
    }
  }

  // Nothing left may link to a removed page.
  const slugs = [
    ...tags.map((tag) => `tag/${kebabCase(tag)}`),
    ...tags.map((tag) => `api/${kebabCase(tag)}`),
    ...removedOps.map((op) => `api/${kebabCase(op.operationId)}`),
  ];
  for (const slug of slugs) {
    if (new RegExp(`${slug}(?![\\w-])`).test(result)) {
      throw new Error(`The filtered spec still links to ${slug}, which is not published yet.`);
    }
  }
  return { text: result, removals };
}

// The sections not published yet that a spec still has: tags, or operations tagged with them.
function unpublishedIn(spec, tags = UNPUBLISHED_TAGS) {
  const found = new Set((spec.tags || []).map((tag) => tag.name).filter((name) => tags.includes(name)));
  for (const item of Object.values(spec.paths || {})) {
    for (const method of METHODS) {
      ((item && item[method] && item[method].tags) || []).filter((tag) => tags.includes(tag)).forEach((tag) => found.add(tag));
    }
  }
  return [...found];
}

module.exports = { filterSpec, unpublishedIn, unusedComponents };

if (require.main === module) {
  const [input, output = path.join(__dirname, '..', SPEC_PATH)] = process.argv.slice(2);
  if (!input) {
    console.error('Usage: node scripts/filter-api-spec.js <bundle.yaml> [output.yaml]');
    process.exit(1);
  }
  const { text, removals } = filterSpec(fs.readFileSync(input, 'utf8'));
  fs.writeFileSync(output, text);
  const count = (prefix) => removals.filter((r) => r[0] === prefix).length;
  console.log(
    `Wrote ${path.relative(process.cwd(), output)}` +
    `${UNPUBLISHED_TAGS.length ? ` without ${UNPUBLISHED_TAGS.join(', ')}` : ', every section published'}: ` +
    `${removals.length} blocks removed (${count('paths')} paths or operations, ${count('tags')} tags, ` +
    `${count('components')} components and error ids).`,
  );
}
