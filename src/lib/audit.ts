import { BLOCK_TYPES } from './blocks';
import { deriveColors } from './theme';
import type { AuditIssue, AuditResult, AuditSeverity, Block, Page, Project } from './types';
import { contrastRatio, isHexColor, lines } from './utils';

type Category = AuditIssue['category'];

const str = (value: unknown): string => (value == null ? '' : String(value));
const arr = <T = Record<string, unknown>>(value: unknown): T[] => (Array.isArray(value) ? (value as T[]) : []);

class Collector {
  issues: AuditIssue[] = [];

  add(severity: AuditSeverity, category: Category, title: string, detail: string, opts: { id: string; blockId?: string }): void {
    this.issues.push({
      id: opts.id,
      severity,
      category,
      title,
      detail,
      ...(opts.blockId ? { blockId: opts.blockId } : {}),
    });
  }

  pass(category: Category, title: string, detail: string, id: string, blockId?: string): void {
    this.add('pass', category, title, detail, { id, blockId });
  }

  warn(category: Category, title: string, detail: string, id: string, blockId?: string): void {
    this.add('warning', category, title, detail, { id, blockId });
  }

  error(category: Category, title: string, detail: string, id: string, blockId?: string): void {
    this.add('error', category, title, detail, { id, blockId });
  }
}

/* ------------------------------------------------------------------ */
/* Links                                                               */
/* ------------------------------------------------------------------ */

type HrefStatus = 'ok' | 'placeholder' | 'broken' | 'anchor-missing';

function checkHref(href: string, project: Project, page: Page): HrefStatus {
  const raw = href.trim();
  if (!raw || raw === '#') return 'placeholder';
  if (raw.toLowerCase().startsWith('page:')) {
    const slug = raw.slice(5).trim().toLowerCase();
    if (!slug) return 'broken';
    if (slug === 'home') return project.pages[0] ? 'ok' : 'broken';
    return project.pages.some((p) => p.slug.toLowerCase() === slug) ? 'ok' : 'broken';
  }
  if (raw.startsWith('#')) {
    const id = raw.slice(1);
    if (!id || id === 'nx-main' || id === 'nx-top') return 'ok';
    const exists = page.blocks.some((b) => b.id === id) || id === 'nx-nav';
    return exists ? 'ok' : 'anchor-missing';
  }
  if (/^https?:\/\//i.test(raw)) {
    try {
      const url = new URL(raw);
      return url.hostname && (url.hostname.includes('.') || url.hostname === 'localhost') ? 'ok' : 'broken';
    } catch {
      return 'broken';
    }
  }
  if (/^mailto:/i.test(raw)) {
    const address = raw.slice(7).split('?')[0];
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address) ? 'ok' : 'broken';
  }
  if (/^tel:/i.test(raw)) {
    return raw.replace(/\D/g, '').length >= 5 ? 'ok' : 'broken';
  }
  return 'broken';
}

interface LinkUse {
  label: string;
  href: string;
  context: string;
}

function blockLinkUses(block: Block): LinkUse[] {
  const p = block.props;
  const uses: LinkUse[] = [];
  const add = (labelKey: string, hrefKey: string, context: string) => {
    const label = str(p[labelKey]).trim();
    if (!label) return;
    uses.push({ label, href: str(p[hrefKey]).trim(), context });
  };
  if (block.type === 'hero' || block.type === 'cta') {
    add('primaryLabel', 'primaryHref', 'Primary button');
    add('secondaryLabel', 'secondaryHref', 'Secondary button');
  } else if (block.type === 'split') {
    add('ctaLabel', 'ctaHref', 'Button');
  } else if (block.type === 'pricing') {
    arr(p.tiers).forEach((tier, i) => {
      const label = str(tier.ctaLabel).trim();
      if (!label) return;
      uses.push({
        label,
        href: str(tier.ctaHref).trim(),
        context: `“${str(tier.name).trim() || `Tier ${i + 1}`}” button`,
      });
    });
  }
  return uses;
}

/* ------------------------------------------------------------------ */
/* Contrast                                                            */
/* ------------------------------------------------------------------ */

function contrastCheck(
  c: Collector,
  opts: {
    id: string;
    title: string;
    fg: string;
    bg: string;
    pair: string;
    min?: number;
    blockId?: string;
    category?: Category;
  },
): void {
  const min = opts.min ?? 4.5;
  const category = opts.category ?? 'Contrast';
  if (!isHexColor(opts.fg) || !isHexColor(opts.bg)) {
    c.warn(category, opts.title, `${opts.pair} uses an invalid colour value, so contrast cannot be verified.`, opts.id, opts.blockId);
    return;
  }
  const ratio = contrastRatio(opts.fg, opts.bg);
  const rounded = Math.round(ratio * 100) / 100;
  if (ratio >= min) {
    c.pass(category, opts.title, `${opts.pair} — ${rounded}:1 contrast (meets WCAG AA ${min}:1).`, opts.id, opts.blockId);
  } else if (ratio >= 3) {
    c.warn(
      category,
      opts.title,
      `${opts.pair} — only ${rounded}:1. This passes AA for large text but falls short of ${min}:1 for body copy. Nudge one of the colours for more contrast.`,
      opts.id,
      opts.blockId,
    );
  } else {
    c.error(
      category,
      opts.title,
      `${opts.pair} — just ${rounded}:1. Readers will struggle to make out this text. Adjust the palette so the pair reaches at least ${min}:1.`,
      opts.id,
      opts.blockId,
    );
  }
}

/* ------------------------------------------------------------------ */
/* Content helpers                                                     */
/* ------------------------------------------------------------------ */

function findPlaceholderCopy(value: unknown): string | null {
  const text = str(value);
  if (/lorem ipsum/i.test(text)) return 'Lorem ipsum placeholder copy';
  if (/insert .* here/i.test(text)) return 'Placeholder copy';
  return null;
}

const IMAGE_ALT_FALLBACK: Partial<Record<Block['type'], { srcKey: string; altKey: string; label: string }>> = {
  hero: { srcKey: 'image', altKey: 'imageAlt', label: 'Hero image' },
  split: { srcKey: 'image', altKey: 'imageAlt', label: 'Section image' },
  image: { srcKey: 'image', altKey: 'alt', label: 'Image' },
};

/* ------------------------------------------------------------------ */
/* Main audit                                                          */
/* ------------------------------------------------------------------ */

export function auditProject(project: Project): AuditResult {
  const c = new Collector();
  const colors = project.theme.colors;
  const derived = deriveColors(colors);

  /* ---------- Project structure ---------- */

  if (project.pages.length === 0) {
    c.error('Content', 'The site has no pages', 'Add at least one page so visitors have somewhere to land.', 'site-pages');
  } else {
    c.pass('Content', 'The site has pages', `${project.pages.length} page${project.pages.length === 1 ? '' : 's'} ready to publish.`, 'site-pages');
  }

  const slugCounts = new Map<string, number>();
  for (const page of project.pages) {
    const slug = page.slug.trim().toLowerCase();
    slugCounts.set(slug, (slugCounts.get(slug) ?? 0) + 1);
  }
  const badSlugs = project.pages.filter((p) => !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.slug));
  const dupSlugs = [...slugCounts.entries()].filter(([, n]) => n > 1).map(([slug]) => slug);
  if (badSlugs.length || dupSlugs.length) {
    c.error(
      'Links',
      'Page URLs need cleaning up',
      dupSlugs.length
        ? `Duplicate page slug${dupSlugs.length > 1 ? 's' : ''}: ${dupSlugs.join(', ')}. Each page needs a unique URL.`
        : `Invalid page slug${badSlugs.length > 1 ? 's' : ''}: ${badSlugs.map((p) => `“${p.slug || '(empty)'}”`).join(', ')}. Use lowercase letters, numbers and hyphens.`,
      'site-slugs',
    );
  } else if (project.pages.length) {
    c.pass('Links', 'Page URLs are clean', 'Every page has a unique, readable slug.', 'site-slugs');
  }

  /* ---------- Brand & navigation ---------- */

  const brand = project.settings.brandName.trim();
  if (!brand) {
    c.error('Content', 'Site name is missing', 'Add a brand name so the header, footer and browser tab identify your site.', 'site-brand');
  } else if (brand.length < 2) {
    c.warn('Content', 'Site name is very short', 'A brand name of two characters or more reads better in the header and browser tab.', 'site-brand');
  } else {
    c.pass('Content', 'Site name is set', `“${brand}” appears in the header, footer and favicon.`, 'site-brand');
  }

  const navLabel = project.settings.navCtaLabel.trim();
  const navHref = project.settings.navCtaHref.trim();
  if (!navLabel) {
    c.pass('Links', 'Navigation call-to-action', 'No header button is shown — navigation links alone keep the header calm.', 'site-nav-cta');
  } else {
    const status = checkHref(navHref, project, project.pages[0]);
    if (status === 'ok') {
      c.pass('Links', 'Navigation call-to-action works', `“${navLabel}” points to a valid destination.`, 'site-nav-cta');
    } else if (status === 'placeholder') {
      c.warn('Links', 'Navigation button has no destination', `“${navLabel}” in the header points to “${navHref || '(empty)'}”. Choose a page or URL in Site settings.`, 'site-nav-cta');
    } else if (status === 'anchor-missing') {
      c.warn('Links', 'Navigation button anchor not found', `“${navLabel}” links to ${navHref}, but no block with that anchor exists on the home page.`, 'site-nav-cta');
    } else {
      c.error('Links', 'Navigation button link is broken', `“${navLabel}” points to “${navHref}”, which is not a valid page, URL, email or phone link.`, 'site-nav-cta');
    }
  }

  const footerEmail = project.settings.footerEmail.trim();
  if (footerEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(footerEmail)) {
    c.warn('Content', 'Footer email looks incomplete', `“${footerEmail}” is not a valid email address, so the mail link may not work.`, 'site-footer-email');
  }

  /* ---------- Theme contrast ---------- */

  contrastCheck(c, {
    id: 'contrast-text-bg',
    title: 'Body text is readable on the page background',
    fg: colors.text,
    bg: colors.bg,
    pair: `Text ${colors.text} on background ${colors.bg}`,
  });
  contrastCheck(c, {
    id: 'contrast-muted-bg',
    title: 'Secondary text is readable on the page background',
    fg: colors.muted,
    bg: colors.bg,
    pair: `Muted text ${colors.muted} on background ${colors.bg}`,
  });
  contrastCheck(c, {
    id: 'contrast-muted-surface',
    title: 'Secondary text is readable on cards',
    fg: colors.muted,
    bg: colors.surface,
    pair: `Muted text ${colors.muted} on surface ${colors.surface}`,
  });
  contrastCheck(c, {
    id: 'contrast-primary-button',
    title: 'Text on primary buttons is readable',
    fg: derived.onPrimary,
    bg: colors.primary,
    pair: `Button text ${derived.onPrimary} on primary ${colors.primary}`,
  });
  contrastCheck(c, {
    id: 'contrast-accent',
    title: 'Text on accent sections is readable',
    fg: derived.onAccent,
    bg: colors.accent,
    pair: `Text ${derived.onAccent} on accent ${colors.accent}`,
  });
  const gradientWorst = derived.gradientContrast;
  if (gradientWorst >= 4.5) {
    c.pass(
      'Contrast',
      'Gradient sections stay readable',
      `Gradient text ${derived.onGradient} keeps at least ${Math.round(gradientWorst * 100) / 100}:1 against both gradient stops.`,
      'contrast-gradient',
    );
  } else if (gradientWorst >= 3) {
    c.warn(
      'Contrast',
      'Gradient text contrast is borderline',
      `Gradient text ${derived.onGradient} reaches ${Math.round(gradientWorst * 100) / 100}:1 at its worst. Pick closer primary and accent colours for stronger readability.`,
      'contrast-gradient',
    );
  } else {
    c.error(
      'Contrast',
      'Gradient sections are hard to read',
      `Gradient text ${derived.onGradient} falls to ${Math.round(gradientWorst * 100) / 100}:1 against one of the gradient stops. Choose primary and accent colours with similar lightness.`,
      'contrast-gradient',
    );
  }

  /* ---------- Pages & blocks ---------- */

  for (const page of project.pages) {
    const pid = page.id;

    /* SEO title */
    const title = page.seo.title.trim();
    if (!title) {
      c.error('SEO', `“${page.name}” is missing a page title`, 'Search engines show the page title as the clickable headline. Add one under Page → SEO.', `seo-title-${pid}`);
    } else if (title.length < 20) {
      c.warn('SEO', `“${page.name}” title is short`, `The title is ${title.length} characters. Aim for 30–60 characters so it describes the page fully in search results.`, `seo-title-${pid}`);
    } else if (title.length > 65) {
      c.warn('SEO', `“${page.name}” title is long`, `The title is ${title.length} characters and may be cut off in search results. Aim for 30–60 characters.`, `seo-title-${pid}`);
    } else {
      c.pass('SEO', `“${page.name}” has a search-friendly title`, `${title.length} characters — clear and unlikely to be truncated.`, `seo-title-${pid}`);
    }

    /* SEO description */
    const desc = page.seo.description.trim();
    if (!desc) {
      c.error('SEO', `“${page.name}” is missing a meta description`, 'Write one or two sentences that make people want to click. Add it under Page → SEO.', `seo-desc-${pid}`);
    } else if (desc.length < 50) {
      c.warn('SEO', `“${page.name}” meta description is short`, `The description is ${desc.length} characters. Aim for 70–160 characters to explain the page’s value.`, `seo-desc-${pid}`);
    } else if (desc.length > 170) {
      c.warn('SEO', `“${page.name}” meta description is long`, `The description is ${desc.length} characters and may be cut off. Trim it to about 160 characters.`, `seo-desc-${pid}`);
    } else {
      c.pass('SEO', `“${page.name}” has a meta description`, `${desc.length} characters — a good length for search snippets.`, `seo-desc-${pid}`);
    }

    /* Page has content */
    if (page.blocks.length === 0) {
      c.error('Content', `“${page.name}” is empty`, 'Add at least one block so visitors see something on this page.', `page-empty-${pid}`);
    }

    /* Single H1 */
    const h1Blocks = page.blocks.filter((b) => b.type === 'hero' && str(b.props.title).trim().length > 0);
    if (h1Blocks.length === 1) {
      c.pass('Accessibility', `“${page.name}” has one clear main heading`, 'Exactly one H1 gives screen readers and search engines a clear page topic.', `h1-${pid}`);
    } else if (h1Blocks.length === 0) {
      c.warn('Accessibility', `“${page.name}” has no H1 heading`, 'Add a Hero block with a headline (or turn its title back on) so the page has one main heading.', `h1-${pid}`);
    } else {
      c.error(
        'Accessibility',
        `“${page.name}” has ${h1Blocks.length} H1 headings`,
        'Each page should have exactly one H1. Keep the headline in one Hero block and use other block types for the rest of the page.',
        `h1-${pid}`,
        h1Blocks[1]?.id,
      );
    }

    /* ---------- Blocks ---------- */

    for (const block of page.blocks) {
      const p = block.props;
      const bid = block.id;
      const label = block.name || block.type;
      const typeKnown = (BLOCK_TYPES as string[]).includes(block.type);
      if (!typeKnown) {
        c.error('Content', `Unknown block type “${block.type}”`, `“${label}” cannot be rendered because its type is not recognised. Remove it or replace it with a supported block.`, `block-type-${bid}`, bid);
        continue;
      }

      /* Links */
      const uses = blockLinkUses(block);
      if (uses.length) {
        const problems: string[] = [];
        let worst: AuditSeverity = 'pass';
        for (const use of uses) {
          const status = checkHref(use.href, project, page);
          if (status === 'ok') continue;
          if (status === 'placeholder') {
            problems.push(`${use.context} “${use.label}” points to “${use.href || '(empty)'}” (placeholder).`);
            if (worst !== 'error') worst = 'warning';
          } else if (status === 'anchor-missing') {
            problems.push(`${use.context} “${use.label}” links to ${use.href}, but no block with that anchor exists on this page.`);
            if (worst !== 'error') worst = 'warning';
          } else {
            problems.push(`${use.context} “${use.label}” points to “${use.href || '(empty)'}”, which is not a valid page, URL, email or phone link.`);
            worst = 'error';
          }
        }
        if (worst === 'pass') {
          c.pass('Links', `Links in “${label}” work`, `${uses.length} button link${uses.length === 1 ? '' : 's'} point to valid destinations.`, `links-${bid}`, bid);
        } else if (worst === 'warning') {
          c.warn('Links', `Some links in “${label}” need a destination`, problems.join(' '), `links-${bid}`, bid);
        } else {
          c.error('Links', `Broken link in “${label}”`, problems.join(' '), `links-${bid}`, bid);
        }
      }

      /* Images & alt text */
      const altSpec = IMAGE_ALT_FALLBACK[block.type];
      if (altSpec) {
        const src = str(p[altSpec.srcKey]).trim();
        if (src) {
          const alt = str(p[altSpec.altKey]).trim();
          if (!alt) {
            c.warn('Accessibility', `${altSpec.label} in “${label}” is missing alt text`, 'Describe what the image shows so screen readers and search engines understand it. Add alt text in the block settings.', `alt-${bid}`, bid);
          } else if (alt.length < 4) {
            c.warn('Accessibility', `${altSpec.label} alt text in “${label}” is too vague`, `“${alt}” is too short to describe the image. Use a short phrase such as “Team reviewing a dashboard on a laptop”.`, `alt-${bid}`, bid);
          } else {
            c.pass('Accessibility', `${altSpec.label} in “${label}” has alt text`, 'The image has a meaningful description for assistive technology.', `alt-${bid}`, bid);
          }
        }
      }

      if (block.type === 'gallery') {
        const items = arr(p.items);
        const missing = items.filter((it) => str(it.image).trim() && !str(it.title).trim()).length;
        if (items.length === 0) {
          c.warn('Content', `Gallery “${label}” has no images`, 'Add at least one image with a short title so the gallery has something to show.', `gallery-empty-${bid}`, bid);
        } else if (missing > 0) {
          c.warn('Accessibility', `${missing} gallery image${missing === 1 ? '' : 's'} in “${label}” lack a title / alt text`, 'Gallery captions double as alt text. Give every image a short, descriptive title.', `gallery-alt-${bid}`, bid);
        } else {
          c.pass('Accessibility', `Gallery “${label}” images are described`, 'Every gallery image has a caption that works as alt text.', `gallery-alt-${bid}`, bid);
        }
      }

      if (block.type === 'team') {
        const items = arr(p.items);
        const missing = items.filter((it) => str(it.image).trim() && !str(it.name).trim()).length;
        if (items.length === 0) {
          c.warn('Content', `Team section “${label}” has no members`, 'Add a person with a name and role, or remove the block.', `team-empty-${bid}`, bid);
        } else if (missing > 0) {
          c.warn('Accessibility', `${missing} team photo${missing === 1 ? '' : 's'} in “${label}” lack a name for alt text`, 'Each portrait uses the person’s name as alt text. Add a name for every team member.', `team-alt-${bid}`, bid);
        }
      }

      if (block.type === 'testimonials') {
        const items = arr(p.items);
        const missing = items.filter((it) => str(it.avatar).trim() && !str(it.name).trim()).length;
        if (items.length === 0) {
          c.warn('Content', `Testimonials “${label}” has no quotes`, 'Add a customer quote with a name, or remove the block.', `testimonials-empty-${bid}`, bid);
        } else if (missing > 0) {
          c.warn('Accessibility', `${missing} testimonial photo${missing === 1 ? '' : 's'} in “${label}” lack a name`, 'Testimonial avatars use the person’s name as alt text. Add a name for every quote.', `testimonials-alt-${bid}`, bid);
        }
      }

      /* Content completeness */
      if (block.type === 'hero' && !str(p.title).trim()) {
        c.warn('Content', `Hero “${label}” has no headline`, 'Add a headline so visitors immediately understand what the page is about.', `hero-title-${bid}`, bid);
      }
      if (block.type === 'features' && arr(p.items).length === 0) {
        c.warn('Content', `Features “${label}” has no cards`, 'Add at least one feature card, or remove the block.', `features-empty-${bid}`, bid);
      }
      if (block.type === 'pricing') {
        const tiers = arr(p.tiers);
        if (tiers.length === 0) {
          c.warn('Content', `Pricing “${label}” has no tiers`, 'Add at least one plan so visitors can compare options.', `pricing-empty-${bid}`, bid);
        }
        const badTier = tiers.findIndex((t) => !str(t.name).trim() || !str(t.price).trim());
        if (badTier >= 0) {
          c.warn('Content', `A pricing tier in “${label}” is incomplete`, `Tier ${badTier + 1} is missing a name or price. Fill both in so the card reads clearly.`, `pricing-tier-${bid}`, bid);
        }
      }
      if (block.type === 'faq') {
        const items = arr(p.items);
        const empty = items.findIndex((it) => !str(it.question).trim() || !str(it.answer).trim());
        if (items.length === 0) {
          c.warn('Content', `FAQ “${label}” has no questions`, 'Add at least one question and answer, or remove the block.', `faq-empty-${bid}`, bid);
        } else if (empty >= 0) {
          c.warn('Content', `FAQ item ${empty + 1} in “${label}” is incomplete`, 'Every FAQ item needs both a question and an answer.', `faq-item-${bid}`, bid);
        }
      }

      /* Contact form destination */
      if (block.type === 'contact') {
        const email = str(p.email).trim();
        const endpoint = str(p.formEndpoint).trim();
        const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
        const endpointValid = /^https:\/\/.+/i.test(endpoint);
        if (!email && !endpoint) {
          c.error(
            'Content',
            `Contact form “${label}” has no destination`,
            'Messages have nowhere to go. Add an email address or a form endpoint in the block settings so submissions can be delivered.',
            `contact-destination-${bid}`,
            bid,
          );
        } else if (endpoint && !endpointValid) {
          c.warn('Content', `Contact form endpoint in “${label}” should use HTTPS`, 'Form endpoints should be secure https:// URLs. Otherwise the form falls back to email.', `contact-destination-${bid}`, bid);
        } else if (email && !emailValid && !endpoint) {
          c.warn('Content', `Contact email in “${label}” looks incomplete`, `“${email}” is not a valid email address, so the form cannot open a pre-filled email.`, `contact-destination-${bid}`, bid);
        } else {
          c.pass(
            'Content',
            `Contact form “${label}” has a destination`,
            endpoint ? 'Submissions are posted to your form endpoint.' : `Submissions open a pre-filled email to ${email}.`,
            `contact-destination-${bid}`,
            bid,
          );
        }
      }

      /* Placeholder copy scan */
      const scanTargets: { path: string; value: unknown }[] = [];
      for (const [key, value] of Object.entries(p)) {
        if (typeof value === 'string') scanTargets.push({ path: key, value });
        else if (Array.isArray(value)) {
          value.forEach((item, i) => {
            if (item && typeof item === 'object') {
              for (const [k, v] of Object.entries(item as Record<string, unknown>)) {
                if (typeof v === 'string') scanTargets.push({ path: `${key}.${i}.${k}`, value: v });
              }
            }
          });
        }
      }
      const placeholder = scanTargets.find((t) => findPlaceholderCopy(t.value));
      if (placeholder) {
        c.warn('Content', `“${label}” contains placeholder copy`, 'Replace lorem ipsum or placeholder sentences with real copy before publishing.', `placeholder-${bid}`, bid);
      }
    }
  }

  /* ---------- Result ---------- */

  const errors = c.issues.filter((i) => i.severity === 'error').length;
  const warnings = c.issues.filter((i) => i.severity === 'warning').length;
  const passed = c.issues.filter((i) => i.severity === 'pass').length;
  const total = c.issues.length;
  const weighted = passed + warnings * 0.5;
  const score = total === 0 ? 0 : Math.max(0, Math.min(100, Math.round((weighted / total) * 100)));

  const order: Record<AuditSeverity, number> = { error: 0, warning: 1, pass: 2 };
  const issues = [...c.issues].sort((a, b) => order[a.severity] - order[b.severity]);

  return { score, issues, errors, warnings, passed, total };
}

/** Lightweight lookup used by the UI to focus the page that owns an issue. */
export function findBlockPage(project: Project, blockId: string): Page | null {
  for (const page of project.pages) {
    if (page.blocks.some((b) => b.id === blockId)) return page;
  }
  return null;
}

/** Summarise a site's copy for word-count style stats in the UI. */
export function siteStats(project: Project): { pages: number; blocks: number; words: number } {
  let blocks = 0;
  let words = 0;
  const collect = (value: unknown): void => {
    if (typeof value === 'string') {
      const text = value.trim();
      if (text && !/^(#|https?:|mailto:|tel:|page:|asset:|data:|[a-z0-9-]+$)/i.test(text)) {
        words += lines(text).join(' ').split(/\s+/).filter(Boolean).length;
      }
    } else if (Array.isArray(value)) {
      value.forEach(collect);
    } else if (value && typeof value === 'object') {
      Object.values(value as Record<string, unknown>).forEach(collect);
    }
  };
  for (const page of project.pages) {
    blocks += page.blocks.length;
    for (const block of page.blocks) collect(block.props);
  }
  return { pages: project.pages.length, blocks, words };
}
