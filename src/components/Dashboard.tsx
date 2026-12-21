import { useMemo, useRef, useState, type ChangeEvent } from 'react';
import { buildPreviewDocument } from '../lib/render';
import {
  createBlank,
  createFromTemplate,
  duplicateProject,
  exportProjectBackup,
  exportProjectZip,
  goDashboard,
  importProjectsFromText,
  openProject,
  requestDeleteProject,
  toast,
  useAppState,
  type DashboardTab,
} from '../lib/store';
import { TEMPLATES, getTemplate, type TemplateDef } from '../lib/templates';
import type { Project } from '../lib/types';
import { formatRelativeTime, truncate } from '../lib/utils';
import { Icon } from './Icon';
import { Logo } from './Logo';
import { StaticPreview } from './PreviewFrame';
import { TemplatePreviewModal } from './TemplatePreviewModal';

const TABS: { id: DashboardTab; label: string; icon: string }[] = [
  { id: 'projects', label: 'Projects', icon: 'folder' },
  { id: 'templates', label: 'Templates', icon: 'layout' },
  { id: 'guide', label: 'Guide', icon: 'book' },
];

function thumbDocument(project: Project): string {
  const page = project.pages[0];
  if (!page) return '';
  return buildPreviewDocument(project, page, { bridgeMode: 'none', reveal: false });
}

/* ------------------------------------------------------------------ */
/* Project card                                                        */
/* ------------------------------------------------------------------ */

function ProjectCard({ project, exporting, onExport }: { project: Project; exporting: boolean; onExport: (project: Project) => void }) {
  const html = useMemo(() => thumbDocument(project), [project]);
  const template = project.sourceTemplate ? getTemplate(project.sourceTemplate) : undefined;
  const blockCount = project.pages.reduce((sum, p) => sum + p.blocks.length, 0);
  const colors = project.theme.colors;
  const pageCount = project.pages.length;

  return (
    <article className="project-card">
      <button
        type="button"
        className="project-thumb"
        onClick={() => openProject(project.id)}
        aria-label={`Open ${project.name || 'project'} in the studio`}
      >
        <StaticPreview html={html} width={1280} title={`${project.name || 'Project'} home page preview`} />
        <span className="project-thumb-overlay">
          <span className="project-open-pill">
            <Icon name="play" size={14} /> Open studio
          </span>
        </span>
      </button>
      <div className="project-card-body">
        <div className="project-card-top">
          <span className="badge">{template ? template.name : 'Blank project'}</span>
          <span className="project-updated">
            <Icon name="clock" size={12} /> Edited {formatRelativeTime(project.updatedAt)}
          </span>
        </div>
        <h3 className="project-title">{project.name || 'Untitled site'}</h3>
        <p className="project-desc">{project.description.trim() || 'No description yet — add one in the studio.'}</p>
        <div className="project-meta">
          <span>
            <Icon name="pages" size={13} /> {pageCount} page{pageCount === 1 ? '' : 's'}
          </span>
          <span>
            <Icon name="layers" size={13} /> {blockCount} block{blockCount === 1 ? '' : 's'}
          </span>
          <span className="theme-dots" aria-label="Theme colours" title="Theme colours">
            <i style={{ background: colors.bg }} />
            <i style={{ background: colors.primary }} />
            <i style={{ background: colors.accent }} />
            <i style={{ background: colors.text }} />
          </span>
        </div>
        <div className="project-actions">
          <button type="button" className="btn btn-primary btn-sm project-open-btn" onClick={() => openProject(project.id)}>
            <Icon name="play" size={14} /> Open studio
          </button>
          <div className="project-icon-actions">
            <button
              type="button"
              className="icon-btn"
              onClick={() => onExport(project)}
              disabled={exporting}
              title="Export static site as ZIP"
              aria-label={`Export ${project.name} as ZIP`}
            >
              <Icon name={exporting ? 'loader' : 'download'} size={16} className={exporting ? 'spin' : ''} />
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={() => exportProjectBackup(project.id)}
              title="Download JSON backup"
              aria-label={`Download JSON backup for ${project.name}`}
            >
              <Icon name="code" size={16} />
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={() => duplicateProject(project.id)}
              title="Duplicate project"
              aria-label={`Duplicate ${project.name}`}
            >
              <Icon name="duplicate" size={16} />
            </button>
            <button
              type="button"
              className="icon-btn icon-btn-danger"
              onClick={() => requestDeleteProject(project.id)}
              title="Delete project"
              aria-label={`Delete ${project.name}`}
            >
              <Icon name="trash" size={16} />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* Projects tab                                                        */
/* ------------------------------------------------------------------ */

function ProjectsTab({
  projects,
  exportingId,
  onExport,
  recovered,
  onNewBlank,
  onImportClick,
}: {
  projects: Project[];
  exportingId: string | null;
  onExport: (project: Project) => void;
  recovered: boolean;
  onNewBlank: () => void;
  onImportClick: () => void;
}) {
  const totalPages = projects.reduce((sum, p) => sum + p.pages.length, 0);
  const totalBlocks = projects.reduce((sum, p) => sum + p.pages.reduce((n, pg) => n + pg.blocks.length, 0), 0);
  const heroProject = projects[0];
  const heroHtml = useMemo(() => {
    if (heroProject) return thumbDocument(heroProject);
    const template = TEMPLATES[0];
    return buildPreviewDocument(template.project, template.project.pages[0], { bridgeMode: 'none', reveal: false });
  }, [heroProject]);

  return (
    <>
      <section className="dash-hero">
        <div className="dash-hero-copy">
          <span className="eyebrow-pill">
            <span className="pulse-dot" aria-hidden="true" /> Local-first website builder · No account needed
          </span>
          <h1>
            Design a website you’re <span className="grad-text">proud to publish.</span>
          </h1>
          <p className="dash-hero-lead">
            Pick a crafted template or start from a blank canvas. Drag sections, tweak every colour and font, check SEO and
            accessibility, then export a clean static site — all inside your browser.
          </p>
          <div className="dash-hero-actions">
            <button type="button" className="btn btn-primary btn-lg" onClick={onNewBlank}>
              <Icon name="plus" size={17} /> Start a blank site
            </button>
            <button type="button" className="btn btn-secondary btn-lg" onClick={() => goDashboard('templates')}>
              <Icon name="layout" size={17} /> Explore 5 templates
            </button>
          </div>
          <ul className="hero-points">
            <li>
              <Icon name="shield" size={15} /> Projects stay on this device
            </li>
            <li>
              <Icon name="code" size={15} /> Clean HTML, CSS &amp; JS export
            </li>
            <li>
              <Icon name="bolt" size={15} /> Live canvas with undo &amp; autosave
            </li>
          </ul>
          <div className="hero-stats">
            <div>
              <strong>{projects.length}</strong>
              <span>project{projects.length === 1 ? '' : 's'}</span>
            </div>
            <div>
              <strong>{totalPages}</strong>
              <span>page{totalPages === 1 ? '' : 's'}</span>
            </div>
            <div>
              <strong>{totalBlocks}</strong>
              <span>blocks</span>
            </div>
          </div>
        </div>

        <div className="dash-hero-visual" aria-hidden="true">
          <div className="hero-browser">
            <div className="hero-browser-bar">
              <span className="preview-device-dots">
                <i />
                <i />
                <i />
              </span>
              <span className="hero-browser-url">nexus.studio / live-canvas</span>
              <span className="hero-browser-live">
                <span className="pulse-dot" /> Live
              </span>
            </div>
            <div className="hero-browser-body">
              <StaticPreview html={heroHtml} width={1280} title="NEXUS studio preview" />
            </div>
          </div>
          <div className="hero-float hero-float-a">
            <span className="hero-float-icon is-lime">
              <Icon name="cloud" size={16} />
            </span>
            <div>
              <strong>Autosaved locally</strong>
              <span>Every change kept in this browser</span>
            </div>
          </div>
          <div className="hero-float hero-float-b">
            <span className="hero-float-icon is-violet">
              <Icon name="download" size={16} />
            </span>
            <div>
              <strong>Static export ready</strong>
              <span>ZIP · fonts · 404 · README</span>
            </div>
          </div>
        </div>
      </section>

      {recovered && (
        <div className="dash-banner is-warning" role="status">
          <Icon name="alert-triangle" size={17} />
          <p>
            <strong>Saved data couldn’t be read, so we started fresh.</strong> A copy of the unreadable data was kept in this
            browser’s storage so nothing was overwritten silently.
          </p>
        </div>
      )}

      <section className="dash-section">
        <div className="dash-section-head">
          <div>
            <h2>Your projects</h2>
            <p>
              {projects.length === 0
                ? 'Nothing here yet — create your first site in seconds.'
                : `${projects.length} site${projects.length === 1 ? '' : 's'} saved in this browser. Open one to keep building.`}
            </p>
          </div>
          {projects.length > 0 && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onImportClick}>
              <Icon name="upload" size={15} /> Import backup
            </button>
          )}
        </div>

        {projects.length === 0 ? (
          <div className="dash-empty">
            <span className="dash-empty-icon" aria-hidden="true">
              <Icon name="folder" size={28} />
            </span>
            <h3>Your studio is a blank canvas</h3>
            <p>Start with a blank site or pick one of five complete templates. Everything you make stays private on this device.</p>
            <div className="dash-empty-actions">
              <button type="button" className="btn btn-primary" onClick={onNewBlank}>
                <Icon name="plus" size={16} /> Start a blank site
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => goDashboard('templates')}>
                <Icon name="layout" size={16} /> Browse templates
              </button>
              <button type="button" className="btn btn-ghost" onClick={onImportClick}>
                <Icon name="upload" size={16} /> Import backup
              </button>
            </div>
          </div>
        ) : (
          <div className="project-grid">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} exporting={exportingId === project.id} onExport={onExport} />
            ))}
          </div>
        )}
      </section>

      <section className="dash-feature-strip">
        <div className="dash-feature">
          <span className="dash-feature-icon">
            <Icon name="layers" size={19} />
          </span>
          <div>
            <strong>15 flexible blocks</strong>
            <p>Heroes, pricing, galleries, FAQs, contact forms and more — reorder and restyle freely.</p>
          </div>
        </div>
        <div className="dash-feature">
          <span className="dash-feature-icon">
            <Icon name="audit" size={19} />
          </span>
          <div>
            <strong>Built-in site audit</strong>
            <p>Checks SEO, broken links, alt text, heading structure and WCAG colour contrast as you edit.</p>
          </div>
        </div>
        <div className="dash-feature">
          <span className="dash-feature-icon">
            <Icon name="rocket" size={19} />
          </span>
          <div>
            <strong>Export &amp; publish anywhere</strong>
            <p>Download a complete static site ZIP with bundled fonts, or share a private link in one click.</p>
          </div>
        </div>
      </section>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Templates tab                                                       */
/* ------------------------------------------------------------------ */

function TemplateCard({ template, onPreview }: { template: TemplateDef; onPreview: (id: string) => void }) {
  const html = useMemo(
    () => buildPreviewDocument(template.project, template.project.pages[0], { bridgeMode: 'none', reveal: false }),
    [template],
  );
  const blockCount = template.project.pages.reduce((sum, p) => sum + p.blocks.length, 0);

  return (
    <article className="template-card">
      <button
        type="button"
        className="template-thumb"
        onClick={() => onPreview(template.id)}
        aria-label={`Preview ${template.name} template live`}
      >
        <StaticPreview html={html} width={1280} title={`${template.name} template preview`} />
        <span className="template-thumb-overlay">
          <span className="project-open-pill">
            <Icon name="eye" size={14} /> Live preview
          </span>
        </span>
        <span className="template-category">{template.category}</span>
      </button>
      <div className="template-card-body">
        <div className="template-card-head">
          <div>
            <h3>{template.name}</h3>
            <p className="template-tagline">{template.tagline}</p>
          </div>
          <span className="theme-dots" aria-label="Template colours">
            {template.swatch.map((color) => (
              <i key={color} style={{ background: color }} />
            ))}
          </span>
        </div>
        <p className="template-desc">{template.description}</p>
        <div className="template-meta">
          <span>
            <Icon name="pages" size={13} /> {template.project.pages.length} pages
          </span>
          <span>
            <Icon name="layers" size={13} /> {blockCount} blocks
          </span>
          <span>
            <Icon name="user" size={13} /> {template.bestFor}
          </span>
        </div>
        <div className="template-actions">
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => onPreview(template.id)}>
            <Icon name="eye" size={15} /> Preview
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => createFromTemplate(template.id)}>
            <Icon name="wand" size={15} /> Use template
          </button>
        </div>
      </div>
    </article>
  );
}

function TemplatesTab() {
  const [previewId, setPreviewId] = useState<string | null>(null);

  return (
    <>
      <section className="page-heading">
        <span className="eyebrow-pill">
          <Icon name="layout" size={13} /> 5 complete templates · 3 pages each
        </span>
        <h1>
          Start from a <span className="grad-text">crafted foundation.</span>
        </h1>
        <p>
          Every template is a real multi-page site with its own palette, typography and copy. Preview it live, then make it
          yours — pages, blocks, colours and text are all fully editable.
        </p>
      </section>

      <div className="template-grid">
        {TEMPLATES.map((template) => (
          <TemplateCard key={template.id} template={template} onPreview={setPreviewId} />
        ))}
      </div>

      <section className="dash-banner is-info">
        <Icon name="sparkles" size={17} />
        <p>
          <strong>Make any template your own.</strong> Swap palettes and fonts in the Theme tab, rewrite copy inline on the
          canvas, add or remove pages, and run the Audit tab before exporting. Templates are starting points — not locked
          designs.
        </p>
      </section>

      {previewId && <TemplatePreviewModal templateId={previewId} onClose={() => setPreviewId(null)} />}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Guide tab                                                           */
/* ------------------------------------------------------------------ */

const GUIDE_STEPS = [
  {
    icon: 'layout',
    title: '1 · Pick a starting point',
    body: 'Open a template from the Templates tab for a complete multi-page site, or create a blank project with a hero block already in place. You can also import a .nexus.json backup.',
  },
  {
    icon: 'blocks',
    title: '2 · Add and shape content',
    body: 'Use the Blocks tab to insert any of 15 section types. Click a block on the canvas or pick it in Layers to edit its content, background, spacing, width, corner style and visibility per device in the Design inspector. Double-click text on the canvas to rewrite it in place.',
  },
  {
    icon: 'palette',
    title: '3 · Style the whole site',
    body: 'The Theme tab sets colours, heading and body fonts, and corner radius for the entire site. Use Page to manage navigation, header button, footer, SEO titles and descriptions. The Audit tab checks your work as you go.',
  },
  {
    icon: 'rocket',
    title: '4 · Preview, export and publish',
    body: 'Preview runs the real site with working links, mobile menu and forms. Export downloads a self-contained ZIP (HTML, CSS, JS, fonts, 404 page, README) that you can upload to GitHub Pages, Cloudflare Pages, Netlify Drop or any static host. No build step needed.',
  },
];

const LINK_GUIDE = [
  { value: 'page:contact', meaning: 'Opens another page in the site by its URL slug. Change a page’s slug in Page settings.' },
  { value: '#block-id', meaning: 'Scrolls to a block on the same page. Every block’s ID (for example #how) is shown in the Design tab and can be copied.' },
  { value: 'https://example.com', meaning: 'Opens an external site in a new tab. “www.” addresses are upgraded to https:// automatically.' },
  { value: 'mailto:hello@site.com', meaning: 'Opens the visitor’s email app with a new message to that address.' },
  { value: 'tel:+15551234567', meaning: 'Starts a phone call on mobile devices.' },
  { value: '#', meaning: 'A placeholder — the Audit tab flags these so you can replace them before publishing.' },
];

const GUIDE_TOPICS = [
  {
    icon: 'pen',
    title: 'Editing content',
    points: [
      'Select a block on the canvas or in the Layers tab to open its fields in Design.',
      'Double-click any editable text on the canvas for quick inline editing. Press Ctrl/⌘ + Enter to finish, Esc to cancel.',
      'List fields (features, pricing tiers, gallery images, FAQs, team, testimonials) let you add, duplicate, reorder and remove items.',
      'Image fields offer 19 built-in illustrations, an upload option that resizes and compresses large photos, and remote image URLs.',
    ],
  },
  {
    icon: 'layers',
    title: 'Pages & navigation',
    points: [
      'The first page is your home page and always exports as index.html. Reorder pages in the Pages tab to change which page is home.',
      'Navigation links and footer links are generated automatically from your page list, in order.',
      'Each page has its own title, meta description and slug. Slugs are cleaned to lowercase letters, numbers and hyphens.',
      'A site can hold up to 40 pages and 150 blocks per page.',
    ],
  },
  {
    icon: 'audit',
    title: 'Audit & accessibility',
    points: [
      'The audit runs automatically in your browser and scores your site out of 100.',
      'It checks page titles and descriptions, heading structure (one H1 per page), link destinations, image alt text, content completeness, placeholder copy and WCAG AA contrast for text, buttons and accents.',
      'Click “Edit block”, “Open page”, “Open theme” or “Open settings” on an issue to jump straight to the fix.',
    ],
  },
  {
    icon: 'shield',
    title: 'Your data & privacy',
    points: [
      'Projects are stored in this browser’s localStorage under the key nexus-web-studio:v1. Nothing is sent to a server.',
      'Changes save automatically after a short pause. Use the Saved indicator or Ctrl/⌘ + S to save immediately.',
      'Download a JSON backup from the dashboard or Export dialog to move a project to another browser or device.',
      'Clearing site data in your browser removes local projects, so keep backups of anything important.',
    ],
  },
  {
    icon: 'globe',
    title: 'Publishing your export',
    points: [
      'Unzip the downloaded archive. It contains index.html, one HTML file per page, assets/styles.css, assets/site.js, fonts/, 404.html, .nojekyll and README.md.',
      'Open index.html directly in a browser to test, or upload the folder to any static host.',
      'On GitHub Pages, push the unzipped folder to a repository and enable Pages for the branch — the .nojekyll file keeps asset folders intact.',
      'Contact forms work in two modes: with an email address they open the visitor’s mail app pre-filled; with a form endpoint (for example a free Formspree URL) they POST submissions directly.',
    ],
  },
];

const SHORTCUTS = [
  ['Ctrl/⌘ + Z', 'Undo'],
  ['Ctrl/⌘ + Shift + Z', 'Redo'],
  ['Ctrl/⌘ + D', 'Duplicate selected block'],
  ['Delete', 'Delete selected block'],
  ['Ctrl/⌘ + S', 'Save now'],
  ['Double-click', 'Edit text inline on the canvas'],
  ['Esc', 'Deselect / close panel or preview'],
  ['?', 'Open the shortcuts sheet'],
];

function GuideTab() {
  return (
    <>
      <section className="page-heading">
        <span className="eyebrow-pill">
          <Icon name="book" size={13} /> Studio guide
        </span>
        <h1>
          Everything you need to <span className="grad-text">build and ship.</span>
        </h1>
        <p>
          NEXUS Web Studio is a complete visual website builder that runs entirely in your browser. Here is how the pieces fit
          together — from your first block to a published static site.
        </p>
      </section>

      <section className="guide-steps">
        {GUIDE_STEPS.map((step) => (
          <div key={step.title} className="guide-step">
            <span className="guide-step-icon" aria-hidden="true">
              <Icon name={step.icon} size={20} />
            </span>
            <h3>{step.title}</h3>
            <p>{step.body}</p>
          </div>
        ))}
      </section>

      <div className="guide-grid">
        {GUIDE_TOPICS.map((topic) => (
          <section key={topic.title} className="guide-card">
            <h3>
              <span className="guide-card-icon" aria-hidden="true">
                <Icon name={topic.icon} size={17} />
              </span>
              {topic.title}
            </h3>
            <ul>
              {topic.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <div className="guide-two-col">
        <section className="guide-card">
          <h3>
            <span className="guide-card-icon" aria-hidden="true">
              <Icon name="link" size={17} />
            </span>
            How links work
          </h3>
          <div className="link-guide">
            {LINK_GUIDE.map((row) => (
              <div key={row.value} className="link-guide-row">
                <code>{row.value}</code>
                <span>{row.meaning}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="guide-card">
          <h3>
            <span className="guide-card-icon" aria-hidden="true">
              <Icon name="bolt" size={17} />
            </span>
            Keyboard shortcuts
          </h3>
          <ul className="shortcut-list">
            {SHORTCUTS.map(([keys, label]) => (
              <li key={keys}>
                <span>{label}</span>
                <kbd>{keys}</kbd>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="dash-banner is-info">
        <Icon name="info" size={17} />
        <p>
          <strong>No hidden services, no accounts, no tracking.</strong> NEXUS Web Studio is open source and runs fully on your
          device. Share links encode the project into the URL itself, and site exports contain zero external dependencies
          beyond the links you add yourself.
        </p>
      </section>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Dashboard shell                                                     */
/* ------------------------------------------------------------------ */

export function Dashboard() {
  const state = useAppState();
  const tab: DashboardTab = state.route.name === 'dashboard' ? state.route.tab : 'projects';
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [exportingId, setExportingId] = useState<string | null>(null);

  async function handleExport(project: Project) {
    if (exportingId) return;
    setExportingId(project.id);
    try {
      const result = await exportProjectZip(project);
      toast(
        result.missingFonts.length > 0
          ? `Downloaded ${result.name} (${result.missingFonts.length} font family fell back to system fonts).`
          : `Downloaded ${result.name} — ready to publish on any static host.`,
        'success',
      );
    } catch (err) {
      toast(err instanceof Error ? err.message : 'The project could not be exported. Try again.', 'error');
    } finally {
      setExportingId(null);
    }
  }

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const added = importProjectsFromText(text);
      toast(
        added.length === 1
          ? `Imported “${added[0].name}”. It’s ready in your projects.`
          : `Imported ${added.length} projects into your library.`,
        'success',
      );
    } catch (err) {
      toast(err instanceof Error ? err.message : 'That file could not be imported.', 'error');
    }
  }

  return (
    <div className="dashboard">
      <header className="dash-header">
        <div className="dash-header-inner">
          <button type="button" className="dash-brand" onClick={() => goDashboard('projects')} aria-label="NEXUS Web Studio home">
            <Logo size="md" />
          </button>

          <nav className="dash-nav" aria-label="Main">
            {TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`dash-nav-btn ${tab === item.id ? 'is-active' : ''}`}
                onClick={() => goDashboard(item.id)}
                aria-current={tab === item.id ? 'page' : undefined}
              >
                <Icon name={item.icon} size={15} />
                <span>{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="dash-header-actions">
            <span className="local-badge" title="Projects and exports stay in this browser">
              <Icon name="lock" size={13} /> Local-first
            </span>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,.nexus.json,application/json"
              className="visually-hidden"
              onChange={(event) => void handleFile(event)}
              aria-label="Import project backup"
              tabIndex={-1}
            />
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => fileInputRef.current?.click()}>
              <Icon name="upload" size={15} /> <span className="btn-label">Import JSON</span>
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => createBlank()}>
              <Icon name="plus" size={15} /> <span className="btn-label">New blank site</span>
            </button>
          </div>
        </div>
      </header>

      <main className="dash-main">
        {tab === 'projects' && (
          <ProjectsTab
            projects={state.projects}
            exportingId={exportingId}
            onExport={(project) => void handleExport(project)}
            recovered={state.recovered}
            onNewBlank={() => createBlank()}
            onImportClick={() => fileInputRef.current?.click()}
          />
        )}
        {tab === 'templates' && <TemplatesTab />}
        {tab === 'guide' && <GuideTab />}

        <footer className="dash-footer">
          <Logo size="sm" compact />
          <span>
            NEXUS Web Studio · Local-first visual website builder · {state.projects.length} project
            {state.projects.length === 1 ? '' : 's'} on this device · {truncate('Open source, free to use, yours to own.', 60)}
          </span>
        </footer>
      </main>
    </div>
  );
}
