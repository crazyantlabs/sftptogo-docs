const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');
const kebabCase = require('lodash/kebabCase');

const { planText } = require('../../scripts/api-page-markdown');
const { guideMarkdown } = require('../../scripts/guide-markdown');
const {
  API_DIR,
  API_ROUTE,
  INTRODUCTION_SLUG,
  SPEC_PATH,
  HAND_WRITTEN_FILES,
  markdownCopyPath,
  isPaged,
  paginationNote,
  errorsSentence,
  referenceLinksSection,
  documentedTags,
  resourcesSection,
  resourceNames,
  errorIds,
  errorIdsTable,
  deprecationNotice,
} = require('../../scripts/api-reference');

// Writes a Markdown copy of every API reference page next to it in the build,
// so `/docs/api/<page>` is also served as `/docs/api/<page>.md`. Agents fetch
// these, and the "Copy page as Markdown" item in the Explore with AI menu
// copies them. They are built from the same sources as the pages: the bundled
// spec for the introduction, tag and operation pages, and the hand-written
// files in api/ for the guides. Every guide page in docs/ gets a copy too, at
// its URL plus `.md` (scripts/guide-markdown.js).

const METHODS = ['get', 'put', 'post', 'patch', 'delete', 'head', 'options', 'trace'];

function createResolver(spec) {
  const resolve = (node, seen = new Set()) => {
    if (Array.isArray(node)) return node.map((item) => resolve(item, seen));
    if (!node || typeof node !== 'object') return node;
    if (typeof node.$ref === 'string' && node.$ref.startsWith('#/')) {
      if (seen.has(node.$ref)) return { description: `See ${node.$ref.split('/').pop()}.` };
      const target = node.$ref
        .slice(2)
        .split('/')
        .reduce((value, key) => (value ? value[key.replace(/~1/g, '/').replace(/~0/g, '~')] : undefined), spec);
      const { $ref, ...siblings } = node;
      return resolve({ ...target, ...siblings }, new Set([...seen, node.$ref]));
    }
    return Object.fromEntries(Object.entries(node).map(([key, value]) => [key, resolve(value, seen)]));
  };
  return resolve;
}

function oneLine(text) {
  return (text || '').trim().replace(/\s*\n\s*/g, ' ');
}

const LIST_ITEM = /^\s*([-*]|\d+\.)\s+(.*)$/;

// A description as paragraphs and lists, each paragraph and list item on one line.
function blocks(text) {
  const result = [];
  let current = null;
  for (const line of (text || '').trim().split('\n')) {
    const item = line.match(LIST_ITEM);
    // As in CommonMark, only a bullet or `1.` can interrupt a paragraph.
    const startsList = item && (!current || current.type === 'list' || item[1] === '-' || item[1] === '*' || item[1] === '1.');
    if (!line.trim()) current = null;
    else if (startsList) {
      if (!current || current.type !== 'list') result.push((current = { type: 'list', items: [] }));
      // Bullets are written with `*`, so they never join a list of fields
      // (which use `-`) and never read as one.
      current.items.push(`${item[1] === '-' ? '*' : item[1]} ${item[2].trim()}`);
    } else if (current && current.type === 'list' && /^\s/.test(line)) {
      current.items[current.items.length - 1] += ` ${line.trim()}`;
    } else if (current && current.type === 'paragraph') current.text += ` ${line.trim()}`;
    else result.push((current = { type: 'paragraph', text: line.trim() }));
  }
  return result;
}

// A bullet for a field, parameter or option: `lead`, then its description
// and notes on one line. A list in the description stays a list, indented
// under the bullet, and the text after it follows as its own paragraph.
function describedItem(lead, description, notes = [], indent = '') {
  const all = blocks(description);
  const firstList = all.findIndex((block) => block.type === 'list');
  const intro = (firstList === -1 ? all : all.slice(0, firstList)).map((block) => block.text);
  const rest = firstList === -1 ? [] : all.slice(firstList);
  const text = [...intro, ...notes].filter(Boolean).join(' ');
  const lines = [`${indent}${lead}${text ? `: ${text}` : ''}`];
  const inner = `${indent}  `;
  for (const block of rest) {
    if (block.type === 'list') lines.push(...block.items.map((item) => `${inner}${item}`));
    else lines.push('', `${inner}${block.text}`);
  }
  return lines;
}

function fixedValue(property) {
  if (!property) return undefined;
  if (property.const !== undefined) return property.const;
  return property.enum && property.enum.length === 1 ? property.enum[0] : undefined;
}

const distinct = (values) => values.every((value) => value !== undefined && value !== null) && new Set(values).size === values.length;

// Names for the variants of a union whose variants share a type: the value
// of a field that tells them apart, else their titles, else short
// descriptions. Null when none of these names every variant uniquely.
function variantNames(variants) {
  for (const name of Object.keys(variants[0].properties || {})) {
    const values = variants.map((variant) => fixedValue((variant.properties || {})[name]));
    if (distinct(values)) return values.map((value) => `\`${name}\` \`${value}\``);
  }
  const titles = variants.map((variant) => variant.title);
  if (distinct(titles)) return titles;
  const sentences = variants.map((variant) => {
    const sentence = oneLine(variant.description).split(/(?<=\.)\s/)[0].replace(/\.$/, '');
    return sentence && sentence.split(/\s+/).length <= 8 && !/[,()]/.test(sentence) ? sentence : undefined;
  });
  return distinct(sentences) ? sentences : null;
}

function unionType(variants) {
  const real = variants.filter((variant) => variant.type !== 'null');
  const types = real.map(typeOf);
  const nullable = real.length < variants.length ? ' or null' : '';
  if (new Set(types).size === types.length) return `${types.join(' or ')}${nullable}`;
  const names = variantNames(real);
  if (names) return `${names.join(' or ')}${nullable}`;
  // The options are listed under the field only when they have fields.
  return real.every(hasFields) ? `one of the options below${nullable}` : `${types.join(' or ')}${nullable}`;
}

function typeOf(input) {
  const schema = withoutNull(input);
  if (!schema) return 'any';
  if (schema.nullable && schema !== input) return `${typeOf({ ...schema, nullable: undefined })} or null`;
  if (Array.isArray(schema.type)) return schema.type.join(' or ');
  if (schema.type === 'array') return `array of ${typeOf(schema.items)}`;
  if (schema.type) return schema.format ? `${schema.type} (${schema.format})` : schema.type;
  const variants = schema.oneOf || schema.anyOf;
  if (variants) return unionType(variants);
  if (schema.properties) return 'object';
  return 'any';
}

function constraints(schema) {
  if (!schema) return [];
  const notes = [];
  if (schema.enum) notes.push(`One of: ${schema.enum.map((value) => `\`${value}\``).join(', ')}.`);
  if (schema.default !== undefined) notes.push(`Default: \`${JSON.stringify(schema.default)}\`.`);
  if (schema.minLength !== undefined) notes.push(`At least ${schema.minLength} characters.`);
  if (schema.maxLength !== undefined) notes.push(`At most ${schema.maxLength} characters.`);
  if (schema.minimum !== undefined) notes.push(`Minimum ${schema.minimum}.`);
  if (schema.maximum !== undefined) notes.push(`Maximum ${schema.maximum}.`);
  if (schema.pattern) notes.push(`Pattern: \`${schema.pattern}\`.`);
  return notes;
}

// A nullable value written as anyOf/oneOf [X, null] is listed as X.
function withoutNull(schema) {
  const variants = schema && (schema.anyOf || schema.oneOf);
  if (!variants) return schema;
  const real = variants.filter((variant) => variant.type !== 'null');
  if (real.length !== 1 || real.length === variants.length) return schema;
  const { anyOf, oneOf, ...outer } = schema;
  return { ...real[0], ...outer, nullable: true };
}

function merged(input) {
  const schema = withoutNull(input);
  if (!schema || !schema.allOf) return schema;
  return schema.allOf.reduce(
    (all, part) => {
      const piece = merged(part) || {};
      return {
        ...all,
        ...piece,
        properties: { ...all.properties, ...piece.properties },
        required: [...(all.required || []), ...(piece.required || [])],
      };
    },
    { ...schema, allOf: undefined, properties: { ...schema.properties }, required: [...(schema.required || [])] },
  );
}

// A bullet list of an object's fields, nested for objects and arrays of objects.
function fieldList(schema, depth = 0) {
  const object = merged(schema);
  if (!object) return [];
  const target = object.type === 'array' ? merged(object.items) : object;
  if (!target) return [];
  const indent = '  '.repeat(depth);
  if (!target.properties && !isObject(target.additionalProperties)) {
    const variants = target.oneOf || target.anyOf;
    if (!variants) return [];
    return variants.flatMap((variant, index) => [
      ...describedItem(`- Option ${index + 1}${variant.title ? ` (${variant.title})` : ''}, ${typeOf(variant)}`, variant.description, [], indent),
      ...fieldList(variant, depth + 1),
    ]);
  }
  const required = new Set(target.required || []);
  const lines = Object.entries(target.properties || {}).flatMap(([name, property]) => {
    const field = merged(property);
    const lead = `- \`${name}\` (${typeOf(property)}, ${required.has(name) ? 'required' : 'optional'})`;
    return [...describedItem(lead, field.description, constraints(field), indent), ...(hasFields(field) ? fieldList(field, depth + 1) : [])];
  });
  // Properties not named in the schema, such as one entry per rejected field.
  if (isObject(target.additionalProperties)) {
    const extra = merged(target.additionalProperties);
    lines.push(...describedItem(`- Any other property (${typeOf(target.additionalProperties)})`, extra.description, constraints(extra), indent));
    if (hasFields(extra)) lines.push(...fieldList(extra, depth + 1));
  }
  return lines;
}

function isObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

// Whether a copy lists `name` as a field, parameter or header: a line the
// generator writes as "- `name` (type, …)" or "- `name`: …", never a mention
// in prose or a bullet in a description.
function isFieldLine(markdown, name) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`^\\s*- \`${escaped}\`( \\(|:)`, 'm').test(markdown);
}

// Whether a field has sub-fields worth listing under it.
function hasFields(field) {
  if (!field) return false;
  const variants = field.oneOf || field.anyOf;
  return Boolean(
    field.type === 'object' ||
      field.properties ||
      isObject(field.additionalProperties) ||
      (field.type === 'array' && field.items) ||
      field.allOf ||
      (variants && variants.some((variant) => hasFields(merged(variant)) || variant.type === 'array')),
  );
}

function firstExample(media) {
  if (!media) return undefined;
  if (media.example !== undefined) return media.example;
  const examples = Object.values(media.examples || {});
  return examples.length ? examples[0].value : undefined;
}

function jsonBlock(value) {
  return ['```json', JSON.stringify(value, null, 2), '```'];
}

function operationMarkdown({ operation, method, route, server, pageUrl, link }) {
  const lines = [`# ${operation.summary}`, '', `\`${method.toUpperCase()} ${server}${route}\``, ''];
  if (operation.deprecated) lines.push(`> ${deprecationNotice(operation)}`, '');
  if (operation.description) lines.push(operation.description.trim(), '');
  const xPlan = operation['x-plan'];
  if (xPlan !== undefined && xPlan !== null) {
    lines.push(...planText(xPlan).split('\n').map((line) => (line ? `> ${line}` : '>')), '');
  }
  if (isPaged(operation.parameters)) lines.push(paginationNote(link), '');
  lines.push(`Authenticate with your API key as a bearer token: see [Authentication](${link('authentication')}).`, '');

  for (const location of ['path', 'query', 'header']) {
    const parameters = (operation.parameters || []).filter((parameter) => parameter.in === location);
    if (!parameters.length) continue;
    lines.push(`## ${location[0].toUpperCase()}${location.slice(1)} parameters`, '');
    for (const parameter of parameters) {
      const lead = `- \`${parameter.name}\` (${typeOf(parameter.schema)}, ${parameter.required ? 'required' : 'optional'})`;
      lines.push(...describedItem(lead, parameter.description, constraints(parameter.schema)));
    }
    lines.push('');
  }

  const body = operation.requestBody;
  if (body && body.content) {
    for (const [type, media] of Object.entries(body.content)) {
      lines.push(`## Request body (\`${type}\`, ${body.required ? 'required' : 'optional'})`, '');
      if (body.description) lines.push(body.description.trim(), '');
      const fields = fieldList(media.schema);
      if (fields.length) lines.push(...fields, '');
      const example = firstExample(media);
      if (example !== undefined) lines.push('Example:', '', ...jsonBlock(example), '');
    }
  }

  lines.push('## Responses', '');
  for (const [status, response] of Object.entries(operation.responses || {})) {
    lines.push(`### ${status}`, '');
    if (response.description) lines.push(response.description.trim(), '');
    const headers = Object.entries(response.headers || {});
    if (headers.length) {
      lines.push('Headers:', '');
      for (const [name, header] of headers) lines.push(`- \`${name}\`: ${oneLine(header.description)}`);
      lines.push('');
    }
    for (const [type, media] of Object.entries(response.content || {})) {
      const fields = fieldList(media.schema);
      if (fields.length) lines.push(`Body (\`${type}\`):`, '', ...fields, '');
      const example = firstExample(media);
      if (example !== undefined) lines.push('Example:', '', ...jsonBlock(example), '');
    }
  }
  lines.push(errorsSentence(link), '', `Source: ${pageUrl}`, '');
  return lines.join('\n');
}

// A hand-written page as plain Markdown: front matter, imports and the tab
// components go; links to other API pages point at their .md copies.
// `partials` maps a component a page renders on its own line (`<ErrorIds />`)
// to the Markdown it stands for.
function handWrittenMarkdown(source, pageUrl, link, partials = {}) {
  const frontMatter = source.match(/^---\n([\s\S]*?)\n---\n/);
  const title = frontMatter ? (frontMatter[1].match(/^title:\s*(.+)$/m) || [])[1] : null;
  const body = frontMatter ? source.slice(frontMatter[0].length) : source;
  // MDX lines (imports, tab components) and links are rewritten only outside
  // fenced code, so code examples keep their own import lines.
  const converted = body
    .split(/(^```[^\n]*\n[\s\S]*?^```[ \t]*$)/m)
    .map((part) => {
      if (part.startsWith('```')) return part.replace(/^```(\w+)[^\n]*/, '```$1');
      return part
        .replace(/^import .*$\n?/gm, '')
        .replace(/^<([A-Z]\w*)\s*\/>[ \t]*$/gm, (line, name) => (name in partials ? partials[name] : line))
        .replace(/^<\/?Tabs[^>]*>\s*$\n?/gm, '')
        .replace(/^<TabItem[^>]*label="([^"]+)"[^>]*>\s*$/gm, '**$1**\n')
        .replace(/^<\/TabItem>\s*$\n?/gm, '')
        .replace(/\]\(\.\/([a-z0-9-]+)(?:\.api)?\.mdx?(#[^)]*)?\)/g, (match, slug, anchor) => `](${link(slug)}${anchor || ''})`);
    })
    .join('')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  return `${title ? `# ${title.replace(/^"|"$/g, '')}\n\n` : ''}${converted}\n\nSource: ${pageUrl}\n`;
}

// Every name an operation page shows (schema properties, parameters, response
// headers), read from the JSON files the page renders from (api/<slug>.*.json).
function namesShownOnPage(dir, slug) {
  const names = new Set();
  const walk = (node) => {
    if (Array.isArray(node)) return node.forEach(walk);
    if (!node || typeof node !== 'object') return;
    if (node.properties && typeof node.properties === 'object' && !Array.isArray(node.properties)) {
      Object.keys(node.properties).forEach((name) => names.add(name));
    }
    if (node.headers && typeof node.headers === 'object' && !Array.isArray(node.headers)) {
      Object.keys(node.headers).forEach((name) => names.add(name));
    }
    if (typeof node.name === 'string' && typeof node.in === 'string') names.add(node.name);
    Object.values(node).forEach(walk);
  };
  if (!fs.existsSync(path.join(dir, `${slug}.StatusCodes.json`))) {
    throw new Error(`api-markdown: ${slug} has no StatusCodes.json to check its Markdown copy against.`);
  }
  for (const part of ['ParamsDetails', 'RequestSchema', 'StatusCodes']) {
    const file = path.join(dir, `${slug}.${part}.json`);
    if (fs.existsSync(file)) walk(JSON.parse(fs.readFileSync(file, 'utf8')));
  }
  return names;
}

// The guide pages: the default docs instance's published docs.
function guideDocs(plugins) {
  const docs = plugins.find((plugin) => plugin.name === 'docusaurus-plugin-content-docs' && plugin.options.id === 'default');
  if (!docs) throw new Error('api-markdown: the guides docs instance is missing.');
  return docs.content.loadedVersions.flatMap((version) => version.docs);
}

module.exports = function apiMarkdown(context) {
  const { siteDir, siteConfig } = context;

  return {
    name: 'api-markdown',

    // Updates the page's Markdown link after client-side navigation.
    getClientModules() {
      return [path.join(__dirname, 'client.js')];
    },

    async postBuild({ outDir, plugins }) {
      const spec = yaml.load(fs.readFileSync(path.join(siteDir, SPEC_PATH), 'utf8'));
      const resolve = createResolver(spec);
      const publicBase = `${siteConfig.url}${siteConfig.baseUrl}${API_ROUTE}`;
      const pageUrl = (slug) => `${publicBase}/${slug}`;
      const link = (slug) => markdownCopyPath(pageUrl(slug));
      const server = (spec.servers && spec.servers[0] && spec.servers[0].url) || '';
      const pages = new Map();

      // Introduction.
      pages.set(
        INTRODUCTION_SLUG,
        [
          `# ${spec.info.title}`,
          '',
          (spec.info.description || '').trim(),
          '',
          resourcesSection(documentedTags(spec), link),
          '',
          referenceLinksSection(link),
          '',
          `Source: ${pageUrl(INTRODUCTION_SLUG)}`,
          '',
        ].join('\n'),
      );

      // Operations, and the tag pages that list them.
      const byTag = new Map();
      const operationSlugs = [];
      const deprecatedSlugs = [];
      for (const [route, item] of Object.entries(spec.paths || {})) {
        for (const method of METHODS) {
          if (!item[method]) continue;
          const operation = resolve({ ...item[method], parameters: [...(item.parameters || []), ...(item[method].parameters || [])] });
          const slug = kebabCase(operation.operationId || operation.summary);
          operationSlugs.push(slug);
          if (operation.deprecated) deprecatedSlugs.push(slug);
          pages.set(slug, operationMarkdown({ operation, method, route, server, pageUrl: pageUrl(slug), link }));
          for (const tag of operation.tags || []) {
            if (!byTag.has(tag)) byTag.set(tag, []);
            byTag.get(tag).push({ slug, method, route, summary: operation.summary });
          }
        }
      }
      for (const tag of spec.tags || []) {
        const operations = byTag.get(tag.name);
        if (!operations) continue;
        const slug = kebabCase(tag.name);
        pages.set(
          slug,
          [
            `# ${tag.name}`,
            '',
            (tag.description || '').trim(),
            '',
            '## Operations',
            '',
            ...operations.map((operation) => `- [${operation.summary}](${link(operation.slug)}): \`${operation.method.toUpperCase()} ${operation.route}\``),
            '',
            `Source: ${pageUrl(slug)}`,
            '',
          ].join('\n'),
        );
      }

      // Hand-written pages.
      const dir = path.join(siteDir, API_DIR);
      const partials = { ErrorIds: errorIdsTable(spec) };
      for (const [slug, file] of Object.entries(HAND_WRITTEN_FILES)) {
        pages.set(slug, handWrittenMarkdown(fs.readFileSync(path.join(dir, file), 'utf8'), pageUrl(slug), link, partials));
      }

      // Every copy must sit next to a page the site built, and no API page may
      // go without a copy.
      const builtDir = path.join(outDir, API_ROUTE);
      const built = fs
        .readdirSync(builtDir, { withFileTypes: true })
        .filter((entry) => entry.isDirectory() && fs.existsSync(path.join(builtDir, entry.name, 'index.html')))
        .map((entry) => entry.name);
      const missingPages = [...pages.keys()].filter((slug) => !built.includes(slug));
      const missingCopies = built.filter((slug) => !pages.has(slug));
      if (missingPages.length || missingCopies.length) {
        throw new Error(
          `api-markdown: Markdown copies and API pages disagree. No page for: ${missingPages.join(', ') || 'none'}. No copy for: ${missingCopies.join(', ') || 'none'}.`,
        );
      }
      // The introduction's Resources list, on its page and in its copy, must be
      // exactly the spec's tags that have operations, in the spec's order.
      const expectedResources = documentedTags(spec).map((tag) => tag.name);
      const infoFile = fs.readdirSync(dir).find((file) => file.endsWith('.info.mdx'));
      const resourceLists = {
        [`${API_DIR}/${infoFile}`]: resourceNames(fs.readFileSync(path.join(dir, infoFile), 'utf8')),
        [`${INTRODUCTION_SLUG}.md`]: resourceNames(pages.get(INTRODUCTION_SLUG)),
      };
      for (const [where, names] of Object.entries(resourceLists)) {
        if (JSON.stringify(names) !== JSON.stringify(expectedResources)) {
          throw new Error(
            `api-markdown: the Resources list in ${where} (${names.join(', ') || 'none'}) doesn't match the spec's tags with operations (${expectedResources.join(', ')}). Run yarn gen-api-docs.`,
          );
        }
      }

      // A deprecated operation's copy must say so, as its page does.
      const unmarked = deprecatedSlugs.filter((slug) => !pages.get(slug).includes('> **Deprecated.**'));
      if (unmarked.length) {
        throw new Error(`api-markdown: deprecated operations whose Markdown copy doesn't say so: ${unmarked.join(', ')}.`);
      }

      // The Errors copy's table must list exactly the spec's error ids.
      const errorsCopy = pages.get('errors') || '';
      const listedIds = [...errorsCopy.matchAll(/^\| `([a-z_]+)` \| `\d{3}` \|/gm)].map((match) => match[1]);
      const specIds = errorIds(spec).map((error) => error.id);
      if (JSON.stringify(listedIds) !== JSON.stringify(specIds)) {
        throw new Error(`api-markdown: the Errors copy lists error ids ${listedIds.join(', ') || 'none'}, but the spec has ${specIds.join(', ')}.`);
      }

      // Each operation's copy must name every field its page shows.
      const missingFields = [];
      for (const slug of operationSlugs) {
        const markdown = pages.get(slug);
        for (const name of namesShownOnPage(dir, slug)) {
          // Only a list item counts (a field, parameter or header line), not a mention in prose.
          if (!isFieldLine(markdown, name)) missingFields.push(`${slug}: ${name}`);
        }
      }
      if (missingFields.length) {
        throw new Error(`api-markdown: fields shown on a page are missing from its Markdown copy: ${missingFields.join('; ')}.`);
      }
      for (const [slug, markdown] of pages) fs.writeFileSync(markdownCopyPath(path.join(builtDir, slug)), markdown);

      // Guide pages (the default docs instance) get copies too, built from
      // their source files.
      const guides = guideDocs(plugins);
      const siteRoot = `${siteConfig.url}${siteConfig.baseUrl}`;
      const builtFile = (permalink) => path.join(outDir, permalink.slice(siteConfig.baseUrl.length));
      const guideUrls = new Map(guides.map((doc) => [path.join(siteDir, doc.source.replace(/^@site\//, '')), `${siteConfig.url}${doc.permalink}`]));
      const guidePages = guides.map((doc) => {
        const file = path.join(siteDir, doc.source.replace(/^@site\//, ''));
        const markdown = guideMarkdown({
          source: fs.readFileSync(file, 'utf8'),
          file,
          title: doc.title,
          pageUrl: `${siteConfig.url}${doc.permalink}`,
          siteRoot,
          staticDir: path.join(siteDir, 'static'),
          pageUrlOf: (source) => guideUrls.get(source),
        });
        fs.writeFileSync(builtFile(markdownCopyPath(doc.permalink)), markdown);
        return { htmlFile: path.join(builtFile(doc.permalink), 'index.html'), href: markdownCopyPath(`${siteConfig.url}${doc.permalink}`) };
      });

      // Each page points to its Markdown copy, so an assistant that opens the
      // page can find the clean Markdown:
      //   <link rel="alternate" type="text/markdown" href="https://…/docs/api/<page>.md">
      const apiPages = [...pages.keys()].map((slug) => ({ htmlFile: path.join(builtDir, slug, 'index.html'), href: link(slug) }));
      for (const { htmlFile, href } of [...apiPages, ...guidePages]) {
        if (!fs.existsSync(htmlFile)) throw new Error(`api-markdown: ${htmlFile} wasn't built, so its Markdown copy has no page.`);
        const html = fs.readFileSync(htmlFile, 'utf8');
        const tag = `<link rel="alternate" type="text/markdown" href="${href}">`;
        if (!html.includes('</head>')) throw new Error(`api-markdown: ${htmlFile} has no </head> to add the Markdown link to.`);
        fs.writeFileSync(htmlFile, html.replace('</head>', `${tag}</head>`));
      }

      // Every built API page and every guide page must have exactly one
      // Markdown link, and it must resolve to a Markdown copy in this build.
      const badLinks = [];
      const checked = [...built.map((slug) => path.join(builtDir, slug, 'index.html')), ...guidePages.map((page) => page.htmlFile)];
      for (const htmlFile of checked) {
        const where = path.relative(outDir, htmlFile);
        const html = fs.readFileSync(htmlFile, 'utf8');
        const hrefs = [...html.matchAll(/<link rel="alternate" type="text\/markdown" href="([^"]+)">/g)].map((match) => match[1]);
        if (hrefs.length !== 1) {
          badLinks.push(`${where}: ${hrefs.length} Markdown links`);
          continue;
        }
        const target = hrefs[0].startsWith(siteRoot) ? path.join(outDir, hrefs[0].slice(siteRoot.length)) : null;
        if (!target || !target.endsWith('.md') || !fs.existsSync(target)) badLinks.push(`${where}: ${hrefs[0]} isn't a Markdown copy in this build`);
      }
      if (badLinks.length) {
        throw new Error(`api-markdown: pages whose Markdown link is missing or broken: ${badLinks.join('; ')}.`);
      }
    },
  };
};

// For the generator's tests.
module.exports.typeOf = typeOf;
module.exports.fieldList = fieldList;
module.exports.isFieldLine = isFieldLine;
