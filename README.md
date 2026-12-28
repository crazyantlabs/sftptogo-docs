<a href="https://sftptogo.com/"><img alt="SFTP To Go logo" src="https://sftptogo.com/images/logo.svg" height="80" /></a>

_SFTP To Go: Managed cloud storage as a Service_

*Secure cloud storage with SFTP / FTPS / S3 / HTTP file access designed for smooth and easy data transfer and storage.*

SFTP To Go Documentation
========================

Documentation for [SFTP To Go](https://sftptogo.com).

[![Deploy](https://github.com/crazyantlabs/sftptogo-docs/actions/workflows/deploy.yml/badge.svg)](https://github.com/crazyantlabs/sftptogo-docs/actions/workflows/deploy.yml)

# Introduction

This website is built using [Docusaurus](https://docusaurus.io/), a modern static website generator.

### Installation

```
$ yarn
```

### Local Development

```
$ yarn start
```

This command starts a local development server and opens up a browser window. Most changes are reflected live without having to restart the server.

### Build

```
$ yarn build
```

This command generates static content into the `build` directory and can be served using any static contents hosting service.

Like `yarn start`, it reads `URL`, `BASE_PATH`, `SEGMENT_WRITE_KEY` and the `ALGOLIASEARCH_*` variables from the environment or a `.env` file (see `.env.example`). Any non-empty value works locally; CI builds with `URL=https://sftptogo.com`, `BASE_PATH=docs/` and placeholders for the rest.

### API reference

The API reference at `/docs/api/` is generated from the bundled OpenAPI spec of the Management API, `static/openapi/management.yaml`, every time the site is built: `yarn build` and `yarn start` run `yarn gen-api-docs` first. The generated pages in `api/` are not committed (`.gitignore` lists them) and are never edited by hand: to change one, fix the spec. To update the reference:

1. Bundle the spec in the api repo (`npm run openapi-bundle`), then copy the bundle in with `node scripts/filter-api-spec.js <path to the bundle>`. It writes `static/openapi/management.yaml` without the sections not published yet (`UNPUBLISHED_TAGS` in `scripts/api-reference.js`): their operations and tags, the components nothing else uses, and the error ids only they return. Everything else stays as the bundler wrote it. `yarn test` fails if the committed spec still has one of those sections.
2. Commit the spec. To look at the pages first, run `yarn start`, or `yarn gen-api-docs` on its own (it needs the same environment as `yarn build`).

`yarn gen-api-docs` renders the introduction with `scripts/api-info-page.mustache` (served at `/docs/api/introduction`, ending with links to Authentication, Errors and Pagination) and operation pages through `scripts/api-page-markdown.js`, which adds a box with a link to the pricing page when an operation has an `x-plan` extension in the spec, points list operations at Pagination, and ends each page with a link to Errors. It then runs `scripts/postprocess-api-docs.js`, which points each operation's Authorization box at the Authentication page, empties the request panel's pre-filled example values (so nothing is sent unless the reader types it), and strips Markdown from page descriptions. At build time, `plugins/api-markdown` writes a Markdown copy of every API page, served at `<page URL>.md` (for example `/docs/api/list-credentials.md`), from the same sources. `api/authentication.mdx`, `api/errors.mdx` and `api/pagination.mdx` are written by hand, committed, and survive regeneration (the generation step fails if one is missing or named like generated output); `sidebarsApi.js` places them after the introduction.

### Deployment

This site is deployed when merged to upstream main branch using GitHub actions.
