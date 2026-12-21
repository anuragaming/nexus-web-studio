import { useEffect, useState } from 'react';
import { pageFileName } from '../lib/render';
import {
  activePage,
  activeProject,
  setPageSlug,
  updatePageField,
  updateProjectMeta,
  updateSetting,
  useAppState,
} from '../lib/store';
import type { SiteSettings } from '../lib/types';
import { slugify } from '../lib/utils';
import { Icon } from './Icon';

function LengthMeter({ value, min, max }: { value: number; min: number; max: number }) {
  const state = value === 0 ? 'empty' : value < min ? 'low' : value > max ? 'high' : 'ok';
  const label = value === 0 ? 'Missing' : value < min ? 'Too short' : value > max ? 'Too long' : 'Good length';
  return (
    <span className={`length-meter is-${state}`}>
      <span className="length-value">{value}</span>
      <span className="length-label">{label}</span>
    </span>
  );
}

const SITE_FIELDS: {
  key: keyof SiteSettings;
  label: string;
  hint?: string;
  placeholder?: string;
  multiline?: boolean;
}[] = [
  { key: 'brandName', label: 'Site / brand name', hint: 'Shown in the header, footer, page titles and favicon.' },
  { key: 'navCtaLabel', label: 'Header button label', placeholder: 'e.g. Book a call', hint: 'Leave empty to hide the button in the header.' },
  { key: 'navCtaHref', label: 'Header button link', placeholder: 'page:contact or https://…', hint: 'Use page:slug, #anchor, https://…, mailto:… or tel:…' },
  { key: 'footerText', label: 'Footer blurb', multiline: true },
  { key: 'footerEmail', label: 'Footer email', placeholder: 'hello@yourstudio.com' },
  { key: 'footerNote', label: 'Footer legal line', placeholder: '© 2026 Your Studio. All rights reserved.' },
];

export function PagePanel() {
  const state = useAppState();
  const project = activeProject(state);
  const page = activePage(state);
  const [slugDraft, setSlugDraft] = useState(page?.slug ?? '');

  useEffect(() => {
    setSlugDraft(page?.slug ?? '');
  }, [page?.id, page?.slug]);

  if (!project || !page) return null;
  const pageIndex = project.pages.findIndex((p) => p.id === page.id);
  const slugDirty = slugDraft !== page.slug;
  const previewSlug = slugify(slugDraft || 'page');
  const exportName = pageIndex === 0 ? 'index.html' : `${previewSlug}.html`;

  function commitSlug() {
    if (!page) return;
    if (slugDraft.trim() !== page.slug) setPageSlug(page.id, slugDraft);
    else setSlugDraft(page.slug);
  }

  return (
    <div className="inspector-scroll page-panel">
      <section className="inspector-section">
        <div className="section-heading">
          <h3>Page settings</h3>
          <span className="badge badge-lime">{pageIndex === 0 ? 'Home page' : `Page ${pageIndex + 1}`}</span>
        </div>

        <div className="field">
          <label className="field-label" htmlFor="page-name">
            Page name
          </label>
          <input
            id="page-name"
            className="input"
            type="text"
            value={page.name}
            maxLength={80}
            onChange={(event) => updatePageField(page.id, 'name', event.target.value)}
          />
          <p className="field-hint">Shown in the navigation menu, footer links and browser tab.</p>
        </div>

        <div className="field">
          <label className="field-label" htmlFor="page-slug">
            Page URL
          </label>
          <div className="slug-input">
            <span className="slug-prefix">/</span>
            <input
              id="page-slug"
              className="input"
              type="text"
              value={slugDraft}
              spellCheck={false}
              autoCapitalize="none"
              maxLength={60}
              placeholder="about"
              onChange={(event) => setSlugDraft(event.target.value)}
              onBlur={commitSlug}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  commitSlug();
                  (event.target as HTMLInputElement).blur();
                }
              }}
            />
          </div>
          <p className="field-hint">
            {slugDirty ? (
              <>
                Press Enter or click away to save. It will export as <code>{exportName}</code>.
              </>
            ) : pageIndex === 0 ? (
              <>
                The first page is always exported as <code>index.html</code> — reorder pages to change which page is home.
              </>
            ) : (
              <>
                Exports as <code>{pageFileName(project, page)}</code>. Link to it with <code>page:{page.slug}</code>.
              </>
            )}
          </p>
        </div>
      </section>

      <section className="inspector-section">
        <div className="section-heading">
          <h3>Search &amp; sharing (SEO)</h3>
        </div>

        <div className="field">
          <div className="field-label-row">
            <label className="field-label" htmlFor="page-seo-title">
              Meta title
            </label>
            <LengthMeter value={page.seo.title.trim().length} min={20} max={65} />
          </div>
          <input
            id="page-seo-title"
            className="input"
            type="text"
            value={page.seo.title}
            placeholder={`${page.name} — ${project.settings.brandName || project.name}`}
            maxLength={200}
            onChange={(event) => updatePageField(page.id, 'seo.title', event.target.value)}
          />
          <p className="field-hint">The clickable headline in search results. Aim for 30–60 characters.</p>
        </div>

        <div className="field">
          <div className="field-label-row">
            <label className="field-label" htmlFor="page-seo-desc">
              Meta description
            </label>
            <LengthMeter value={page.seo.description.trim().length} min={50} max={170} />
          </div>
          <textarea
            id="page-seo-desc"
            className="input textarea"
            rows={4}
            value={page.seo.description}
            placeholder="One or two sentences that make people want to click."
            maxLength={400}
            onChange={(event) => updatePageField(page.id, 'seo.description', event.target.value)}
          />
          <p className="field-hint">Shown under the title in search results and when the page is shared. Aim for 70–160 characters.</p>
        </div>

        <div className="serp-preview" aria-label="Search result preview">
          <span className="serp-label">Search preview</span>
          <span className="serp-url">
            your-site.com/{pageIndex === 0 ? '' : page.slug}
          </span>
          <strong className="serp-title">{page.seo.title.trim() || `${page.name} — ${project.settings.brandName || project.name}`}</strong>
          <p className="serp-desc">
            {page.seo.description.trim() || 'Add a meta description to control how this page appears in search results.'}
          </p>
        </div>
      </section>

      <section className="inspector-section">
        <div className="section-heading">
          <h3>Site header &amp; footer</h3>
        </div>
        {SITE_FIELDS.map((field) => {
          const id = `setting-${field.key}`;
          const value = project.settings[field.key];
          return (
            <div className="field" key={field.key}>
              <label className="field-label" htmlFor={id}>
                {field.label}
              </label>
              {field.multiline ? (
                <textarea
                  id={id}
                  className="input textarea"
                  rows={3}
                  value={value}
                  placeholder={field.placeholder}
                  onChange={(event) => updateSetting(field.key, event.target.value)}
                />
              ) : (
                <input
                  id={id}
                  className="input"
                  type={field.key === 'footerEmail' ? 'email' : 'text'}
                  value={value}
                  placeholder={field.placeholder}
                  onChange={(event) => updateSetting(field.key, event.target.value)}
                />
              )}
              {field.hint && <p className="field-hint">{field.hint}</p>}
            </div>
          );
        })}
      </section>

      <section className="inspector-section">
        <div className="section-heading">
          <h3>Project details</h3>
        </div>
        <div className="field">
          <label className="field-label" htmlFor="project-name">
            Project name
          </label>
          <input
            id="project-name"
            className="input"
            type="text"
            value={project.name}
            maxLength={80}
            onChange={(event) => updateProjectMeta(project.id, { name: event.target.value })}
          />
          <p className="field-hint">Only used inside NEXUS — visitors never see this.</p>
        </div>
        <div className="field">
          <label className="field-label" htmlFor="project-desc">
            Project notes
          </label>
          <textarea
            id="project-desc"
            className="input textarea"
            rows={3}
            value={project.description}
            maxLength={240}
            placeholder="What is this site for?"
            onChange={(event) => updateProjectMeta(project.id, { description: event.target.value })}
          />
          <p className="field-hint">
            <Icon name="info" size={12} /> Stored locally with your project and included in the exported README.
          </p>
        </div>
      </section>
    </div>
  );
}
