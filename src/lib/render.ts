import { assetUrl, resolveImage } from './assets';
import { renderIcon } from './icons';
import { SITE_JS } from './siteJs';
import { buildFontFaceCss, buildSiteCss, normalizeTheme } from './siteCss';
import type { Block, Page, Project } from './types';
import { escapeAttr, escapeHtml, lines, paragraphsToHtml, textToHtml } from './utils';

export type LinkMode = 'preview' | 'export';
export type BridgeMode = 'editor' | 'preview' | 'none';

const str = (value: unknown): string => (value == null ? '' : String(value));
const arr = <T = Record<string, unknown>>(value: unknown): T[] => (Array.isArray(value) ? (value as T[]) : []);

/* ------------------------------------------------------------------ */
/* Links                                                               */
/* ------------------------------------------------------------------ */

export interface ResolvedLink {
  href: string;
  attrs: string;
  pageSlug?: string;
  missing: boolean;
  placeholder: boolean;
  external: boolean;
  kind: 'page' | 'anchor' | 'external' | 'email' | 'phone' | 'placeholder' | 'missing';
}

export function findPageBySlug(project: Project, slug: string): Page | null {
  const clean = slug.trim().toLowerCase();
  if (!clean) return null;
  if (clean === 'home') return project.pages[0] ?? null;
  return project.pages.find((p) => p.slug.toLowerCase() === clean) ?? null;
}

/** File name of a page inside the exported static site. */
export function pageFileName(project: Project, page: Page): string {
  if (project.pages[0]?.id === page.id) return 'index.html';
  return `${page.slug || 'page'}.html`;
}

export function pageHref(project: Project, page: Page, mode: LinkMode): string {
  return mode === 'export' ? pageFileName(project, page) : `#page-${page.slug}`;
}

export function resolveLink(rawInput: unknown, project: Project, mode: LinkMode): ResolvedLink {
  const raw = str(rawInput).trim();
  if (!raw || raw === '#') {
    return { href: '#', attrs: '', missing: false, placeholder: true, external: false, kind: 'placeholder' };
  }
  if (raw.toLowerCase().startsWith('page:')) {
    const slug = raw.slice(5).trim().toLowerCase();
    const target = findPageBySlug(project, slug);
    if (!target) {
      return { href: '#', attrs: '', pageSlug: slug, missing: true, placeholder: false, external: false, kind: 'missing' };
    }
    const href = pageHref(project, target, mode);
    const attrs = mode === 'preview' ? ` data-nx-page="${escapeAttr(target.slug)}"` : '';
    return { href: escapeAttr(href), attrs, pageSlug: target.slug, missing: false, placeholder: false, external: false, kind: 'page' };
  }
  if (raw.startsWith('#')) {
    return { href: escapeAttr(raw), attrs: '', missing: false, placeholder: false, external: false, kind: 'anchor' };
  }
  let candidate = raw;
  if (/^www\./i.test(candidate)) candidate = `https://${candidate}`;
  if (/^https?:\/\//i.test(candidate)) {
    return {
      href: escapeAttr(candidate),
      attrs: ' target="_blank" rel="noopener noreferrer"',
      missing: false,
      placeholder: false,
      external: true,
      kind: 'external',
    };
  }
  if (/^mailto:/i.test(raw)) {
    return { href: escapeAttr(raw), attrs: '', missing: false, placeholder: false, external: false, kind: 'email' };
  }
  if (/^tel:/i.test(raw)) {
    return { href: escapeAttr(raw.replace(/\s+/g, '')), attrs: '', missing: false, placeholder: false, external: false, kind: 'phone' };
  }
  return { href: '#', attrs: '', missing: true, placeholder: false, external: false, kind: 'missing' };
}

/* ------------------------------------------------------------------ */
/* Shared chrome                                                       */
/* ------------------------------------------------------------------ */

const BRAND_MARK = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 18V6l12 12V6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="18" cy="6" r="1.9" fill="currentColor"/></svg>`;
const CHECK_ICON = renderIcon('check', 13, 2.4);

function faviconDataUri(project: Project): string {
  const t = normalizeTheme(project.theme);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="${t.colors.bg}"/><path d="M18 46V18l28 28V18" fill="none" stroke="${t.colors.primary}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="46" cy="18" r="5" fill="${t.colors.accent}"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

function renderHeader(project: Project, page: Page, mode: LinkMode): string {
  const brand = project.settings.brandName.trim() || 'NEXUS';
  const home = project.pages[0] ?? page;
  const homeLink = resolveLink(`page:${home.slug}`, project, mode);
  const links = project.pages
    .map((p) => {
      const link = resolveLink(`page:${p.slug}`, project, mode);
      const current = p.id === page.id ? ' aria-current="page"' : '';
      return `<li><a class="nx-nav-link" href="${link.href}"${link.attrs}${current}>${escapeHtml(p.name)}</a></li>`;
    })
    .join('');
  const ctaLabel = project.settings.navCtaLabel.trim();
  let cta = '';
  if (ctaLabel) {
    const link = resolveLink(project.settings.navCtaHref, project, mode);
    cta = `<a class="nx-btn nx-btn-primary nx-btn-sm nx-nav-cta" href="${link.href}"${link.attrs}>${escapeHtml(ctaLabel)}</a>`;
  }
  return `<a class="nx-skip-link" href="#nx-main">Skip to content</a>
<header class="nx-header">
  <div class="nx-header-inner">
    <a class="nx-brand" href="${homeLink.href}"${homeLink.attrs} aria-label="${escapeAttr(brand)} — home">
      <span class="nx-brand-mark">${BRAND_MARK}</span><span>${escapeHtml(brand)}</span>
    </a>
    <button class="nx-nav-toggle" type="button" aria-expanded="false" aria-controls="nx-nav" aria-label="Open navigation menu">
      <span class="nx-icon-menu">${renderIcon('menu', 22)}</span>
      <span class="nx-icon-close">${renderIcon('x', 22)}</span>
    </button>
    <nav class="nx-nav" id="nx-nav" aria-label="Primary">
      <ul class="nx-nav-links">${links}</ul>
      ${cta}
    </nav>
  </div>
</header>`;
}

function renderFooter(project: Project, page: Page, mode: LinkMode): string {
  const brand = project.settings.brandName.trim() || 'NEXUS';
  const home = project.pages[0] ?? page;
  const homeLink = resolveLink(`page:${home.slug}`, project, mode);
  const links = project.pages
    .map((p) => {
      const link = resolveLink(`page:${p.slug}`, project, mode);
      const current = p.id === page.id ? ' aria-current="page"' : '';
      return `<li><a href="${link.href}"${link.attrs}${current}>${escapeHtml(p.name)}</a></li>`;
    })
    .join('');
  const footerText = project.settings.footerText.trim();
  const email = project.settings.footerEmail.trim();
  const year = new Date().getFullYear();
  const note = project.settings.footerNote.trim() || `© ${year} ${brand}. All rights reserved.`;
  return `<footer class="nx-footer">
  <div class="nx-container">
    <div class="nx-footer-grid">
      <div>
        <a class="nx-brand" href="${homeLink.href}"${homeLink.attrs} aria-label="${escapeAttr(brand)} — home">
          <span class="nx-brand-mark">${BRAND_MARK}</span><span>${escapeHtml(brand)}</span>
        </a>
        ${footerText ? `<p class="nx-footer-text">${escapeHtml(footerText)}</p>` : ''}
        ${email ? `<a class="nx-footer-email" href="mailto:${escapeAttr(email)}">${escapeHtml(email)}</a>` : ''}
      </div>
      <div>
        <p class="nx-footer-nav-title">Explore</p>
        <ul class="nx-footer-links">${links}</ul>
      </div>
    </div>
    <div class="nx-footer-bottom">
      <span>${escapeHtml(note)}</span>
      <a href="#nx-top">Back to top ↑</a>
    </div>
  </div>
</footer>`;
}

/* ------------------------------------------------------------------ */
/* Block renderers                                                     */
/* ------------------------------------------------------------------ */

function ed(editable: boolean, path: string): string {
  return editable ? ` data-nx-edit="${escapeAttr(path)}"` : '';
}

function sectionHead(props: Record<string, unknown>, editable: boolean): string {
  const eyebrow = str(props.eyebrow).trim();
  const title = str(props.title).trim();
  const subtitle = str(props.subtitle).trim();
  if (!eyebrow && !title && !subtitle) return '';
  return `<div class="nx-section-head">
    ${eyebrow ? `<p class="nx-eyebrow"${ed(editable, 'eyebrow')}>${escapeHtml(eyebrow)}</p>` : ''}
    ${title ? `<h2 class="nx-section-title"${ed(editable, 'title')}>${textToHtml(title)}</h2>` : ''}
    ${subtitle ? `<p class="nx-lead nx-muted"${ed(editable, 'subtitle')}>${textToHtml(subtitle)}</p>` : ''}
  </div>`;
}

function actionButtons(
  primaryLabel: string,
  primaryHref: string,
  secondaryLabel: string,
  secondaryHref: string,
  project: Project,
  mode: LinkMode,
  editable: boolean,
): string {
  const buttons: string[] = [];
  if (primaryLabel.trim()) {
    const link = resolveLink(primaryHref, project, mode);
    buttons.push(`<a class="nx-btn nx-btn-primary" href="${link.href}"${link.attrs}${ed(editable, 'primaryLabel')}>${escapeHtml(primaryLabel.trim())}</a>`);
  }
  if (secondaryLabel.trim()) {
    const link = resolveLink(secondaryHref, project, mode);
    buttons.push(`<a class="nx-btn nx-btn-outline" href="${link.href}"${link.attrs}${ed(editable, 'secondaryLabel')}>${escapeHtml(secondaryLabel.trim())}</a>`);
  }
  return buttons.length ? `<div class="nx-actions">${buttons.join('')}</div>` : '';
}

function renderHero(block: Block, project: Project, mode: LinkMode, editable: boolean): string {
  const p = block.props;
  const layout = p.layout === 'centered' ? 'centered' : 'split';
  const eyebrow = str(p.eyebrow).trim();
  const title = str(p.title).trim();
  const subtitle = str(p.subtitle).trim();
  const note = str(p.note).trim();
  const image = resolveImage(p.image);
  const alt = str(p.imageAlt).trim() || title || 'Hero visual';
  const copy = `<div class="nx-hero-copy">
    ${eyebrow ? `<p class="nx-eyebrow"${ed(editable, 'eyebrow')}>${escapeHtml(eyebrow)}</p>` : ''}
    ${title ? `<h1 class="nx-hero-title"${ed(editable, 'title')}>${textToHtml(title)}</h1>` : ''}
    ${subtitle ? `<p class="nx-lead nx-hero-subtitle nx-muted"${ed(editable, 'subtitle')}>${textToHtml(subtitle)}</p>` : ''}
    ${actionButtons(str(p.primaryLabel), str(p.primaryHref), str(p.secondaryLabel), str(p.secondaryHref), project, mode, editable)}
    ${note ? `<p class="nx-hero-note">${CHECK_ICON}<span${ed(editable, 'note')}>${escapeHtml(note)}</span></p>` : ''}
  </div>`;
  if (layout === 'centered') {
    const visual = image
      ? `<div class="nx-hero-visual"><img src="${escapeAttr(image)}" alt="${escapeAttr(alt)}" loading="lazy" decoding="async" /></div>`
      : '';
    return `<div class="nx-container"><div class="nx-hero-centered">${copy}${visual}</div></div>`;
  }
  const visual = image
    ? `<div class="nx-hero-visual"><img src="${escapeAttr(image)}" alt="${escapeAttr(alt)}" fetchpriority="high" decoding="async" /></div>`
    : '';
  return `<div class="nx-container"><div class="nx-hero-grid${image ? '' : ' nx-hero-no-media'}">${copy}${visual}</div></div>`;
}

function renderFeatures(block: Block, editable: boolean): string {
  const p = block.props;
  const cols = Math.min(4, Math.max(2, Number(p.columns) || 3));
  const items = arr<Record<string, unknown>>(p.items);
  const cards = items
    .map((item, i) => {
      const icon = renderIcon(str(item.icon) || 'sparkles', 22);
      const title = str(item.title).trim();
      const text = str(item.text).trim();
      return `<article class="nx-feature-card">
        <span class="nx-icon-box">${icon}</span>
        ${title ? `<h3 class="nx-feature-title"${ed(editable, `items.${i}.title`)}>${escapeHtml(title)}</h3>` : ''}
        ${text ? `<p class="nx-feature-text nx-muted"${ed(editable, `items.${i}.text`)}>${textToHtml(text)}</p>` : ''}
      </article>`;
    })
    .join('');
  return `<div class="nx-container">${sectionHead(p, editable)}<div class="nx-features-grid nx-cols-${cols}">${cards}</div></div>`;
}

function renderSplit(block: Block, project: Project, mode: LinkMode, editable: boolean): string {
  const p = block.props;
  const eyebrow = str(p.eyebrow).trim();
  const title = str(p.title).trim();
  const body = str(p.body).trim();
  const bullets = lines(p.bullets);
  const ctaLabel = str(p.ctaLabel).trim();
  const image = resolveImage(p.image);
  const alt = str(p.imageAlt).trim() || title || 'Feature visual';
  const position = p.imagePosition === 'left' ? 'left' : 'right';
  const ctaLink = resolveLink(p.ctaHref, project, mode);
  const copy = `<div class="nx-split-copy">
    ${eyebrow ? `<p class="nx-eyebrow"${ed(editable, 'eyebrow')}>${escapeHtml(eyebrow)}</p>` : ''}
    ${title ? `<h2 class="nx-section-title"${ed(editable, 'title')}>${textToHtml(title)}</h2>` : ''}
    ${body ? `<p class="nx-split-body nx-muted"${ed(editable, 'body')}>${textToHtml(body)}</p>` : ''}
    ${bullets.length ? `<ul class="nx-checklist">${bullets.map((b) => `<li><span class="nx-check">${CHECK_ICON}</span><span>${escapeHtml(b)}</span></li>`).join('')}</ul>` : ''}
    ${ctaLabel ? `<div class="nx-actions"><a class="nx-btn nx-btn-primary" href="${ctaLink.href}"${ctaLink.attrs}${ed(editable, 'ctaLabel')}>${escapeHtml(ctaLabel)}</a></div>` : ''}
  </div>`;
  const media = image
    ? `<div class="nx-split-media"><img src="${escapeAttr(image)}" alt="${escapeAttr(alt)}" loading="lazy" decoding="async" /></div>`
    : '';
  return `<div class="nx-container"><div class="nx-split-grid${image ? '' : ' nx-split-no-media'}${position === 'left' ? ' nx-split-image-left' : ''}">${copy}${media}</div></div>`;
}

function renderStats(block: Block, editable: boolean): string {
  const items = arr<Record<string, unknown>>(block.props.items);
  const cells = items
    .map((item, i) => `<div class="nx-stat">
      <p class="nx-stat-value"${ed(editable, `items.${i}.value`)}>${escapeHtml(str(item.value))}</p>
      <p class="nx-stat-label nx-muted"${ed(editable, `items.${i}.label`)}>${escapeHtml(str(item.label))}</p>
    </div>`)
    .join('');
  return `<div class="nx-container"><div class="nx-stats-grid">${cells}</div></div>`;
}

function renderGallery(block: Block, editable: boolean): string {
  const p = block.props;
  const cols = p.columns === '2' || Number(p.columns) === 2 ? 2 : 3;
  const items = arr<Record<string, unknown>>(p.items);
  const figures = items
    .map((item, i) => {
      const image = resolveImage(item.image) || assetUrl('aurora');
      const title = str(item.title).trim();
      const tag = str(item.tag).trim();
      const alt = title || 'Gallery image';
      return `<figure class="nx-gallery-item">
        <div class="nx-gallery-media"><img src="${escapeAttr(image)}" alt="${escapeAttr(alt)}" loading="lazy" decoding="async" /></div>
        ${title || tag ? `<figcaption class="nx-gallery-caption">${title ? `<span class="nx-gallery-title"${ed(editable, `items.${i}.title`)}>${escapeHtml(title)}</span>` : ''}${tag ? `<span class="nx-gallery-tag"${ed(editable, `items.${i}.tag`)}>${escapeHtml(tag)}</span>` : ''}</figcaption>` : ''}
      </figure>`;
    })
    .join('');
  return `<div class="nx-container">${sectionHead(p, editable)}<div class="nx-gallery-grid nx-cols-${cols}">${figures}</div></div>`;
}

function renderPricing(block: Block, project: Project, mode: LinkMode, editable: boolean): string {
  const p = block.props;
  const tiers = arr<Record<string, unknown>>(p.tiers);
  const cols = Math.max(1, Math.min(4, tiers.length || 3));
  const cards = tiers
    .map((tier, i) => {
      const featured = Boolean(tier.featured);
      const features = lines(tier.features);
      const ctaLabel = str(tier.ctaLabel).trim();
      const ctaLink = resolveLink(tier.ctaHref, project, mode);
      const period = str(tier.period).trim();
      return `<article class="nx-pricing-card${featured ? ' nx-featured' : ''}">
        ${featured ? '<span class="nx-plan-badge">Most popular</span>' : ''}
        <p class="nx-plan-name"${ed(editable, `tiers.${i}.name`)}>${escapeHtml(str(tier.name))}</p>
        <div class="nx-plan-price">
          <span class="nx-plan-amount"${ed(editable, `tiers.${i}.price`)}>${escapeHtml(str(tier.price))}</span>
          ${period ? `<span class="nx-plan-period nx-muted"${ed(editable, `tiers.${i}.period`)}>${escapeHtml(period)}</span>` : ''}
        </div>
        ${str(tier.description).trim() ? `<p class="nx-plan-desc nx-muted"${ed(editable, `tiers.${i}.description`)}>${escapeHtml(str(tier.description))}</p>` : ''}
        ${features.length ? `<ul class="nx-plan-features">${features.map((f) => `<li><span class="nx-check">${CHECK_ICON}</span><span>${escapeHtml(f)}</span></li>`).join('')}</ul>` : '<div style="flex:1"></div>'}
        ${ctaLabel ? `<a class="nx-btn ${featured ? 'nx-btn-primary' : 'nx-btn-outline'}" href="${ctaLink.href}"${ctaLink.attrs}${ed(editable, `tiers.${i}.ctaLabel`)}>${escapeHtml(ctaLabel)}</a>` : ''}
      </article>`;
    })
    .join('');
  return `<div class="nx-container">${sectionHead(p, editable)}<div class="nx-pricing-grid" style="--nx-tier-cols:${cols}" data-cols="${cols}">${cards}</div></div>`;
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'NX';
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

function renderTestimonials(block: Block, editable: boolean): string {
  const p = block.props;
  const items = arr<Record<string, unknown>>(p.items);
  const count = items.length || 1;
  const cols = count === 1 ? 1 : count === 2 || count === 4 ? 2 : 3;
  const cards = items
    .map((item, i) => {
      const avatar = resolveImage(item.avatar);
      const name = str(item.name).trim();
      const role = str(item.role).trim();
      const quote = str(item.quote).trim();
      const person = `<div class="nx-quote-person">
        ${avatar ? `<img class="nx-avatar" src="${escapeAttr(avatar)}" alt="${escapeAttr(name || 'Customer')}" loading="lazy" decoding="async" />` : `<span class="nx-avatar-initials" aria-hidden="true">${escapeHtml(initials(name))}</span>`}
        <div>
          <p class="nx-quote-name"${ed(editable, `items.${i}.name`)}>${escapeHtml(name)}</p>
          ${role ? `<p class="nx-quote-role nx-muted"${ed(editable, `items.${i}.role`)}>${escapeHtml(role)}</p>` : ''}
        </div>
      </div>`;
      return `<figure class="nx-quote-card">
        <span class="nx-quote-mark">${renderIcon('quote', 30)}</span>
        <blockquote class="nx-quote-text"${ed(editable, `items.${i}.quote`)}>${escapeHtml(quote)}</blockquote>
        ${person}
      </figure>`;
    })
    .join('');
  return `<div class="nx-container">${sectionHead(p, editable)}<div class="nx-testimonials-grid nx-cols-${cols}">${cards}</div></div>`;
}

function renderFaq(block: Block, editable: boolean): string {
  const p = block.props;
  const items = arr<Record<string, unknown>>(p.items);
  const rows = items
    .map(
      (item, i) => `<details class="nx-faq-item"${i === 0 ? ' open' : ''}>
        <summary><span>${escapeHtml(str(item.question))}</span><span class="nx-faq-icon">${renderIcon('plus', 14, 2.2)}</span></summary>
        <div class="nx-faq-answer nx-muted">${textToHtml(str(item.answer))}</div>
      </details>`,
    )
    .join('');
  return `<div class="nx-container">${sectionHead(p, editable)}<div class="nx-faq-list">${rows}</div></div>`;
}

function renderCta(block: Block, project: Project, mode: LinkMode, editable: boolean): string {
  const p = block.props;
  const eyebrow = str(p.eyebrow).trim();
  const title = str(p.title).trim();
  const text = str(p.text).trim();
  return `<div class="nx-container"><div class="nx-cta-inner">
    ${eyebrow ? `<p class="nx-eyebrow"${ed(editable, 'eyebrow')}>${escapeHtml(eyebrow)}</p>` : ''}
    ${title ? `<h2 class="nx-cta-title"${ed(editable, 'title')}>${textToHtml(title)}</h2>` : ''}
    ${text ? `<p class="nx-cta-text nx-muted"${ed(editable, 'text')}>${textToHtml(text)}</p>` : ''}
    ${actionButtons(str(p.primaryLabel), str(p.primaryHref), str(p.secondaryLabel), str(p.secondaryHref), project, mode, editable)}
  </div></div>`;
}

function renderContact(block: Block, editable: boolean): string {
  const p = block.props;
  const eyebrow = str(p.eyebrow).trim();
  const title = str(p.title).trim();
  const text = str(p.text).trim();
  const email = str(p.email).trim();
  const phone = str(p.phone).trim();
  const address = str(p.address).trim();
  const hours = str(p.hours).trim();
  const formTitle = str(p.formTitle).trim() || 'Send a message';
  const buttonLabel = str(p.formButtonLabel).trim() || 'Send message';
  const formNote = str(p.formNote).trim();
  const endpoint = str(p.formEndpoint).trim();
  const fid = block.id.replace(/[^a-zA-Z0-9_-]/g, '');

  const items: string[] = [];
  if (email) {
    items.push(`<li class="nx-contact-item"><span class="nx-icon-box">${renderIcon('mail', 19)}</span><div><span class="nx-contact-label">Email</span><a class="nx-contact-value" href="mailto:${escapeAttr(email)}">${escapeHtml(email)}</a></div></li>`);
  }
  if (phone) {
    items.push(`<li class="nx-contact-item"><span class="nx-icon-box">${renderIcon('phone', 19)}</span><div><span class="nx-contact-label">Phone</span><a class="nx-contact-value" href="tel:${escapeAttr(phone.replace(/[^+\d]/g, ''))}">${escapeHtml(phone)}</a></div></li>`);
  }
  if (address) {
    items.push(`<li class="nx-contact-item"><span class="nx-icon-box">${renderIcon('pin', 19)}</span><div><span class="nx-contact-label">Studio</span><span class="nx-contact-value">${escapeHtml(address)}</span></div></li>`);
  }
  if (hours) {
    items.push(`<li class="nx-contact-item"><span class="nx-icon-box">${renderIcon('clock', 19)}</span><div><span class="nx-contact-label">Hours</span><span class="nx-contact-value">${escapeHtml(hours)}</span></div></li>`);
  }

  return `<div class="nx-container"><div class="nx-contact-grid">
    <div class="nx-contact-copy">
      ${eyebrow ? `<p class="nx-eyebrow"${ed(editable, 'eyebrow')}>${escapeHtml(eyebrow)}</p>` : ''}
      ${title ? `<h2 class="nx-section-title"${ed(editable, 'title')}>${textToHtml(title)}</h2>` : ''}
      ${text ? `<p class="nx-contact-text nx-muted"${ed(editable, 'text')}>${textToHtml(text)}</p>` : ''}
      ${items.length ? `<ul class="nx-contact-list">${items.join('')}</ul>` : ''}
    </div>
    <form class="nx-form-card" data-nx-form data-email="${escapeAttr(email)}" data-endpoint="${escapeAttr(endpoint)}" novalidate>
      <h3 class="nx-form-title">${escapeHtml(formTitle)}</h3>
      <div class="nx-form-row">
        <div class="nx-field">
          <label for="nx-${fid}-name">Name</label>
          <input class="nx-input" id="nx-${fid}-name" name="name" type="text" autocomplete="name" placeholder="Your name" required />
        </div>
        <div class="nx-field">
          <label for="nx-${fid}-email">Email</label>
          <input class="nx-input" id="nx-${fid}-email" name="email" type="email" autocomplete="email" placeholder="you@example.com" required />
        </div>
      </div>
      <div class="nx-field">
        <label for="nx-${fid}-message">Message</label>
        <textarea class="nx-input" id="nx-${fid}-message" name="message" placeholder="Tell us a little about your project…" required></textarea>
      </div>
      <button class="nx-btn nx-btn-primary" type="submit">${escapeHtml(buttonLabel)}</button>
      ${formNote ? `<p class="nx-form-note nx-muted">${escapeHtml(formNote)}</p>` : ''}
      <p class="nx-form-status" data-nx-status role="status" aria-live="polite"></p>
    </form>
  </div></div>`;
}

function renderTeam(block: Block, editable: boolean): string {
  const p = block.props;
  const items = arr<Record<string, unknown>>(p.items);
  const cols = items.length <= 1 ? 1 : items.length === 2 ? 2 : 3;
  const cards = items
    .map((member, i) => {
      const image = resolveImage(member.image);
      const name = str(member.name).trim();
      const role = str(member.role).trim();
      const bio = str(member.bio).trim();
      const photo = image
        ? `<div class="nx-team-photo"><img src="${escapeAttr(image)}" alt="${escapeAttr(name || 'Team member')}" loading="lazy" decoding="async" /></div>`
        : `<div class="nx-team-photo nx-team-placeholder"><span class="nx-avatar-initials" aria-hidden="true">${escapeHtml(initials(name))}</span></div>`;
      return `<article class="nx-team-card">
        ${photo}
        <div class="nx-team-body">
          <h3 class="nx-team-name"${ed(editable, `items.${i}.name`)}>${escapeHtml(name)}</h3>
          ${role ? `<p class="nx-team-role"${ed(editable, `items.${i}.role`)}>${escapeHtml(role)}</p>` : ''}
          ${bio ? `<p class="nx-team-bio nx-muted"${ed(editable, `items.${i}.bio`)}>${escapeHtml(bio)}</p>` : ''}
        </div>
      </article>`;
    })
    .join('');
  return `<div class="nx-container">${sectionHead(p, editable)}<div class="nx-team-grid nx-cols-${cols}">${cards}</div></div>`;
}

function renderLogos(block: Block, editable: boolean): string {
  const p = block.props;
  const title = str(p.title).trim();
  const items = arr<Record<string, unknown>>(p.items);
  const row = items
    .map((item, i) => `<span class="nx-logo-item"><span class="nx-logo-dot"></span><span${ed(editable, `items.${i}.name`)}>${escapeHtml(str(item.name))}</span></span>`)
    .join('');
  return `<div class="nx-container">${title ? `<p class="nx-logos-title"${ed(editable, 'title')}>${escapeHtml(title)}</p>` : ''}<div class="nx-logos-row">${row}</div></div>`;
}

function renderRichText(block: Block, editable: boolean): string {
  const p = block.props;
  const body = str(p.body).trim();
  return `<div class="nx-container">${sectionHead(p, editable)}${body ? `<div class="nx-prose">${paragraphsToHtml(body)}</div>` : ''}</div>`;
}

function renderImage(block: Block, editable: boolean): string {
  const p = block.props;
  const image = resolveImage(p.image) || assetUrl('aurora');
  const aspect = ['wide', 'square', 'portrait'].includes(str(p.aspect)) ? str(p.aspect) : 'auto';
  const caption = str(p.caption).trim();
  const alt = str(p.alt).trim();
  return `<div class="nx-container"><figure class="nx-image-figure nx-aspect-${aspect}">
    <img src="${escapeAttr(image)}" alt="${escapeAttr(alt)}" loading="lazy" decoding="async" />
    ${caption ? `<figcaption class="nx-image-caption"${ed(editable, 'caption')}>${escapeHtml(caption)}</figcaption>` : ''}
  </figure></div>`;
}

function renderSpacer(block: Block): string {
  const size = ['sm', 'md', 'lg', 'xl'].includes(str(block.props.size)) ? str(block.props.size) : 'md';
  return `<div class="nx-spacer-inner" aria-hidden="true" data-spacer="${size}"></div>`;
}

export function blockWrapperClass(block: Block): string {
  const s = block.style;
  const base = ['nx-block', `nx-${block.type}`];
  if (block.type === 'spacer') {
    base.push(`nx-spacer-${['sm', 'md', 'lg', 'xl'].includes(str(block.props.size)) ? str(block.props.size) : 'md'}`);
    base.push(`nx-bg-${s.background}`, `nx-width-${s.width}`, `nx-align-${s.align}`, `nx-radius-${s.radius}`);
  } else {
    base.push(`nx-bg-${s.background}`, `nx-pad-${s.padding}`, `nx-width-${s.width}`, `nx-align-${s.align}`, `nx-radius-${s.radius}`);
  }
  for (const d of s.hideOn ?? []) base.push(`nx-hide-${d}`);
  return base.join(' ');
}

export function renderBlock(block: Block, project: Project, mode: LinkMode, editable: boolean, selectedBlockId: string | null, reveal: boolean): string {
  const inner = (() => {
    switch (block.type) {
      case 'hero':
        return renderHero(block, project, mode, editable);
      case 'features':
        return renderFeatures(block, editable);
      case 'split':
        return renderSplit(block, project, mode, editable);
      case 'stats':
        return renderStats(block, editable);
      case 'gallery':
        return renderGallery(block, editable);
      case 'pricing':
        return renderPricing(block, project, mode, editable);
      case 'testimonials':
        return renderTestimonials(block, editable);
      case 'faq':
        return renderFaq(block, editable);
      case 'cta':
        return renderCta(block, project, mode, editable);
      case 'contact':
        return renderContact(block, editable);
      case 'team':
        return renderTeam(block, editable);
      case 'logos':
        return renderLogos(block, editable);
      case 'richText':
        return renderRichText(block, editable);
      case 'image':
        return renderImage(block, editable);
      case 'spacer':
        return renderSpacer(block);
      default:
        return '';
    }
  })();

  const classes = [blockWrapperClass(block)];
  if (reveal && block.type !== 'hero' && block.type !== 'spacer') classes.push('nx-reveal');
  const selected = editable && selectedBlockId === block.id ? ' data-nx-selected="true"' : '';
  const tag = block.type === 'spacer' ? 'div' : 'section';
  return `<${tag} class="${classes.join(' ')}" data-nx-block="${escapeAttr(block.id)}" data-nx-type="${escapeAttr(block.type)}" id="${escapeAttr(block.id)}"${selected}>${inner}</${tag}>`;
}

/* ------------------------------------------------------------------ */
/* Document builders                                                   */
/* ------------------------------------------------------------------ */

export interface MarkupOptions {
  mode: LinkMode;
  editable?: boolean;
  selectedBlockId?: string | null;
  reveal?: boolean;
}

export function buildPageMarkup(project: Project, page: Page, options: MarkupOptions): string {
  const editable = Boolean(options.editable);
  const selected = options.selectedBlockId ?? null;
  const reveal = Boolean(options.reveal);
  const blocks = page.blocks.length
    ? page.blocks.map((block) => renderBlock(block, project, options.mode, editable, selected, reveal)).join('\n')
    : `<div class="nx-empty-state"><div><h2>This page is ready for its first block.</h2><p>Add a hero, gallery or text section from the studio.</p></div></div>`;
  return `<div id="nx-top"></div>
${renderHeader(project, page, options.mode)}
<main id="nx-main" class="nx-main">
${blocks}
</main>
${renderFooter(project, page, options.mode)}`;
}

export function pageDocumentTitle(project: Project, page: Page): string {
  const custom = page.seo.title.trim();
  if (custom) return custom;
  const brand = project.settings.brandName.trim() || 'NEXUS';
  return page.id === project.pages[0]?.id ? `${page.name} — ${brand}` : `${page.name} — ${brand}`;
}

interface HeadOptions {
  css: string;
  inlineCss: boolean;
  cssHref?: string;
  bridgeMode: BridgeMode;
  scriptMode: 'inline' | 'external';
  jsSrc?: string;
}

function buildHead(project: Project, page: Page, options: HeadOptions): string {
  const theme = normalizeTheme(project.theme);
  const title = pageDocumentTitle(project, page);
  const description = page.seo.description.trim();
  const styleTag = options.inlineCss
    ? `<style>${options.css}</style>`
    : `<link rel="stylesheet" href="${escapeAttr(options.cssHref || 'assets/styles.css')}" />`;
  const scripts: string[] = [];
  if (options.scriptMode === 'inline') {
    scripts.push(`<script>${SITE_JS}</script>`);
    if (options.bridgeMode === 'editor') scripts.push(`<script>${buildBridgeJs('editor')}</script>`);
    else if (options.bridgeMode === 'preview') scripts.push(`<script>${buildBridgeJs('preview')}</script>`);
  } else {
    scripts.push(`<script src="${escapeAttr(options.jsSrc || 'assets/site.js')}" defer></script>`);
  }
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(title)}</title>
${description ? `<meta name="description" content="${escapeAttr(description)}" />` : ''}
<meta name="theme-color" content="${theme.colors.bg}" />
<meta name="generator" content="NEXUS Web Studio" />
<meta property="og:type" content="website" />
<meta property="og:title" content="${escapeAttr(title)}" />
${description ? `<meta property="og:description" content="${escapeAttr(description)}" />` : ''}
<meta name="twitter:card" content="summary_large_image" />
<link rel="icon" href="${faviconDataUri(project)}" />
${styleTag}
</head>
<body>
${buildPageMarkup(project, page, { mode: options.inlineCss ? 'preview' : 'export', reveal: true })}
${scripts.join('\n')}
</body>
</html>`;
}

export interface PageParts {
  css: string;
  fonts: string;
  title: string;
  header: string;
  main: string;
  footer: string;
}

/** The live pieces of a page used to patch the editor iframe without reloading. */
export function buildPageParts(project: Project, page: Page): PageParts {
  const main = page.blocks.length
    ? page.blocks.map((block) => renderBlock(block, project, 'preview', true, null, false)).join('\n')
    : `<div class="nx-empty-state"><div><h2>This page is ready for its first block.</h2><p>Add a hero, gallery or text section from the studio.</p></div></div>`;
  return {
    css: buildSiteCss(project.theme, 'preview', { fonts: false }),
    fonts: buildFontFaceCss(project.theme, 'preview'),
    title: pageDocumentTitle(project, page),
    header: renderHeader(project, page, 'preview'),
    main,
    footer: renderFooter(project, page, 'preview'),
  };
}

export interface PreviewDocumentOptions {
  editable?: boolean;
  selectedBlockId?: string | null;
  bridgeMode?: BridgeMode;
  reveal?: boolean;
}

/** Full HTML document used inside iframes (editor canvas, previews, thumbnails). */
export function buildPreviewDocument(project: Project, page: Page, options: PreviewDocumentOptions = {}): string {
  const editable = Boolean(options.editable);
  const bridgeMode: BridgeMode = options.bridgeMode ?? (editable ? 'editor' : 'preview');
  const reveal = options.reveal ?? true;
  const css = buildSiteCss(project.theme, 'preview', { fonts: false });
  const fonts = buildFontFaceCss(project.theme, 'preview');
  const theme = normalizeTheme(project.theme);
  const title = pageDocumentTitle(project, page);
  const description = page.seo.description.trim();
  // Script-free thumbnails (bridgeMode 'none') skip all scripts entirely.
  const scripts: string[] = [];
  if (bridgeMode !== 'none') {
    scripts.push(`<script>${SITE_JS}</script>`);
    scripts.push(`<script>${buildBridgeJs(bridgeMode)}</script>`);
  }
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(title)}</title>
${description ? `<meta name="description" content="${escapeAttr(description)}" />` : ''}
<meta name="theme-color" content="${theme.colors.bg}" />
<meta name="generator" content="NEXUS Web Studio" />
<link rel="icon" href="${faviconDataUri(project)}" />
<style data-nx-fonts>${fonts}</style>
<style data-nx-theme>${css}</style>
</head>
<body>
${buildPageMarkup(project, page, { mode: 'preview', editable, selectedBlockId: options.selectedBlockId ?? null, reveal })}
${scripts.join('\n')}
</body>
</html>`;
}

export interface ExportPageOptions {
  cssHref?: string;
  jsSrc?: string;
}

/** Static page written into the exported ZIP (external CSS + JS). */
export function buildExportPage(project: Project, page: Page, options: ExportPageOptions = {}): string {
  const css = buildSiteCss(project.theme, 'export');
  return buildHead(project, page, {
    css,
    inlineCss: false,
    cssHref: options.cssHref ?? 'assets/styles.css',
    bridgeMode: 'none',
    scriptMode: 'external',
    jsSrc: options.jsSrc ?? 'assets/site.js',
  });
}

export function buildNotFoundPage(project: Project, options: ExportPageOptions = {}): string {
  const theme = normalizeTheme(project.theme);
  const brand = project.settings.brandName.trim() || 'NEXUS';
  const title = `Page not found — ${brand}`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(title)}</title>
<meta name="robots" content="noindex" />
<meta name="theme-color" content="${theme.colors.bg}" />
<meta name="generator" content="NEXUS Web Studio" />
<link rel="icon" href="${faviconDataUri(project)}" />
<link rel="stylesheet" href="${escapeAttr(options.cssHref ?? 'assets/styles.css')}" />
</head>
<body>
<div id="nx-top"></div>
<main id="nx-main" class="nx-main">
  <section class="nx-block nx-bg-surface nx-pad-xl nx-width-narrow nx-align-center nx-radius-default">
    <div class="nx-container">
      <p class="nx-eyebrow">Error 404</p>
      <h1 class="nx-hero-title">This page took a wrong turn.</h1>
      <p class="nx-lead nx-muted">The page you are looking for doesn’t exist or has moved.</p>
      <div class="nx-actions"><a class="nx-btn nx-btn-primary" href="index.html">Back to home</a></div>
    </div>
  </section>
</main>
</body>
</html>`;
}

/* ------------------------------------------------------------------ */
/* Iframe bridge scripts                                               */
/* ------------------------------------------------------------------ */

export function buildBridgeJs(mode: 'editor' | 'preview'): string {
  if (mode === 'preview') {
    return `(function(){
  'use strict';
  function send(msg){ msg.source='nexus-frame'; try{ parent.postMessage(msg,'*'); }catch(e){} }
  function closest(el, sel){ while(el && el.nodeType===1){ if(el.matches(sel)) return el; el=el.parentElement; } return null; }
  document.addEventListener('keydown', function(event){ if(event.key==='Escape') send({type:'escape'}); });
  document.addEventListener('click', function(event){
    var target=event.target && event.target.nodeType===1 ? event.target : (event.target && event.target.parentElement);
    if(!target) return;
    var anchor=closest(target,'a'); if(!anchor) return;
    var pageSlug=anchor.getAttribute('data-nx-page');
    if(pageSlug){ event.preventDefault(); send({type:'navigate', slug:pageSlug}); return; }
    var href=anchor.getAttribute('href')||'';
    if(href==='#'){ event.preventDefault(); }
  }, true);
  send({type:'ready'});
})();`;
  }
  return `(function(){
  'use strict';
  function send(msg){ msg.source='nexus-frame'; try{ parent.postMessage(msg,'*'); }catch(e){} }
  function closest(el, sel){ while(el && el.nodeType===1){ if(el.matches(sel)) return el; el=el.parentElement; } return null; }
  function blocks(){ return document.querySelectorAll('[data-nx-block]'); }
  function setSelected(id){
    var nodes=blocks();
    for(var i=0;i<nodes.length;i++){
      if(id && nodes[i].getAttribute('data-nx-block')===id) nodes[i].setAttribute('data-nx-selected','true');
      else nodes[i].removeAttribute('data-nx-selected');
    }
  }
  var style=document.createElement('style');
  style.textContent='[data-nx-block]{cursor:pointer}[data-nx-block]:hover{outline:2px dashed rgba(139,125,255,.78);outline-offset:-2px}[data-nx-block][data-nx-selected="true"]{outline:3px solid #8b7dff !important;outline-offset:-3px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.55)}[data-nx-edit]:hover{background:rgba(139,125,255,.12);border-radius:4px}[data-nx-edit][contenteditable="true"]{outline:2px solid #d6ff5f !important;outline-offset:3px;background:rgba(214,255,95,.14);cursor:text;box-shadow:0 0 0 5px rgba(11,13,18,.35)}';
  document.head.appendChild(style);
  var lastHeader=null, lastFooter=null, lastMain=null, lastFonts=null;
  window.addEventListener('message', function(event){
    var data=event.data||{}; if(data.source!=='nexus-parent') return;
    if(data.type==='highlight'){ setSelected(data.id||null); }
    if(data.type==='scroll-to' && data.id){
      var nodes=blocks();
      for(var i=0;i<nodes.length;i++){ if(nodes[i].getAttribute('data-nx-block')===data.id){ nodes[i].scrollIntoView({behavior:'smooth',block:'center'}); break; } }
    }
    if(data.type==='patch'){
      if(typeof data.fonts==='string' && data.fonts!==lastFonts){
        var fontsEl=document.querySelector('style[data-nx-fonts]');
        if(fontsEl){ fontsEl.textContent=data.fonts; lastFonts=data.fonts; }
      }
      var styleEl=document.querySelector('style[data-nx-theme]');
      if(styleEl && typeof data.css==='string') styleEl.textContent=data.css;
      if(typeof data.title==='string') document.title=data.title;
      if(typeof data.header==='string' && data.header!==lastHeader){
        var headerEl=document.querySelector('.nx-header');
        if(headerEl){ headerEl.outerHTML=data.header; lastHeader=data.header; }
      }
      if(typeof data.footer==='string' && data.footer!==lastFooter){
        var footerEl=document.querySelector('.nx-footer');
        if(footerEl){ footerEl.outerHTML=data.footer; lastFooter=data.footer; }
      }
      if(typeof data.main==='string' && data.main!==lastMain){
        var mainEl=document.getElementById('nx-main');
        if(mainEl){ mainEl.innerHTML=data.main; lastMain=data.main; }
      }
      setSelected(data.selectedId||null);
      if(window.__nxInitReveal) window.__nxInitReveal();
    }
  });
  document.addEventListener('click', function(event){
    var target=event.target && event.target.nodeType===1 ? event.target : (event.target && event.target.parentElement);
    if(!target) return;
    if(closest(target,'[data-nx-edit][contenteditable="true"]')) return;
    var anchor=closest(target,'a');
    if(anchor){
      event.preventDefault();
      var pageSlug=anchor.getAttribute('data-nx-page');
      if(pageSlug){ send({type:'navigate', slug:pageSlug}); return; }
      var href=anchor.getAttribute('href')||'';
      if(href==='#') return;
      if(href.indexOf('#')===0){
        var el=document.getElementById(href.slice(1));
        if(el) el.scrollIntoView({behavior:'smooth'});
        return;
      }
      if(href.indexOf('mailto:')===0 || href.indexOf('tel:')===0){ send({type:'toast', message:'Contact links work in Preview and on the published site.'}); return; }
      send({type:'toast', message:'External links open in Preview and on the published site.'});
      return;
    }
    var block=closest(target,'[data-nx-block]');
    if(block) send({type:'select', id:block.getAttribute('data-nx-block')});
  }, true);
  document.addEventListener('keydown', function(event){
    if(event.key==='Escape') send({type:'escape'});
  });
  document.addEventListener('submit', function(event){
    var form=closest(event.target,'form[data-nx-form]');
    if(form){ event.preventDefault(); event.stopPropagation(); send({type:'toast', message:'Open Preview to test the contact form.'}); }
  }, true);
  document.addEventListener('dblclick', function(event){
    var target=event.target && event.target.nodeType===1 ? event.target : (event.target && event.target.parentElement);
    if(!target) return;
    var editEl=closest(target,'[data-nx-edit]'); if(!editEl) return;
    var block=closest(editEl,'[data-nx-block]'); if(!block) return;
    event.preventDefault(); event.stopPropagation();
    var original=editEl.innerHTML;
    editEl.setAttribute('contenteditable','true'); editEl.setAttribute('spellcheck','false'); editEl.focus();
    try{ var range=document.createRange(); range.selectNodeContents(editEl); var sel=window.getSelection(); sel.removeAllRanges(); sel.addRange(range); }catch(e){}
    var finished=false;
    function finish(cancel){
      if(finished) return; finished=true;
      editEl.removeAttribute('contenteditable'); editEl.removeAttribute('spellcheck');
      if(cancel){ editEl.innerHTML=original; return; }
      var value=(editEl.innerText||editEl.textContent||'').replace(/\\u00a0/g,' ').replace(/\\r/g,'').replace(/\\n{3,}/g,'\\n\\n').trim();
      send({type:'inline-edit', id:block.getAttribute('data-nx-block'), path:editEl.getAttribute('data-nx-edit'), value:value});
    }
    editEl.addEventListener('blur', function(){ finish(false); }, {once:true});
    editEl.addEventListener('keydown', function(ev){
      if(ev.key==='Escape'){ ev.preventDefault(); finish(true); }
      else if(ev.key==='Enter' && (ev.metaKey||ev.ctrlKey)){ ev.preventDefault(); editEl.blur(); }
      ev.stopPropagation();
    });
  }, true);
  send({type:'ready'});
})();`;
}
