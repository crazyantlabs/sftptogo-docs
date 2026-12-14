// @ts-check
// Note: type annotations allow type checking and IDEs autocompletion
// If you are using dotenv (https://www.npmjs.com/package/dotenv)
require('dotenv').config();

const path = require('path')
const { createApiPageMDWithPlan, createInfoPageMDWithLinks } = require('./scripts/api-page-markdown');
const { API_DOCS_ID, API_DIR, API_ROUTE, INTRODUCTION_SLUG, SPEC_PATH } = require('./scripts/api-reference');

import { themes as prismThemes } from "prism-react-renderer";

const url = process.env.URL ?? '';
// Dracula's colours on the dark palette's raised surface (#191919) instead of
// its purple #282a36, with comments lifted from #6272a4 (3.7:1) to 5.8:1.
const darkCodeTheme = {
  ...prismThemes.dracula,
  plain: {...prismThemes.dracula.plain, backgroundColor: '#191919'},
  styles: prismThemes.dracula.styles.map((style) =>
    style.types.includes('comment')
      ? {...style, style: {...style.style, color: '#8892bf'}}
      : style,
  ),
};

const baseUrl = path.join('/', process.env.BASE_PATH ?? '');

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'SFTP To Go Documentation',
  titleDelimiter: ':',
  tagline: 'Explore our guides and examples to integrate SFTP To Go.',
  url,
  baseUrl,
  onBrokenLinks: 'throw',
  markdown: {
    hooks: {
      // Moved from the top-level `onBrokenMarkdownLinks` option, deprecated in
      // Docusaurus v3 and removed in v4.
      onBrokenMarkdownLinks: 'throw',
    },
  },
  favicon: '/img/favicon-96x96.png',
  organizationName: 'crazyantlabs',
  projectName: 'sftptogo-docs',
  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          path: 'docs',
          routeBasePath: '/',
          sidebarPath: require.resolve('./sidebars.js'),
          // Please change this to your repo.
          editUrl: 'https://github.com/crazyantlabs/sftptogo-docs/tree/main/',
          showLastUpdateTime: false
        },
        theme: {
          customCss: require.resolve('./src/css/custom.css'),
        },
        sitemap: {
          changefreq: 'weekly',
          priority: 0.5,
        },
      }),
      
    ]
  ],
  themes: ['docusaurus-theme-openapi-docs'],
  plugins: [
    'docusaurus-plugin-sass',
    // The API reference at /docs/api/: MDX generated into api/ from the spec in
    // static/openapi/ by `yarn gen-api-docs`. A docs instance of its own, so the
    // guides keep the standard page layout. Its folder sits outside docs/
    // because the guides instance compiles every MDX file under docs/.
    [
      '@docusaurus/plugin-content-docs',
      {
        id: API_DOCS_ID,
        path: API_DIR,
        routeBasePath: API_ROUTE,
        sidebarPath: require.resolve('./sidebarsApi.js'),
        docItemComponent: '@theme/ApiItem',
      },
    ],
    [
      'docusaurus-plugin-openapi-docs',
      {
        id: 'openapi',
        docsPluginId: API_DOCS_ID,
        config: {
          management: {
            specPath: SPEC_PATH,
            outputDir: API_DIR,
            // The introduction's template: the plugin's own, served at /docs/api/introduction.
            infoTemplate: path.join(__dirname, 'scripts/api-info-page.mustache'),
            // Operation pages get plan boxes and links; the introduction ends with links.
            markdownGenerators: {
              createApiPageMD: createApiPageMDWithPlan,
              createInfoPageMD: createInfoPageMDWithLinks,
            },
            sidebarOptions: {
              groupPathsBy: 'tag',
              categoryLinkSource: 'tag',
            },
          },
        },
      },
    ],
    // /docs/api/ has no page of its own: send it to the API introduction. The
    // plugin writes a static redirect page, so it works on any static hosting.
    [
      '@docusaurus/plugin-client-redirects',
      {
        redirects: [{ from: `/${API_ROUTE}`, to: `/${API_ROUTE}/${INTRODUCTION_SLUG}` }],
      },
    ],
    // Writes a Markdown copy of each API page next to it (<page>.md) at build time.
    './plugins/api-markdown',
    [
      'docusaurus-plugin-segment',
      {
        apiKey: process.env.SEGMENT_WRITE_KEY,
        page: {
          category: 'Docs',
        },
        // analytics.load() is called by ./plugins/segment-consent once Ketch reports consent.
        load: false,
      },
    ],
    // Must stay after docusaurus-plugin-segment: its tags go after the snippet.
    [
      './plugins/segment-consent',
      {
        writeKey: process.env.SEGMENT_WRITE_KEY,
      },
    ],
  ],
  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      // Uncomment when Algolia Docsearch is approved
      algolia: {
        // The application ID provided by Algolia
        appId: process.env.ALGOLIASEARCH_APPLICATION_ID,
        // Public API key: it is safe to commit it
        apiKey: process.env.ALGOLIASEARCH_API_KEY,
        // Index name
        indexName: process.env.ALGOLIASEARCH_INDEX_NAME,
        // Optional: see doc section below
        contextualSearch: true,
      },
      navbar: {
        hideOnScroll: true,
        title: 'SFTP To Go',
        logo: {
          alt: 'SFTP To Go Logo',
          src: '/img/logo.svg',
          srcDark: '/img/logo.svg',
          href: `${url}`,
        },
        items: [
          {
            type: 'doc',
            docId: 'overview',
            position: 'left',
            label: 'Docs',
          },
          {
            // The API reference's own docs instance: links to its first page
            // and is active on every /docs/api/ page.
            type: 'docSidebar',
            docsPluginId: API_DOCS_ID,
            sidebarId: 'apiSidebar',
            label: 'API',
            position: 'left',
          },
          {to: `${url}/blog/`, label: 'Blog', position: 'left'},
          {
            href: 'https://github.com/crazyantlabs/sftptogo-docs',
            position: 'right',
            className: 'header-github-link',
            'aria-label': 'GitHub repository',
          },
          // A visitor signed in to the dashboard sees one Dashboard link
          // instead of these two (src/theme/NavbarItem/SignedInSwapNavbarItem.js).
          {
            type: 'custom-signedInSwap',
            whenSignedIn: 'hide',
            to: `${url}/auth/login`,
            position: 'right',
            label: 'Sign in',
            className: 'nav-link',
          },
          {
            type: 'custom-signedInSwap',
            whenSignedIn: 'dashboard',
            dashboardBaseUrl: url,
            to: `${url}/register`,
            position: 'right',
            label: 'Free trial',
            className: 'nav-link cta-link',
          },
        ],
      },
      footer: {
          links: [
              {
                  label: 'Terms',
                  href: `${url}/terms-of-service`,
              },{
                  label: 'Privacy',
                  href: `${url}/privacy`,
              },{
                  label: 'Security',
                  href: `${url}/security`,
              },{
                  label: 'Status',
                  href: 'https://status.crazyantlabs.com/',
              },{
                  label: 'Docs',
                  href: '/',
              },{
                  label: 'Contact us',
                  href: 'mailto:support@crazyantlabs.com',
              },{
                  label: 'Integrations',
                  href: `${url}/integrations/`,
              },{
                  label: 'Pricing',
                  href: `${url}/pricing`,
              },{
                  label: 'Blog',
                  href: `${url}/blog/`,
              },{
                  label: 'About',
                  href: `${url}/about`,
              },
          ],
          copyright: `© ${new Date().getFullYear()} <a class="footer__link-item" href="https://crazyantlabs.com">Crazy Ant Labs</a>`,
      },
      prism: {
          theme: prismThemes.github,
          darkTheme: darkCodeTheme,
          additionalLanguages: ['bash'],
      },
      // API reference pages: code sample languages, and never store a token
      // typed into the request panel in the browser.
      languageTabs: [
        { highlight: 'bash', language: 'curl', logoClass: 'curl' },
        { highlight: 'javascript', language: 'nodejs', logoClass: 'nodejs' },
        { highlight: 'python', language: 'python', logoClass: 'python' },
        { highlight: 'go', language: 'go', logoClass: 'go' },
      ],
      api: {
        authPersistence: false,
      },
      docs: {
        sidebar: {
          hideable: false,
        }
      },
      colorMode: {
        defaultMode: 'dark',
        disableSwitch: false,
        respectPrefersColorScheme: true,
      },
      image: 'img/logo.svg',
    }),
};

module.exports = config;
