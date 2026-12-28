const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { guideMarkdown } = require('./guide-markdown');

const siteDir = path.join(__dirname, '..');
const docsDir = path.join(siteDir, 'docs');
const siteRoot = 'https://sftptogo.com/docs/';
// Guide pages are served at their path under docs/, without the extension.
const pageUrlOf = (file) =>
  file.startsWith(docsDir) && fs.existsSync(file) ? `${siteRoot}${path.relative(docsDir, file).replace(/\.mdx?$/, '')}` : undefined;

function convert(source, file = path.join(docsDir, 'getting-started/example.md'), title = 'Example') {
  return guideMarkdown({ source, file, title, pageUrl: pageUrlOf(file) || `${siteRoot}getting-started/example`, siteRoot, staticDir: path.join(siteDir, 'static'), pageUrlOf });
}

// The page's text outside fenced code blocks.
const prose = (markdown) => markdown.replace(/^[ \t]*```[^\n]*\n[\s\S]*?^[ \t]*```[ \t]*$/gm, '');

test('front matter goes and the title leads as a heading', () => {
  const markdown = convert("---\nsidebar_label: 'Example'\ntitle: 'Example'\n---\nIntro.\n\n## Part one {#part-one}\n\nText.\n");
  assert.strictEqual(markdown, `# Example\n\nIntro.\n\n## Part one\n\nText.\n\nSource: ${siteRoot}getting-started/example\n`);
});

test('relative links become absolute page URLs', () => {
  const markdown = convert(
    [
      'See [domains](../getting-started/organization-settings#domains),',
      '[a file](./dashboard.md#layout), [automations](../automation/automations.md),',
      '[this page](#part-one), [the API](/api/authentication) and [the site](https://sftptogo.com/pricing "Pricing").',
    ].join('\n'),
  );
  assert.match(markdown, /\[domains\]\(https:\/\/sftptogo\.com\/docs\/getting-started\/organization-settings#domains\)/);
  assert.match(markdown, /\[a file\]\(https:\/\/sftptogo\.com\/docs\/getting-started\/dashboard#layout\)/);
  assert.match(markdown, /\[automations\]\(https:\/\/sftptogo\.com\/docs\/automation\/automations\)/);
  assert.match(markdown, /\[this page\]\(https:\/\/sftptogo\.com\/docs\/getting-started\/example#part-one\)/);
  assert.match(markdown, /\[the API\]\(https:\/\/sftptogo\.com\/docs\/api\/authentication\)/);
  assert.match(markdown, /\[the site\]\(https:\/\/sftptogo\.com\/pricing "Pricing"\)/);
});

test('reference-style links and images become absolute too', () => {
  const markdown = convert('See [the dashboard][dash] and ![a picture][pic].\n\n[dash]: ./dashboard.md#layout\n[pic]: /img/x.png "X"\n[spaced]: </img/my photo.png>\n');
  assert.ok(markdown.includes('[spaced]: https://sftptogo.com/docs/img/my%20photo.png\n'), markdown);
  assert.ok(markdown.includes('[dash]: https://sftptogo.com/docs/getting-started/dashboard#layout\n'), markdown);
  assert.ok(markdown.includes('[pic]: https://sftptogo.com/docs/img/x.png "X"'), markdown);
});

test('a file in static/ with a space in its name gets an encoded URL', () => {
  const site = fs.mkdtempSync(path.join(require('os').tmpdir(), 'guide-markdown-'));
  fs.mkdirSync(path.join(site, 'static/img'), { recursive: true });
  fs.mkdirSync(path.join(site, 'docs/guides'), { recursive: true });
  fs.writeFileSync(path.join(site, 'static/img/my photo.png'), '');
  try {
    const markdown = guideMarkdown({
      source: '[pic]: <../../static/img/my photo.png>\n',
      file: path.join(site, 'docs/guides/page.md'),
      title: 'Page',
      pageUrl: `${siteRoot}guides/page`,
      siteRoot,
      staticDir: path.join(site, 'static'),
      pageUrlOf: () => undefined,
    });
    assert.ok(markdown.includes(`[pic]: ${siteRoot}img/my%20photo.png\n`), markdown);
  } finally {
    fs.rmSync(site, { recursive: true, force: true });
  }
});

test('a link to a Markdown file that is not a guide page fails', () => {
  assert.throws(() => convert('[gone](./no-such-page.md)'), /isn't a guide page/);
});

test('images in static/ point at their public URL', () => {
  const image = fs.readdirSync(path.join(siteDir, 'static/img')).find((name) => /\.(png|jpe?g|gif|svg)$/.test(name));
  const markdown = convert(`![Alt text](../../static/img/${image})`);
  assert.ok(markdown.includes(`![Alt text](${siteRoot}img/${image})`), markdown);
});

test('code blocks, imports in them and admonitions are kept as written', () => {
  const source = [
    ':::info',
    'Only on [some plans](https://sftptogo.com/pricing).',
    ':::',
    '',
    'import Thing from "@site/src/thing";',
    '',
    '   ```python',
    '   import hmac',
    '   [not a link](./nowhere.md)',
    '   ```',
  ].join('\n');
  const markdown = convert(source);
  assert.ok(markdown.includes(':::info\nOnly on [some plans](https://sftptogo.com/pricing).\n:::'));
  assert.ok(!markdown.includes('import Thing'));
  assert.ok(markdown.includes('   ```python\n   import hmac\n   [not a link](./nowhere.md)\n   ```'));
});

test('tilde and longer fences are kept as written', () => {
  const tilde = '~~~md\n[example](./missing.md)\n```\n[still code](./missing.md)\n~~~';
  const mixed = '~~~\n~~~`\n[example](./missing.md)\n~~~';
  assert.ok(convert(mixed).includes(mixed));
  const longer = '````md\n```\n[example](./missing.md)\n```\n````';
  const markdown = convert(`${tilde}\n\n${longer}\n\nAfter [a page](./dashboard.md).`);
  assert.ok(markdown.includes(tilde) && markdown.includes(longer), markdown);
  assert.ok(markdown.includes('After [a page](https://sftptogo.com/docs/getting-started/dashboard).'));
});

// The two guides with `import` lines and tags such as `<email-address>`: all of
// them sit in code blocks or inline code, which the copy keeps as written.
for (const page of ['automation/using-webhook-notifications-to-trigger-processes.md', 'security/audit-logs.md']) {
  test(`${page} reads as plain Markdown`, () => {
    const file = path.join(docsDir, page);
    const source = fs.readFileSync(file, 'utf8');
    const markdown = convert(source, file, 'Title');
    assert.ok(markdown.startsWith('# Title\n\n'));
    assert.doesNotMatch(prose(markdown), /^import\s/m);
    assert.doesNotMatch(prose(markdown), /^\s*<\/?[A-Z]/m);
    assert.doesNotMatch(prose(markdown), /\]\((?!https?:)/);
    assert.doesNotMatch(markdown, /\{#[\w-]+\}/);
    // Code blocks come through unchanged.
    const fences = (text) => text.match(/^[ \t]*```[^\n]*\n[\s\S]*?^[ \t]*```[ \t]*$/gm) || [];
    assert.deepStrictEqual(fences(markdown), fences(source.replace(/^---\n[\s\S]*?\n---\n/, '')));
  });
}
