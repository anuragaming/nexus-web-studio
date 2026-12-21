import { FONTS, deriveColors } from './theme';
import type { FontKey, Theme } from './types';
import { clamp, isHexColor } from './utils';

export type FontMode = 'preview' | 'export';

function safeColor(value: unknown, fallback: string): string {
  return typeof value === 'string' && isHexColor(value) ? value.trim() : fallback;
}

export function normalizeTheme(theme: Theme | null | undefined): Theme {
  const fallback = {
    primary: '#8b7dff',
    accent: '#c9f45c',
    bg: '#090b11',
    surface: '#121622',
    text: '#f4f6ff',
    muted: '#9aa4bd',
    border: '#252c40',
  };
  const colors = {
    primary: safeColor(theme?.colors?.primary, fallback.primary),
    accent: safeColor(theme?.colors?.accent, fallback.accent),
    bg: safeColor(theme?.colors?.bg, fallback.bg),
    surface: safeColor(theme?.colors?.surface, fallback.surface),
    text: safeColor(theme?.colors?.text, fallback.text),
    muted: safeColor(theme?.colors?.muted, fallback.muted),
    border: safeColor(theme?.colors?.border, fallback.border),
  };
  const headingFont: FontKey = theme && typeof theme.headingFont === 'string' && theme.headingFont in FONTS ? theme.headingFont : 'jakarta';
  const bodyFont: FontKey = theme && typeof theme.bodyFont === 'string' && theme.bodyFont in FONTS ? theme.bodyFont : 'jakarta';
  return {
    presetId: theme?.presetId ?? 'custom',
    colors,
    headingFont,
    bodyFont,
    radius: clamp(Number(theme?.radius) || 16, 0, 36),
  };
}

/** @font-face declarations for the heading and body fonts of a theme. */
export function buildFontFaceCss(rawTheme: Theme, mode: FontMode = 'preview'): string {
  const theme = normalizeTheme(rawTheme);
  const keys = Array.from(new Set<FontKey>([theme.headingFont, theme.bodyFont]));
  return keys
    .map((key) => {
      const font = FONTS[key];
      let url: string;
      if (mode === 'export') {
        // styles.css lives in assets/, fonts are bundled at fonts/<file>.
        url = `../fonts/${font.file}`;
      } else {
        try {
          url = new URL(font.url, window.location.href).href;
        } catch {
          url = font.url;
        }
      }
      return `@font-face{font-family:"${font.family}";src:url("${url}") format("woff2");font-weight:${font.weight};font-style:normal;font-display:swap;}`;
    })
    .join('\n');
}

export interface SiteCssOptions {
  /** Include @font-face rules (default true). Preview docs keep them in a separate style tag. */
  fonts?: boolean;
}

export function buildSiteCss(rawTheme: Theme, mode: FontMode = 'preview', options: SiteCssOptions = {}): string {
  const theme = normalizeTheme(rawTheme);
  const c = theme.colors;
  const d = deriveColors(c);
  const heading = FONTS[theme.headingFont];
  const body = FONTS[theme.bodyFont];
  const fontFaces = options.fonts === false ? '' : `${buildFontFaceCss(theme, mode)}\n`;

  return `${fontFaces}:root{
  --nx-primary:${c.primary};
  --nx-accent:${c.accent};
  --nx-bg:${c.bg};
  --nx-surface:${c.surface};
  --nx-text:${c.text};
  --nx-muted:${c.muted};
  --nx-border:${c.border};
  --nx-on-primary:${d.onPrimary};
  --nx-on-accent:${d.onAccent};
  --nx-on-gradient:${d.onGradient};
  --nx-on-gradient-inverse:${d.onGradientInverse};
  --nx-font-heading:${heading.stack};
  --nx-font-body:${body.stack};
  --nx-radius:${theme.radius}px;
  --nx-gutter:clamp(20px, 4vw, 48px);
  --nx-dark:#0b0e15;
  --nx-dark-surface:#141925;
  --nx-dark-text:#f5f7fb;
  --nx-dark-muted:#9da8be;
  --nx-dark-border:#262e42;
  --nx-error:#c0392b;
}
*,*::before,*::after{box-sizing:border-box}
html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{margin:0;font-family:var(--nx-font-body);background:var(--nx-bg);color:var(--nx-text);line-height:1.6;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility;overflow-x:clip}
img,svg{display:block;max-width:100%}
img{height:auto}
a{color:inherit}
button,input,textarea,select{font:inherit;color:inherit}
button{cursor:pointer}
h1,h2,h3,h4,p,figure,blockquote{margin:0}
:focus-visible{outline:2px solid var(--nx-primary);outline-offset:3px;border-radius:4px}
::selection{background:var(--nx-primary);color:var(--nx-on-primary)}
.nx-skip-link{position:absolute;left:16px;top:-80px;z-index:200;background:var(--nx-text);color:var(--nx-bg);padding:10px 16px;border-radius:10px;font-weight:700;text-decoration:none;transition:top .2s}
.nx-skip-link:focus{top:16px}

/* ---------- Header ---------- */
.nx-header{position:sticky;top:0;z-index:80;background:var(--nx-bg);background:color-mix(in srgb,var(--nx-bg) 86%,transparent);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border-bottom:1px solid var(--nx-border)}
.nx-header-inner{max-width:1240px;margin-inline:auto;padding:14px var(--nx-gutter);display:flex;align-items:center;justify-content:space-between;gap:24px;position:relative}
.nx-brand{display:inline-flex;align-items:center;gap:10px;text-decoration:none;font-family:var(--nx-font-heading);font-weight:700;font-size:1.22rem;letter-spacing:-.025em;line-height:1;color:var(--nx-text);white-space:nowrap}
.nx-brand-mark{width:30px;height:30px;flex:none;border-radius:9px;display:inline-flex;align-items:center;justify-content:center;background:linear-gradient(135deg,var(--nx-primary),var(--nx-accent));color:var(--nx-on-gradient);box-shadow:0 6px 16px color-mix(in srgb,var(--nx-primary) 28%,transparent)}
.nx-brand-mark svg{width:18px;height:18px}
.nx-nav{display:flex;align-items:center;gap:28px}
.nx-nav-links{display:flex;align-items:center;gap:26px;list-style:none;margin:0;padding:0}
.nx-nav-link{text-decoration:none;font-size:.93rem;font-weight:500;color:var(--nx-muted);transition:color .2s;position:relative;padding:4px 0}
.nx-nav-link:hover{color:var(--nx-text)}
.nx-nav-link[aria-current="page"]{color:var(--nx-text);font-weight:600}
.nx-nav-link[aria-current="page"]::after{content:"";position:absolute;left:0;right:0;bottom:-3px;height:2px;border-radius:2px;background:var(--nx-primary)}
.nx-nav-toggle{display:none;align-items:center;justify-content:center;width:42px;height:42px;border-radius:12px;border:1px solid var(--nx-border);background:var(--nx-surface);color:var(--nx-text);padding:0}
.nx-nav-toggle svg{width:20px;height:20px}
.nx-nav-toggle .nx-icon-close{display:none}
.nx-header.nx-nav-open .nx-nav-toggle .nx-icon-close{display:block}
.nx-header.nx-nav-open .nx-nav-toggle .nx-icon-menu{display:none}

/* ---------- Buttons ---------- */
.nx-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:0 22px;border-radius:calc(var(--nx-r, var(--nx-radius)) * .62);border:1.5px solid transparent;font-family:var(--nx-font-body);font-weight:600;font-size:.95rem;line-height:1;text-decoration:none;white-space:nowrap;transition:transform .18s ease,background .18s ease,border-color .18s ease,box-shadow .18s ease;cursor:pointer}
.nx-btn:hover{transform:translateY(-2px)}
.nx-btn:active{transform:translateY(0)}
.nx-btn-primary{background:var(--nx-btn-bg,var(--nx-primary));color:var(--nx-btn-fg,var(--nx-on-primary));box-shadow:0 8px 22px rgba(0,0,0,.14)}
.nx-btn-outline{background:transparent;border-color:currentColor;color:inherit}
.nx-btn-outline:hover{background:color-mix(in srgb,currentColor 10%,transparent)}
.nx-btn-sm{min-height:40px;padding:0 17px;font-size:.88rem}
.nx-actions{display:flex;flex-wrap:wrap;gap:12px;margin-top:28px}
.nx-align-center .nx-actions{justify-content:center}

/* ---------- Shared blocks ---------- */
.nx-main{display:block}
.nx-block{position:relative;--nx-r:var(--nx-radius);--nx-card-bg:var(--nx-surface);--nx-card-border:var(--nx-border);--nx-local-muted:var(--nx-muted);--nx-eyebrow-bg:color-mix(in srgb,var(--nx-primary) 13%,transparent);--nx-eyebrow-color:var(--nx-primary);--nx-icon-bg:color-mix(in srgb,var(--nx-primary) 13%,transparent);--nx-icon-color:var(--nx-primary);--nx-field-bg:var(--nx-surface)}
.nx-radius-default{--nx-r:var(--nx-radius)}
.nx-radius-sharp{--nx-r:0px}
.nx-radius-soft{--nx-r:8px}
.nx-radius-round{--nx-r:22px}
.nx-radius-pill{--nx-r:999px}
.nx-pad-sm{padding-block:clamp(26px,4vw,44px)}
.nx-pad-md{padding-block:clamp(38px,5.5vw,68px)}
.nx-pad-lg{padding-block:clamp(52px,7.5vw,96px)}
.nx-pad-xl{padding-block:clamp(62px,9vw,124px)}
.nx-bg-none{background:transparent}
.nx-bg-surface{background:var(--nx-surface);color:var(--nx-text);--nx-card-bg:var(--nx-bg)}
.nx-bg-soft{background:var(--nx-surface);background:color-mix(in srgb,var(--nx-primary) 8%,var(--nx-surface));color:var(--nx-text)}
.nx-bg-primary{background:var(--nx-primary);color:var(--nx-on-primary);--nx-btn-bg:var(--nx-on-primary);--nx-btn-fg:var(--nx-primary);--nx-card-bg:color-mix(in srgb,var(--nx-on-primary) 10%,transparent);--nx-card-border:color-mix(in srgb,var(--nx-on-primary) 24%,transparent);--nx-local-muted:currentColor;--nx-eyebrow-bg:color-mix(in srgb,var(--nx-on-primary) 15%,transparent);--nx-eyebrow-color:inherit;--nx-icon-bg:color-mix(in srgb,var(--nx-on-primary) 15%,transparent);--nx-icon-color:inherit;--nx-field-bg:color-mix(in srgb,var(--nx-on-primary) 10%,transparent)}
.nx-bg-accent{background:var(--nx-accent);color:var(--nx-on-accent);--nx-btn-bg:var(--nx-on-accent);--nx-btn-fg:var(--nx-accent);--nx-card-bg:color-mix(in srgb,var(--nx-on-accent) 10%,transparent);--nx-card-border:color-mix(in srgb,var(--nx-on-accent) 24%,transparent);--nx-local-muted:currentColor;--nx-eyebrow-bg:color-mix(in srgb,var(--nx-on-accent) 15%,transparent);--nx-eyebrow-color:inherit;--nx-icon-bg:color-mix(in srgb,var(--nx-on-accent) 15%,transparent);--nx-icon-color:inherit;--nx-field-bg:color-mix(in srgb,var(--nx-on-accent) 10%,transparent)}
.nx-bg-gradient{background:linear-gradient(135deg,var(--nx-primary),var(--nx-accent));color:var(--nx-on-gradient);--nx-btn-bg:var(--nx-on-gradient);--nx-btn-fg:var(--nx-on-gradient-inverse);--nx-card-bg:color-mix(in srgb,var(--nx-on-gradient) 10%,transparent);--nx-card-border:color-mix(in srgb,var(--nx-on-gradient) 24%,transparent);--nx-local-muted:currentColor;--nx-eyebrow-bg:color-mix(in srgb,var(--nx-on-gradient) 15%,transparent);--nx-eyebrow-color:inherit;--nx-icon-bg:color-mix(in srgb,var(--nx-on-gradient) 15%,transparent);--nx-icon-color:inherit;--nx-field-bg:color-mix(in srgb,var(--nx-on-gradient) 10%,transparent)}
.nx-bg-dark{background:var(--nx-dark);color:var(--nx-dark-text);--nx-card-bg:var(--nx-dark-surface);--nx-card-border:var(--nx-dark-border);--nx-local-muted:var(--nx-dark-muted);--nx-btn-bg:#ffffff;--nx-btn-fg:#0d1017;--nx-eyebrow-bg:color-mix(in srgb,var(--nx-accent) 18%,transparent);--nx-eyebrow-color:var(--nx-accent);--nx-icon-bg:color-mix(in srgb,var(--nx-accent) 16%,transparent);--nx-icon-color:var(--nx-accent);--nx-field-bg:var(--nx-dark-surface);--nx-error:#ffb4a8}
.nx-bg-primary .nx-muted,.nx-bg-accent .nx-muted,.nx-bg-gradient .nx-muted{color:inherit;opacity:.84}
.nx-bg-primary .nx-btn-outline,.nx-bg-accent .nx-btn-outline,.nx-bg-gradient .nx-btn-outline{color:inherit}
.nx-bg-primary .nx-plan-badge,.nx-bg-accent .nx-plan-badge,.nx-bg-gradient .nx-plan-badge,.nx-bg-dark .nx-plan-badge{background:var(--nx-btn-bg);color:var(--nx-btn-fg)}
.nx-bg-primary .nx-pricing-card.nx-featured,.nx-bg-accent .nx-pricing-card.nx-featured,.nx-bg-gradient .nx-pricing-card.nx-featured{border-color:var(--nx-on-primary)}
.nx-bg-dark .nx-pricing-card.nx-featured{border-color:var(--nx-accent)}
.nx-container{width:100%;max-width:1160px;margin-inline:auto;padding-inline:var(--nx-gutter)}
.nx-width-narrow>.nx-container{max-width:800px}
.nx-width-contained>.nx-container{max-width:1160px}
.nx-width-wide>.nx-container{max-width:1360px}
.nx-width-full>.nx-container{max-width:none}
.nx-muted{color:var(--nx-local-muted)}
.nx-eyebrow{display:inline-flex;align-items:center;gap:8px;width:fit-content;margin:0 0 20px;padding:7px 13px;border-radius:999px;background:var(--nx-eyebrow-bg);color:var(--nx-eyebrow-color);font-family:var(--nx-font-body);font-size:.75rem;font-weight:700;letter-spacing:.11em;text-transform:uppercase;line-height:1.2}
.nx-eyebrow::before{content:"";width:6px;height:6px;border-radius:50%;background:currentColor;flex:none}
.nx-align-center .nx-eyebrow{margin-inline:auto}
.nx-section-head{max-width:720px;margin-bottom:clamp(30px,4.5vw,52px)}
.nx-align-center .nx-section-head{margin-inline:auto;text-align:center}
.nx-section-head .nx-section-title{margin-bottom:16px}
.nx-section-head .nx-lead{margin:0}
.nx-hero-title,.nx-section-title,.nx-cta-title{font-family:var(--nx-font-heading);font-weight:700;line-height:1.06;letter-spacing:-.035em;text-wrap:balance;color:inherit}
.nx-hero-title{font-size:clamp(2.55rem,5.6vw,4.7rem);margin-bottom:22px}
.nx-section-title{font-size:clamp(2rem,3.8vw,3.15rem)}
.nx-lead{font-size:clamp(1.04rem,1.4vw,1.2rem);line-height:1.65;color:var(--nx-local-muted)}
.nx-icon-box{width:48px;height:48px;border-radius:calc(var(--nx-r) * .55);background:var(--nx-icon-bg);color:var(--nx-icon-color);display:inline-flex;align-items:center;justify-content:center;flex:none}
.nx-icon-box svg{width:22px;height:22px}
.nx-check{width:22px;height:22px;border-radius:50%;background:var(--nx-icon-bg);color:var(--nx-icon-color);display:inline-flex;align-items:center;justify-content:center;flex:none;margin-top:1px}
.nx-check svg{width:13px;height:13px}

/* ---------- Hero ---------- */
.nx-hero-grid{display:grid;grid-template-columns:minmax(0,1.06fr) minmax(0,.94fr);gap:clamp(36px,6vw,78px);align-items:center}
.nx-hero-grid.nx-hero-no-media{grid-template-columns:minmax(0,1fr)}
.nx-hero-grid.nx-hero-no-media .nx-hero-copy{max-width:780px}
.nx-hero-copy{max-width:620px}
.nx-hero-subtitle{max-width:560px;margin:0}
.nx-align-center .nx-hero-subtitle,.nx-hero-centered .nx-hero-subtitle{margin-inline:auto}
.nx-hero-note{display:flex;align-items:center;gap:8px;margin:18px 0 0;font-size:.85rem;color:var(--nx-local-muted);font-weight:500}
.nx-hero-note svg{width:15px;height:15px;flex:none;color:var(--nx-icon-color)}
.nx-align-center .nx-hero-note,.nx-hero-centered .nx-hero-note{justify-content:center}
.nx-hero-visual{position:relative;z-index:0}
.nx-hero-visual::before{content:"";position:absolute;inset:12% -5% -7% 10%;z-index:-1;border-radius:42px;background:linear-gradient(135deg,var(--nx-primary),var(--nx-accent));filter:blur(48px);opacity:.24;pointer-events:none}
.nx-hero-visual img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:calc(var(--nx-r) * 1.1);border:1px solid var(--nx-card-border);box-shadow:0 30px 80px rgba(0,0,0,.2)}
.nx-hero-centered{max-width:880px;margin-inline:auto;text-align:center}
.nx-hero-centered .nx-hero-copy{max-width:780px;margin-inline:auto}
.nx-hero-centered .nx-hero-visual{max-width:980px;margin:clamp(36px,5vw,58px) auto 0}
.nx-hero-centered .nx-hero-visual img{aspect-ratio:16/9}

/* ---------- Logos ---------- */
.nx-logos-title{font-family:var(--nx-font-body);font-size:.78rem;font-weight:700;letter-spacing:.13em;text-transform:uppercase;color:var(--nx-local-muted);text-align:center;margin:0 0 24px}
.nx-logos-row{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:16px 46px}
.nx-logo-item{display:inline-flex;align-items:center;gap:9px;font-family:var(--nx-font-heading);font-weight:700;font-size:1.24rem;letter-spacing:-.025em;opacity:.74}
.nx-logo-dot{width:10px;height:10px;background:var(--nx-primary);transform:rotate(45deg);border-radius:2px;flex:none}
.nx-logo-item:nth-child(2n) .nx-logo-dot{background:var(--nx-accent);border-radius:50%;transform:none}
.nx-logo-item:nth-child(3n) .nx-logo-dot{background:currentColor;transform:rotate(0);clip-path:polygon(50% 0,100% 100%,0 100%)}

/* ---------- Features ---------- */
.nx-cols-1{--nx-cols:1}
.nx-cols-2{--nx-cols:2}
.nx-cols-3{--nx-cols:3}
.nx-cols-4{--nx-cols:4}
.nx-features-grid{display:grid;grid-template-columns:repeat(var(--nx-cols,3),minmax(0,1fr));gap:clamp(16px,2vw,24px)}
.nx-feature-card{display:flex;flex-direction:column;gap:11px;padding:clamp(24px,2.8vw,34px);background:var(--nx-card-bg);border:1px solid var(--nx-card-border);border-radius:var(--nx-r);transition:transform .25s ease,box-shadow .25s ease,border-color .25s ease}
.nx-feature-card:hover{transform:translateY(-4px);box-shadow:0 20px 44px rgba(0,0,0,.1)}
.nx-features.nx-align-center .nx-feature-card{align-items:center;text-align:center}
.nx-feature-card .nx-icon-box{margin-bottom:7px}
.nx-feature-title{font-family:var(--nx-font-heading);font-size:1.26rem;font-weight:700;line-height:1.25;letter-spacing:-.02em}
.nx-feature-text{color:var(--nx-local-muted);font-size:.96rem;line-height:1.65}

/* ---------- Split ---------- */
.nx-split-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(36px,6vw,82px);align-items:center}
.nx-split-grid.nx-split-no-media{grid-template-columns:minmax(0,1fr)}
.nx-split-grid.nx-split-no-media .nx-split-copy{max-width:760px}
.nx-split-image-left .nx-split-media{order:-1}
.nx-split-media img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:calc(var(--nx-r) * 1.08);border:1px solid var(--nx-card-border);box-shadow:0 26px 64px rgba(0,0,0,.16)}
.nx-split-copy .nx-section-title{font-size:clamp(1.95rem,3.5vw,3rem);margin-bottom:18px}
.nx-split-body{color:var(--nx-local-muted);font-size:1.04rem;line-height:1.72;margin-bottom:22px}
.nx-checklist{list-style:none;padding:0;margin:0 0 28px;display:grid;gap:12px}
.nx-checklist li{display:flex;align-items:flex-start;gap:12px;font-weight:500;font-size:.98rem}
.nx-split-copy .nx-actions{margin-top:0}

/* ---------- Stats ---------- */
.nx-stats-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:24px}
.nx-stat{padding:6px 0 6px 22px;border-left:2px solid color-mix(in srgb,currentColor 26%,transparent)}
.nx-stat-value{font-family:var(--nx-font-heading);font-size:clamp(2.25rem,4vw,3.35rem);font-weight:700;line-height:1;letter-spacing:-.04em;margin-bottom:10px}
.nx-stat-label{color:var(--nx-local-muted);font-size:.93rem;font-weight:500;margin:0}
.nx-align-center .nx-stat{padding-left:0;border-left:0;text-align:center}

/* ---------- Gallery ---------- */
.nx-gallery-grid{display:grid;grid-template-columns:repeat(var(--nx-cols,3),minmax(0,1fr));gap:clamp(16px,2.3vw,28px)}
.nx-gallery-item{min-width:0}
.nx-gallery-media{overflow:hidden;aspect-ratio:4/3;border-radius:var(--nx-r);border:1px solid var(--nx-card-border);background:var(--nx-card-bg)}
.nx-cols-2 .nx-gallery-media{aspect-ratio:16/11}
.nx-gallery-media img{width:100%;height:100%;object-fit:cover;transition:transform .65s cubic-bezier(.2,.7,.2,1)}
.nx-gallery-item:hover .nx-gallery-media img{transform:scale(1.045)}
.nx-gallery-caption{display:flex;align-items:baseline;justify-content:space-between;gap:12px;padding:14px 4px 0}
.nx-gallery-title{font-family:var(--nx-font-heading);font-size:1.1rem;font-weight:700;letter-spacing:-.02em;line-height:1.3}
.nx-gallery-tag{font-size:.72rem;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:var(--nx-local-muted);white-space:nowrap}

/* ---------- Pricing ---------- */
.nx-pricing-grid{display:grid;grid-template-columns:repeat(var(--nx-tier-cols,3),minmax(0,1fr));gap:22px;align-items:stretch;max-width:1120px;margin-inline:auto}
.nx-pricing-grid[data-cols="2"]{max-width:880px}
.nx-pricing-grid[data-cols="1"]{max-width:480px}
.nx-pricing-card{position:relative;display:flex;flex-direction:column;padding:clamp(26px,3vw,36px);background:var(--nx-card-bg);border:1px solid var(--nx-card-border);border-radius:calc(var(--nx-r) * 1.04);min-width:0}
.nx-pricing-card.nx-featured{border:2px solid var(--nx-primary);box-shadow:0 26px 60px color-mix(in srgb,var(--nx-primary) 22%,transparent);transform:translateY(-8px)}
.nx-plan-badge{position:absolute;top:-13px;left:50%;transform:translateX(-50%);padding:6px 14px;border-radius:999px;background:var(--nx-primary);color:var(--nx-on-primary);font-size:.68rem;font-weight:800;letter-spacing:.1em;text-transform:uppercase;white-space:nowrap;line-height:1.2}
.nx-plan-name{font-family:var(--nx-font-body);font-size:.78rem;font-weight:800;letter-spacing:.11em;text-transform:uppercase;color:var(--nx-local-muted);margin-bottom:14px}
.nx-plan-price{display:flex;align-items:baseline;gap:6px;margin-bottom:12px;font-family:var(--nx-font-heading)}
.nx-plan-amount{font-size:clamp(2.4rem,3.8vw,3.2rem);font-weight:700;line-height:1;letter-spacing:-.04em}
.nx-plan-period{font-family:var(--nx-font-body);font-size:.9rem;font-weight:500;color:var(--nx-local-muted)}
.nx-plan-desc{color:var(--nx-local-muted);font-size:.94rem;line-height:1.55;margin-bottom:22px}
.nx-plan-features{list-style:none;padding:20px 0 0;margin:0 0 28px;border-top:1px solid var(--nx-card-border);display:grid;gap:11px;align-content:start;flex:1}
.nx-plan-features li{display:flex;align-items:flex-start;gap:10px;font-size:.93rem;line-height:1.45}
.nx-plan-features .nx-check{width:20px;height:20px}
.nx-plan-features .nx-check svg{width:12px;height:12px}
.nx-pricing-card .nx-btn{width:100%}

/* ---------- Testimonials ---------- */
.nx-testimonials-grid{display:grid;grid-template-columns:repeat(var(--nx-cols,2),minmax(0,1fr));gap:22px}
.nx-quote-card{display:flex;flex-direction:column;gap:22px;padding:clamp(26px,3vw,36px);background:var(--nx-card-bg);border:1px solid var(--nx-card-border);border-radius:calc(var(--nx-r) * 1.04);min-width:0}
.nx-quote-mark{width:30px;height:30px;color:var(--nx-icon-color)}
.nx-quote-mark svg{width:30px;height:30px}
.nx-quote-text{flex:1;font-family:var(--nx-font-heading);font-size:clamp(1.16rem,1.65vw,1.42rem);font-weight:500;line-height:1.45;letter-spacing:-.015em}
.nx-quote-person{display:flex;align-items:center;gap:14px}
.nx-avatar{width:48px;height:48px;border-radius:50%;object-fit:cover;flex:none;border:1px solid var(--nx-card-border);background:var(--nx-card-bg)}
.nx-avatar-initials{width:48px;height:48px;border-radius:50%;flex:none;display:inline-flex;align-items:center;justify-content:center;background:var(--nx-primary);color:var(--nx-on-primary);font-weight:700;font-size:.92rem;letter-spacing:.02em}
.nx-quote-name{font-weight:700;font-size:.96rem;line-height:1.3}
.nx-quote-role{color:var(--nx-local-muted);font-size:.85rem;margin-top:3px}

/* ---------- FAQ ---------- */
.nx-faq-list{display:grid;gap:12px}
.nx-faq-item{background:var(--nx-card-bg);border:1px solid var(--nx-card-border);border-radius:var(--nx-r);padding:0 24px;transition:border-color .2s ease}
.nx-faq-item[open]{border-color:color-mix(in srgb,var(--nx-primary) 46%,var(--nx-card-border))}
.nx-faq-item summary{list-style:none;display:flex;align-items:center;justify-content:space-between;gap:20px;padding:21px 0;cursor:pointer;font-family:var(--nx-font-heading);font-weight:700;font-size:clamp(1.02rem,1.35vw,1.18rem);line-height:1.35;letter-spacing:-.015em}
.nx-faq-item summary::-webkit-details-marker{display:none}
.nx-faq-icon{width:28px;height:28px;border-radius:50%;border:1px solid var(--nx-card-border);display:inline-flex;align-items:center;justify-content:center;flex:none;transition:transform .25s ease,background .25s ease,color .25s ease,border-color .25s ease}
.nx-faq-icon svg{width:14px;height:14px}
.nx-faq-item[open] .nx-faq-icon{transform:rotate(45deg);background:var(--nx-primary);color:var(--nx-on-primary);border-color:transparent}
.nx-bg-primary .nx-faq-item[open] .nx-faq-icon,.nx-bg-accent .nx-faq-item[open] .nx-faq-icon,.nx-bg-gradient .nx-faq-item[open] .nx-faq-icon{background:var(--nx-btn-bg);color:var(--nx-btn-fg)}
.nx-faq-answer{padding:0 44px 24px 0;color:var(--nx-local-muted);line-height:1.72;font-size:.97rem}

/* ---------- CTA ---------- */
.nx-cta{overflow:hidden}
.nx-cta::before{content:"";position:absolute;width:520px;height:520px;right:-160px;top:-260px;border-radius:50%;border:1px solid color-mix(in srgb,currentColor 18%,transparent);box-shadow:0 0 0 70px color-mix(in srgb,currentColor 4%,transparent),0 0 0 150px color-mix(in srgb,currentColor 3%,transparent);pointer-events:none}
.nx-cta-inner{position:relative;z-index:1;max-width:860px;margin-inline:auto;text-align:center}
.nx-align-left .nx-cta-inner{margin-inline:0;text-align:left}
.nx-cta-title{font-size:clamp(2.25rem,4.8vw,3.9rem);margin-bottom:18px}
.nx-cta-text{font-size:clamp(1.02rem,1.45vw,1.18rem);line-height:1.65;color:var(--nx-local-muted);max-width:620px;margin-inline:auto}
.nx-align-left .nx-cta-text{margin-inline:0}
.nx-cta.nx-align-left .nx-actions{justify-content:flex-start}

/* ---------- Contact ---------- */
.nx-contact-grid{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);gap:clamp(32px,5.5vw,72px);align-items:start}
.nx-contact-copy .nx-section-title{margin-bottom:16px;font-size:clamp(2rem,3.6vw,3rem)}
.nx-contact-text{color:var(--nx-local-muted);font-size:1.04rem;line-height:1.7;margin-bottom:28px;max-width:480px}
.nx-contact-list{list-style:none;padding:0;margin:0;display:grid;gap:18px}
.nx-contact-item{display:flex;align-items:flex-start;gap:14px}
.nx-contact-item .nx-icon-box{width:42px;height:42px;border-radius:calc(var(--nx-r) * .5)}
.nx-contact-item .nx-icon-box svg{width:19px;height:19px}
.nx-contact-label{display:block;font-size:.72rem;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:var(--nx-local-muted);margin-bottom:3px}
.nx-contact-value{font-weight:600;font-size:.97rem;overflow-wrap:anywhere;text-decoration:none}
a.nx-contact-value:hover{text-decoration:underline;text-underline-offset:3px}
.nx-form-card{padding:clamp(24px,3.4vw,40px);background:var(--nx-card-bg);border:1px solid var(--nx-card-border);border-radius:calc(var(--nx-r) * 1.04)}
.nx-form-title{font-family:var(--nx-font-heading);font-size:clamp(1.4rem,2.2vw,1.75rem);font-weight:700;letter-spacing:-.02em;margin-bottom:22px}
.nx-form-row{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.nx-field{display:flex;flex-direction:column;gap:8px;margin-bottom:16px;min-width:0}
.nx-form-row .nx-field{margin-bottom:0}
.nx-form-row + .nx-field{margin-top:16px}
.nx-field label{font-size:.82rem;font-weight:700;letter-spacing:.015em}
.nx-input{width:100%;min-height:48px;padding:12px 14px;border-radius:calc(var(--nx-r) * .5);border:1px solid var(--nx-card-border);background:var(--nx-field-bg,var(--nx-surface));color:inherit;font:inherit;font-size:.95rem;transition:border-color .2s ease,box-shadow .2s ease}
textarea.nx-input{min-height:132px;resize:vertical}
.nx-input::placeholder{color:var(--nx-local-muted);opacity:.72}
.nx-input:focus{outline:none;border-color:var(--nx-primary);box-shadow:0 0 0 3px color-mix(in srgb,var(--nx-primary) 24%,transparent)}
.nx-bg-primary .nx-input:focus,.nx-bg-accent .nx-input:focus,.nx-bg-gradient .nx-input:focus{border-color:currentColor}
.nx-form-note{margin-top:14px;font-size:.84rem;color:var(--nx-local-muted);line-height:1.5}
.nx-form-status{margin-top:12px;font-size:.9rem;font-weight:600;min-height:1.2em}
.nx-form-status[data-state="error"]{color:var(--nx-error)}
.nx-form-card .nx-btn{width:100%;margin-top:4px}

/* ---------- Team ---------- */
.nx-team-grid{display:grid;grid-template-columns:repeat(var(--nx-cols,3),minmax(0,1fr));gap:24px}
.nx-team-card{overflow:hidden;background:var(--nx-card-bg);border:1px solid var(--nx-card-border);border-radius:calc(var(--nx-r) * 1.04);min-width:0}
.nx-team-photo{aspect-ratio:1/1;overflow:hidden;background:var(--nx-card-bg)}
.nx-team-photo img{width:100%;height:100%;object-fit:cover;transition:transform .6s cubic-bezier(.2,.7,.2,1)}
.nx-team-card:hover .nx-team-photo img{transform:scale(1.035)}
.nx-team-body{padding:22px 24px 26px}
.nx-team-placeholder{display:flex;align-items:center;justify-content:center;background:var(--nx-icon-bg)}
.nx-team-placeholder .nx-avatar-initials{width:92px;height:92px;font-size:1.7rem}
.nx-team-name{font-family:var(--nx-font-heading);font-size:1.22rem;font-weight:700;letter-spacing:-.02em;margin-bottom:5px}
.nx-team-role{font-size:.75rem;font-weight:800;letter-spacing:.09em;text-transform:uppercase;color:var(--nx-eyebrow-color);margin-bottom:12px}
.nx-team-bio{color:var(--nx-local-muted);font-size:.93rem;line-height:1.62}

/* ---------- Rich text & image & spacer ---------- */
.nx-richtext .nx-section-head{margin-bottom:22px}
.nx-richtext .nx-section-title{margin-bottom:20px}
.nx-prose{color:var(--nx-local-muted);font-size:clamp(1.02rem,1.35vw,1.12rem);line-height:1.8}
.nx-prose p{margin-bottom:1.1em}
.nx-prose p:last-child{margin-bottom:0}
.nx-prose p:first-child{color:inherit;font-size:1.14em;line-height:1.65}
.nx-image-figure img{width:100%;border-radius:calc(var(--nx-r) * 1.08);border:1px solid var(--nx-card-border);background:var(--nx-card-bg)}
.nx-image-figure.nx-aspect-wide img{aspect-ratio:16/9;object-fit:cover}
.nx-image-figure.nx-aspect-square img{aspect-ratio:1/1;object-fit:cover}
.nx-image-figure.nx-aspect-portrait img{aspect-ratio:4/5;object-fit:cover}
.nx-image-caption{margin-top:12px;text-align:center;color:var(--nx-local-muted);font-size:.85rem}
.nx-spacer{padding-block:0}
.nx-spacer-inner{height:48px}
.nx-spacer-sm .nx-spacer-inner{height:24px}
.nx-spacer-md .nx-spacer-inner{height:56px}
.nx-spacer-lg .nx-spacer-inner{height:96px}
.nx-spacer-xl .nx-spacer-inner{height:140px}
.nx-empty-state{min-height:52vh;display:grid;place-items:center;text-align:center;padding:80px 24px;color:var(--nx-muted)}
.nx-empty-state h2{font-family:var(--nx-font-heading);font-size:1.8rem;color:var(--nx-text);margin-bottom:8px;letter-spacing:-.02em}

/* ---------- Footer ---------- */
.nx-footer{border-top:1px solid var(--nx-border);background:var(--nx-surface);color:var(--nx-text);padding:clamp(44px,6vw,72px) 0 26px}
.nx-footer-grid{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,.7fr);gap:40px;padding-bottom:36px;border-bottom:1px solid var(--nx-border)}
.nx-footer .nx-brand{margin-bottom:16px}
.nx-footer-text{color:var(--nx-muted);max-width:430px;font-size:.95rem;line-height:1.7;margin-bottom:14px}
.nx-footer-email{display:inline-block;color:var(--nx-text);font-weight:600;font-size:.95rem;text-decoration:none;border-bottom:1px solid var(--nx-primary);padding-bottom:2px}
.nx-footer-nav-title{font-size:.72rem;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:var(--nx-muted);margin-bottom:16px}
.nx-footer-links{list-style:none;padding:0;margin:0;display:grid;gap:10px}
.nx-footer-links a{color:var(--nx-muted);text-decoration:none;font-size:.93rem;transition:color .2s ease}
.nx-footer-links a:hover{color:var(--nx-primary)}
.nx-footer-bottom{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px 20px;padding-top:24px;color:var(--nx-muted);font-size:.83rem}
.nx-footer-bottom a{color:inherit;text-decoration:none}
.nx-footer-bottom a:hover{color:var(--nx-text)}

/* ---------- Motion ---------- */
.nx-js .nx-reveal{opacity:0;transform:translateY(18px);transition:opacity .65s ease,transform .65s ease}
.nx-js .nx-reveal.nx-in{opacity:1;transform:none}
.nx-js .nx-reveal.nx-in.nx-feature-card:hover{transform:translateY(-4px)}

/* ---------- Visibility utilities ---------- */
@media (min-width:1024px){.nx-hide-desktop{display:none !important}}
@media (min-width:640px) and (max-width:1023px){.nx-hide-tablet{display:none !important}}
@media (max-width:639px){.nx-hide-mobile{display:none !important}}

/* ---------- Responsive ---------- */
@media (max-width:1024px){
  .nx-cols-4{--nx-cols:2}
  .nx-hero-title{font-size:clamp(2.4rem,6.4vw,4.1rem)}
}
@media (max-width:980px){
  .nx-pricing-grid{grid-template-columns:1fr;max-width:520px}
  .nx-pricing-card.nx-featured{transform:none}
}
@media (max-width:900px){
  .nx-hero-grid,.nx-split-grid,.nx-contact-grid{grid-template-columns:1fr;gap:36px}
  .nx-split-image-left .nx-split-media{order:0}
  .nx-hero-visual{max-width:680px;margin-inline:auto}
  .nx-hero-centered .nx-hero-visual{margin:36px auto 0}
  .nx-team-grid{--nx-cols:2}
  .nx-testimonials-grid{--nx-cols:1}
  .nx-cols-3{--nx-cols:2}
  .nx-contact-copy{max-width:640px}
}
@media (max-width:860px){
  .nx-nav-toggle{display:inline-flex}
  .nx-nav{display:none;position:absolute;top:100%;left:0;right:0;flex-direction:column;align-items:stretch;gap:14px;padding:16px var(--nx-gutter) 22px;background:var(--nx-surface);border-bottom:1px solid var(--nx-border);box-shadow:0 24px 48px rgba(0,0,0,.16)}
  .nx-header.nx-nav-open .nx-nav{display:flex}
  .nx-nav-links{flex-direction:column;align-items:stretch;gap:2px}
  .nx-nav-link{padding:12px 10px;border-radius:10px;font-size:1rem}
  .nx-nav-link:hover,.nx-nav-link[aria-current="page"]{background:color-mix(in srgb,var(--nx-primary) 9%,transparent)}
  .nx-nav-link[aria-current="page"]::after{display:none}
  .nx-nav-cta{width:100%}
}
@media (max-width:720px){
  .nx-cols-2,.nx-cols-3,.nx-cols-4{--nx-cols:1}
  .nx-team-grid{--nx-cols:1}
  .nx-hero-title{font-size:clamp(2.25rem,10vw,3.1rem)}
  .nx-section-title{font-size:clamp(1.85rem,7.5vw,2.5rem)}
  .nx-gallery-caption{flex-direction:column;gap:3px}
  .nx-gallery-tag{white-space:normal}
  .nx-footer-grid{grid-template-columns:1fr;gap:28px}
  .nx-stats-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:22px 16px}
  .nx-stat{padding-left:16px}
  .nx-faq-item{padding:0 18px}
  .nx-faq-answer{padding-right:0}
}
@media (max-width:560px){
  .nx-form-row{grid-template-columns:1fr;gap:0}
  .nx-form-row .nx-field{margin-bottom:16px}
  .nx-form-row + .nx-field{margin-top:0}
  .nx-actions{gap:10px}
  .nx-hero .nx-actions .nx-btn,.nx-cta .nx-actions .nx-btn{flex:1 1 100%}
  .nx-hero-visual::before{filter:blur(34px);opacity:.2}
  .nx-quote-card{padding:24px}
  .nx-btn{min-height:46px;padding:0 18px}
  .nx-logo-item{font-size:1.08rem}
  .nx-logos-row{gap:14px 28px}
}
@media (prefers-reduced-motion:reduce){
  html{scroll-behavior:auto}
  *,*::before,*::after{animation-duration:.01ms !important;animation-iteration-count:1 !important;transition-duration:.01ms !important;scroll-behavior:auto !important}
  .nx-js .nx-reveal{opacity:1;transform:none}
}
`;
}
