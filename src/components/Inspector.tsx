import { useMemo } from 'react';
import { auditProject } from '../lib/audit';
import { BLOCK_DEFS, STYLE_FIELDS } from '../lib/blocks';
import { BLOCK_ICON } from '../lib/icons';
import { copyText } from '../lib/clipboard';
import {
  activeBlock,
  activePage,
  activeProject,
  deleteBlock,
  duplicateBlock,
  moveBlock,
  renameBlock,
  setInspectorTab,
  setStudioTab,
  toast,
  updateBlockProp,
  updateBlockStyle,
  useAppState,
  type InspectorTab,
} from '../lib/store';
import { getByPath } from '../lib/utils';
import { AuditPanel } from './AuditPanel';
import { FieldControl, SimpleFieldControl } from './FieldControl';
import { Icon } from './Icon';
import { PagePanel } from './PagePanel';
import { ThemePanel } from './ThemePanel';

const TABS: { id: InspectorTab; label: string; icon: string }[] = [
  { id: 'design', label: 'Design', icon: 'sliders' },
  { id: 'theme', label: 'Theme', icon: 'palette' },
  { id: 'page', label: 'Page', icon: 'pages' },
  { id: 'audit', label: 'Audit', icon: 'audit' },
];

function DesignPanel() {
  const state = useAppState();
  const page = activePage(state);
  const block = activeBlock(state);

  if (!page) return null;

  if (!block) {
    return (
      <div className="inspector-scroll design-empty-wrap">
        <div className="design-empty">
          <span className="design-empty-icon" aria-hidden="true">
            <Icon name="pointer" size={26} />
          </span>
          <h3>Select a block to edit</h3>
          <p>
            Click any section on the canvas, or pick a layer from the list. Double-click text directly on the canvas to edit it
            inline.
          </p>
          <div className="design-empty-actions">
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setStudioTab('blocks')}>
              <Icon name="blocks" size={15} /> Browse blocks
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setInspectorTab('page')}>
              <Icon name="pages" size={15} /> Page &amp; SEO
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setInspectorTab('audit')}>
              <Icon name="audit" size={15} /> Audit site
            </button>
          </div>
        </div>

        <div className="inspector-section">
          <div className="section-heading">
            <h3>Current page</h3>
            <span className="badge">{page.blocks.length} blocks</span>
          </div>
          <div className="page-summary-card">
            <span className="page-summary-icon" aria-hidden="true">
              <Icon name="pages" size={18} />
            </span>
            <div>
              <strong>{page.name}</strong>
              <span>
                /{page.slug} · {page.seo.title.trim() ? 'SEO title set' : 'SEO title missing'}
              </span>
            </div>
            <button type="button" className="icon-btn" onClick={() => setInspectorTab('page')} aria-label="Open page settings">
              <Icon name="chevron-right" size={16} />
            </button>
          </div>
        </div>

        <div className="inspector-section">
          <div className="section-heading">
            <h3>Design tips</h3>
          </div>
          <ul className="tips-list">
            <li>
              <span className="tips-list-icon" aria-hidden="true">
                <Icon name="layers" size={15} />
              </span>
              Reorder or duplicate blocks in the <strong>Layers</strong> tab on the left.
            </li>
            <li>
              <span className="tips-list-icon" aria-hidden="true">
                <Icon name="edit" size={15} />
              </span>
              Double-click any headline or paragraph on the canvas to rewrite it in place.
            </li>
            <li>
              <span className="tips-list-icon" aria-hidden="true">
                <Icon name="palette" size={15} />
              </span>
              Change colours, fonts and corner radius for the whole site in the <strong>Theme</strong> tab.
            </li>
            <li>
              <span className="tips-list-icon" aria-hidden="true">
                <Icon name="audit" size={15} />
              </span>
              Run the <strong>Audit</strong> tab before exporting to catch broken links and contrast issues.
            </li>
          </ul>
        </div>
      </div>
    );
  }

  const def = BLOCK_DEFS[block.type];
  const index = page.blocks.findIndex((b) => b.id === block.id);
  const canUp = index > 0;
  const canDown = index >= 0 && index < page.blocks.length - 1;

  return (
    <div className="inspector-scroll design-panel">
      <div className="selected-block-card">
        <span className="selected-block-icon" aria-hidden="true">
          <Icon name={BLOCK_ICON[block.type] ?? 'blocks'} size={18} />
        </span>
        <div className="selected-block-meta">
          <span className="selected-block-type">
            {def?.label ?? block.type} · Block {index + 1} of {page.blocks.length}
          </span>
          <input
            className="selected-block-name"
            value={block.name}
            maxLength={80}
            aria-label="Block name in layers"
            onChange={(event) => renameBlock(block.id, event.target.value)}
          />
          <button
            type="button"
            className="anchor-chip"
            title="Copy this block’s anchor ID for links like #block-id"
            onClick={() => {
              const anchor = `#${block.id}`;
              void copyText(anchor).then((ok) => {
                if (ok) toast(`Copied anchor ${anchor} — use it in any link field.`, 'success');
                else toast(`Anchor ID: ${anchor}`, 'info');
              });
            }}
          >
            <Icon name="link" size={11} /> #{block.id} <Icon name="copy" size={11} />
          </button>
        </div>
      </div>

      <div className="block-quick-actions" role="group" aria-label="Block actions">
        <button
          type="button"
          className="quick-action"
          disabled={!canUp}
          onClick={() => moveBlock(block.id, -1)}
          title="Move block up"
        >
          <Icon name="arrow-up" size={14} /> Up
        </button>
        <button
          type="button"
          className="quick-action"
          disabled={!canDown}
          onClick={() => moveBlock(block.id, 1)}
          title="Move block down"
        >
          <Icon name="arrow-down" size={14} /> Down
        </button>
        <button type="button" className="quick-action" onClick={() => duplicateBlock(block.id)} title="Duplicate block (Ctrl/⌘ + D)">
          <Icon name="duplicate" size={14} /> Duplicate
        </button>
        <button
          type="button"
          className="quick-action is-danger"
          onClick={() => deleteBlock(block.id)}
          title="Delete block (Delete)"
        >
          <Icon name="trash" size={14} /> Delete
        </button>
      </div>

      {def.fields.length > 0 && (
        <section className="inspector-section">
          <div className="section-heading">
            <h3>Content</h3>
            <span className="section-count">{def.fields.length} fields</span>
          </div>
          <div className="field-stack">
            {def.fields.map((field) => (
              <FieldControl
                key={field.path}
                field={field}
                value={getByPath(block.props, field.path)}
                onChange={(value) => updateBlockProp(block.id, field.path, value)}
                idPrefix={`${block.id}-${field.path.replace(/\./g, '-')}`}
              />
            ))}
          </div>
        </section>
      )}

      <section className="inspector-section">
        <div className="section-heading">
          <h3>Layout &amp; style</h3>
        </div>
        <div className="field-stack style-fields">
          {STYLE_FIELDS.map((field) => {
            const key = field.path.replace(/^style\./, '');
            return (
              <SimpleFieldControl
                key={field.path}
                field={field}
                value={getByPath(block.style, key)}
                onChange={(value) => updateBlockStyle(block.id, key, value)}
                idPrefix={`${block.id}-style`}
              />
            );
          })}
        </div>
      </section>

      <p className="section-note inspector-tip">
        <Icon name="info" size={13} /> Style changes affect only this block. Use the Theme tab for site-wide colours, fonts and
        corner radius.
      </p>
    </div>
  );
}

export function Inspector() {
  const state = useAppState();
  const project = activeProject(state);
  const result = useMemo(() => (project ? auditProject(project) : null), [project]);
  const problemCount = result ? result.errors + result.warnings : 0;

  return (
    <aside className={`studio-sidebar studio-sidebar-right ${state.mobilePanel === 'right' ? 'is-open' : ''}`} aria-label="Inspector">
      <div className="inspector-head">
        <div className="inspector-tabs" role="tablist" aria-label="Inspector sections">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={state.inspectorTab === tab.id}
              className={`inspector-tab ${state.inspectorTab === tab.id ? 'is-active' : ''}`}
              onClick={() => setInspectorTab(tab.id)}
              title={tab.label}
            >
              <Icon name={tab.icon} size={16} />
              <span>{tab.label}</span>
              {tab.id === 'audit' && problemCount > 0 && <span className="tab-dot" aria-label={`${problemCount} audit issues`} />}
            </button>
          ))}
        </div>
      </div>
      <div className="inspector-body">
        {state.inspectorTab === 'design' && <DesignPanel />}
        {state.inspectorTab === 'theme' && <ThemePanel />}
        {state.inspectorTab === 'page' && <PagePanel />}
        {state.inspectorTab === 'audit' && <AuditPanel />}
      </div>
    </aside>
  );
}
