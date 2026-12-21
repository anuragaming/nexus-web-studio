import { useEffect, useState } from 'react';
import {
  applyThemePreset,
  resetTheme,
  updateThemeColor,
  updateThemeField,
  useAppState,
} from '../lib/store';
import { FONTS, FONT_KEYS, THEME_PRESETS } from '../lib/theme';
import type { FontKey, ThemeColors } from '../lib/types';
import { isHexColor } from '../lib/utils';
import { Icon } from './Icon';

const COLOR_FIELDS: { key: keyof ThemeColors; label: string }[] = [
  { key: 'primary', label: 'Primary' },
  { key: 'accent', label: 'Accent' },
  { key: 'bg', label: 'Page background' },
  { key: 'surface', label: 'Cards & surfaces' },
  { key: 'text', label: 'Body text' },
  { key: 'muted', label: 'Secondary text' },
  { key: 'border', label: 'Borders' },
];

const FONT_PREVIEW: Record<FontKey, string> = {
  jakarta: '"Plus Jakarta Sans Variable", "Plus Jakarta Sans", system-ui, sans-serif',
  fraunces: '"Fraunces Variable", Fraunces, Georgia, serif',
  grotesk: '"Space Grotesk Variable", "Space Grotesk", system-ui, sans-serif',
  mono: '"JetBrains Mono Variable", "JetBrains Mono", ui-monospace, monospace',
};

function expandHex(hex: string): string {
  const clean = hex.trim();
  if (/^#[0-9a-fA-F]{3}$/.test(clean)) {
    return `#${clean[1]}${clean[1]}${clean[2]}${clean[2]}${clean[3]}${clean[3]}`;
  }
  if (/^#[0-9a-fA-F]{6}$/.test(clean)) return clean;
  return '#000000';
}

function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (hex: string) => void }) {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  const valid = isHexColor(draft);

  return (
    <div className="color-field">
      <label className="color-swatch" style={{ background: isHexColor(value) ? value : '#000000' }} title={`Pick ${label.toLowerCase()} colour`}>
        <input
          type="color"
          value={expandHex(value)}
          onChange={(event) => {
            setDraft(event.target.value);
            onChange(event.target.value);
          }}
          aria-label={`${label} colour picker`}
        />
      </label>
      <div className="color-meta">
        <span className="color-label">{label}</span>
        <input
          className={`color-hex ${valid ? '' : 'is-invalid'}`}
          value={draft}
          maxLength={7}
          spellCheck={false}
          aria-label={`${label} hex value`}
          onChange={(event) => {
            let next = event.target.value.trim();
            if (next && !next.startsWith('#')) next = `#${next}`;
            setDraft(next);
            if (isHexColor(next)) onChange(next.toLowerCase());
          }}
          onBlur={() => {
            if (!isHexColor(draft)) setDraft(value);
            else setDraft(draft.toLowerCase());
          }}
        />
      </div>
    </div>
  );
}

export function ThemePanel() {
  const state = useAppState();
  const project = state.projects.find((p) => (state.route.name === 'studio' ? p.id === state.route.projectId : false));
  if (!project) return null;
  const theme = project.theme;
  const isCustom = theme.presetId === 'custom';
  const activePreset = THEME_PRESETS.find((p) => p.id === theme.presetId);

  return (
    <div className="inspector-scroll theme-panel">
      <section className="inspector-section">
        <div className="section-heading">
          <h3>Palette presets</h3>
          {isCustom ? <span className="badge badge-violet">Custom</span> : <span className="badge">{activePreset?.name ?? 'Preset'}</span>}
        </div>
        <div className="preset-grid">
          {THEME_PRESETS.map((preset) => {
            const active = theme.presetId === preset.id;
            const c = preset.theme.colors;
            return (
              <button
                key={preset.id}
                type="button"
                className={`preset-card ${active ? 'is-active' : ''}`}
                onClick={() => applyThemePreset(preset.id)}
                aria-pressed={active}
                title={preset.vibe}
              >
                <span className="preset-swatch" style={{ background: c.bg, borderColor: c.border }}>
                  <span style={{ background: c.surface }} />
                  <span style={{ background: c.primary }} />
                  <span style={{ background: c.accent }} />
                  <span style={{ background: c.text }} />
                </span>
                <span className="preset-meta">
                  <strong>{preset.name}</strong>
                  <small>{preset.vibe}</small>
                </span>
                {active && (
                  <span className="preset-check" aria-hidden="true">
                    <Icon name="check" size={12} strokeWidth={2.6} />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      <section className="inspector-section">
        <div className="section-heading">
          <h3>Colours</h3>
          {isCustom && (
            <button type="button" className="link-btn" onClick={() => resetTheme()} title="Restore the original preset palette">
              <Icon name="refresh" size={13} /> Reset
            </button>
          )}
        </div>
        <div className="color-list">
          {COLOR_FIELDS.map((field) => (
            <ColorField
              key={field.key}
              label={field.label}
              value={theme.colors[field.key]}
              onChange={(hex) => updateThemeColor(field.key, hex)}
            />
          ))}
        </div>
        <div className="palette-preview" style={{ background: theme.colors.bg, borderColor: theme.colors.border }}>
          <div className="palette-card" style={{ background: theme.colors.surface, borderColor: theme.colors.border }}>
            <span className="palette-dot" style={{ background: theme.colors.primary }} />
            <div>
              <strong style={{ color: theme.colors.text }}>Card preview</strong>
              <span style={{ color: theme.colors.muted }}>Muted text on surface</span>
            </div>
            <span className="palette-pill" style={{ background: theme.colors.primary, color: '#fff' }}>
              Aa
            </span>
            <span className="palette-pill" style={{ background: theme.colors.accent, color: '#111' }}>
              Aa
            </span>
          </div>
        </div>
        <p className="section-note">
          <Icon name="info" size={13} /> Button text and gradient colours adjust automatically for readability, and the Audit tab
          checks WCAG contrast for you.
        </p>
      </section>

      <section className="inspector-section">
        <div className="section-heading">
          <h3>Typography</h3>
        </div>
        <div className="field">
          <label className="field-label" htmlFor="theme-heading-font">
            Heading font
          </label>
          <div className="select-wrap">
            <select
              id="theme-heading-font"
              className="input select"
              value={theme.headingFont}
              onChange={(event) => updateThemeField({ headingFont: event.target.value as FontKey })}
            >
              {FONT_KEYS.map((key) => (
                <option key={key} value={key}>
                  {FONTS[key].label} — {FONTS[key].note}
                </option>
              ))}
            </select>
            <Icon name="chevron-down" size={15} className="select-caret" />
          </div>
        </div>
        <div className="field">
          <label className="field-label" htmlFor="theme-body-font">
            Body font
          </label>
          <div className="select-wrap">
            <select
              id="theme-body-font"
              className="input select"
              value={theme.bodyFont}
              onChange={(event) => updateThemeField({ bodyFont: event.target.value as FontKey })}
            >
              {FONT_KEYS.map((key) => (
                <option key={key} value={key}>
                  {FONTS[key].label} — {FONTS[key].note}
                </option>
              ))}
            </select>
            <Icon name="chevron-down" size={15} className="select-caret" />
          </div>
        </div>
        <div className="font-preview" style={{ background: theme.colors.surface, borderColor: theme.colors.border }}>
          <p style={{ fontFamily: FONT_PREVIEW[theme.headingFont], color: theme.colors.text }}>
            Design that feels like yours.
          </p>
          <span style={{ fontFamily: FONT_PREVIEW[theme.bodyFont], color: theme.colors.muted }}>
            The quick brown fox jumps over the lazy dog. 0123456789
          </span>
        </div>
        <p className="section-note">
          <Icon name="info" size={13} /> Fonts are bundled with previews and exports, so your typography works offline and needs no
          third-party font service.
        </p>
      </section>

      <section className="inspector-section">
        <div className="section-heading">
          <h3>Corner radius</h3>
          <span className="value-badge">{theme.radius}px</span>
        </div>
        <input
          type="range"
          className="range"
          min={0}
          max={36}
          step={1}
          value={theme.radius}
          onChange={(event) => updateThemeField({ radius: Number(event.target.value) })}
          aria-label="Theme corner radius"
        />
        <div className="range-scale">
          <span>Sharp</span>
          <span>Soft</span>
          <span>Round</span>
        </div>
        <div className="radius-preview-row">
          {[0, 8, 16, 24, 999].map((r) => (
            <button
              key={r}
              type="button"
              className={`radius-chip ${theme.radius === r || (r === 999 && theme.radius >= 30) ? 'is-active' : ''}`}
              onClick={() => updateThemeField({ radius: r === 999 ? 36 : r })}
              aria-label={`Set radius to ${r === 999 ? 36 : r} pixels`}
            >
              <span style={{ borderRadius: r === 999 ? 999 : r, background: theme.colors.primary }} />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
