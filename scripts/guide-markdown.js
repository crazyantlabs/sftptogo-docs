const fs = require('fs');
const path = require('path');

// The Markdown copy of a guide page (the default docs instance, docs/), built
// from its source file: front matter, imports and heading ids go, the page's
// title leads as a `# ` heading, and every relative link or image becomes an
// absolute URL, so the copy reads the same wherever it is pasted. Code blocks
// are kept as they are. Admonitions stay as written.
//
// - source: the page's file contents; file: its absolute path.
// - title: the page's title; pageUrl: its public URL.
// - siteRoot: the site's public root, ending in `/` (https://sftptogo.com/docs/).
// - staticDir: the folder served at siteRoot (static/).
// - pageUrlOf: the public URL of the page built from a source file, or
//   undefined when no page is.

// A fenced code block, indented or not, closed by a fence of the same
// character at least as long (or left open to the end of the page).
const FENCE = /^[ \t]*(([`~])\2{2,})[^\n]*\n(?:[\s\S]*?^[ \t]*\1\2*[ \t]*(?:$|(?![\s\S]))|[\s\S]*)/gm;
const LINK = /(!?)\[((?:[^\][]|\[[^\]]*\])*)\]\(([^)\s]+)((?:\s+"[^"]*")?)\)/g;
// A reference-style link's definition: `[name]: ./page.md "Title"`.
const DEFINITION = /^([ ]{0,3}\[[^\]]+\]:[ \t]*)(<[^>\n]*>|\S+)/gm;

// Applies `convert` to the text outside fenced code blocks.
function outsideCode(text, convert) {
  let result = '';
  let last = 0;
  for (const match of text.matchAll(FENCE)) {
    result += convert(text.slice(last, match.index)) + match[0];
    last = match.index + match[0].length;
  }
  return result + convert(text.slice(last));
}

function absoluteUrl(href, { file, pageUrl, siteRoot, staticDir, pageUrlOf }) {
  if (/^[a-z][a-z0-9+.-]*:|^\/\//i.test(href)) return href;
  if (href.startsWith('#')) return `${pageUrl}${href}`;
  const [target, hash] = href.split(/(?=#)/);
  // Docusaurus serves a link that starts with `/` under the site's base URL.
  if (target.startsWith('/')) return `${siteRoot}${target.slice(1)}${hash || ''}`;
  const resolved = path.resolve(path.dirname(file), decodeURI(target));
  if (/\.mdx?$/.test(target)) {
    const url = pageUrlOf(resolved);
    if (!url) throw new Error(`api-markdown: ${file} links to ${href}, which isn't a guide page.`);
    return `${url}${hash || ''}`;
  }
  if (fs.existsSync(resolved) && fs.statSync(resolved).isFile()) {
    const fromStatic = path.relative(staticDir, resolved);
    if (fromStatic.startsWith('..')) throw new Error(`api-markdown: ${file} uses ${href}, which isn't in static/ and so has no public URL.`);
    return `${siteRoot}${fromStatic.split(path.sep).map(encodeURIComponent).join('/')}${hash || ''}`;
  }
  // A link to a page's URL, relative to this page's URL.
  return new URL(href, pageUrl).href;
}

function guideMarkdown({ source, file, title, pageUrl, siteRoot, staticDir, pageUrlOf }) {
  const options = { file, pageUrl, siteRoot, staticDir, pageUrlOf };
  const body = source.replace(/^---\n[\s\S]*?\n---\n/, '');
  const converted = outsideCode(body, (part) =>
    part
      .replace(/^import\s.*\sfrom\s.*$\n?/gm, '')
      .replace(/^(#{1,6}\s.*?)\s*\{#[\w-]+\}[ \t]*$/gm, '$1')
      .replace(LINK, (match, bang, text, href, linkTitle) => `${bang}[${text}](${absoluteUrl(href, options)}${linkTitle})`)
      .replace(DEFINITION, (match, lead, href) => `${lead}${absoluteUrl(href.replace(/^<(.*)>$/, (m, inner) => inner.replace(/ /g, '%20')), options)}`)
      .replace(/\n{3,}/g, '\n\n'),
  ).trim();
  const heading = /^#\s/.test(converted) ? '' : `# ${title}\n\n`;
  return `${heading}${converted}\n\nSource: ${pageUrl}\n`;
}

module.exports = { guideMarkdown };
