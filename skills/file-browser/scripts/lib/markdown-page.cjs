// Composes the novel-theme markdown viewer page.

const fs = require('fs');
const path = require('path');

const { renderMarkdownFile, renderTOCHtml } = require('./markdown-renderer.cjs');
const { generateNavSidebar, generateNavFooter, detectPlan, getNavigationContext } = require('./plan-navigator.cjs');
const { renderSidebar } = require('./sidebar.cjs');
const { withRoot, ROOT_PERSIST_HEAD_SCRIPT } = require('./url-helpers.cjs');

function renderMarkdownPage(filePath, assetsDir, opts = {}) {
  const treeRoot = opts.sidebar && opts.sidebar.treeRoot;
  const { html, toc, frontmatter, title } = renderMarkdownFile(filePath, { root: treeRoot });
  const tocHtml = renderTOCHtml(toc);
  const navSidebar = generateNavSidebar(filePath, { root: treeRoot });
  const navFooter = generateNavFooter(filePath, { root: treeRoot });
  const planInfo = detectPlan(filePath);
  const navContext = getNavigationContext(filePath);

  const templatePath = path.join(assetsDir, 'template.html');
  let template = fs.readFileSync(templatePath, 'utf8');

  const parentDir = path.dirname(filePath);
  const backHref = withRoot(`/browse?dir=${encodeURIComponent(parentDir)}`, treeRoot);
  const backButton = `
    <a href="${backHref}" class="icon-btn back-btn" title="Back to folder">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M19 12H5M12 19l-7-7 7-7"/>
      </svg>
    </a>`;

  let headerNav = '';
  if (navContext.prev || navContext.next) {
    const prevBtn = navContext.prev && fs.existsSync(navContext.prev.file)
      ? `<a href="${withRoot(`/view?file=${encodeURIComponent(navContext.prev.file)}`, treeRoot)}" class="header-nav-btn prev" title="${navContext.prev.name}">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 18l-6-6 6-6"/></svg>
          <span>Prev</span>
        </a>`
      : '';
    const nextBtn = navContext.next && fs.existsSync(navContext.next.file)
      ? `<a href="${withRoot(`/view?file=${encodeURIComponent(navContext.next.file)}`, treeRoot)}" class="header-nav-btn next" title="${navContext.next.name}">
          <span>Next</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18l6-6-6-6"/></svg>
        </a>`
      : '';
    headerNav = `<div class="header-nav">${prevBtn}${nextBtn}</div>`;
  }

  const fbSidebar = opts.sidebar ? renderSidebar(opts.sidebar) : '';
  const bodyClasses = [
    planInfo.isPlan ? 'has-plan' : '',
    'markdown',
    fbSidebar ? 'has-fb-sidebar' : ''
  ].filter(Boolean).join(' ');

  if (fbSidebar) {
    template = template
      .replace('</head>', () => `  ${ROOT_PERSIST_HEAD_SCRIPT}\n  <link rel="stylesheet" href="/assets/sidebar.css" />\n</head>`)
      .replace(/<body[^>]*>/, (tag) => `${tag}\n  ${fbSidebar}`);
  }

  const values = {
    title,
    toc: tocHtml,
    'nav-sidebar': navSidebar,
    'nav-footer': navFooter,
    content: html,
    'has-plan': bodyClasses,
    frontmatter: JSON.stringify(frontmatter || {}).replace(/</g, '\\u003c'),
    'back-button': backButton,
    'header-nav': headerNav
  };
  // Nonces first, then one pass: document text is never scanned again, so it cannot pick up a nonce.
  return template
    .replace(/<script/g, `<script nonce="${opts.nonce}"`)
    .replace(/\{\{([\w-]+)\}\}/g, (_, key) => values[key]);
}

const MARKDOWN_EXTS = new Set(['.md', '.markdown', '.mdx']);

function isMarkdown(filePath) {
  return MARKDOWN_EXTS.has(path.extname(filePath).toLowerCase());
}

module.exports = {
  renderMarkdownPage,
  isMarkdown,
  MARKDOWN_EXTS
};
