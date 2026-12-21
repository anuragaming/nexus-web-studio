import {
  activeProject,
  addPage,
  deletePage,
  duplicatePage,
  movePage,
  setActivePage,
  useAppState,
} from '../lib/store';
import { Icon } from './Icon';

export function PagesPanel() {
  const state = useAppState();
  const project = activeProject(state);
  if (!project) return null;
  const pages = project.pages;

  return (
    <div className="panel-scroll pages-panel">
      <div className="panel-title-row">
        <div>
          <h3 className="panel-title">Pages</h3>
          <p className="panel-subtitle">
            {pages.length} page{pages.length === 1 ? '' : 's'} · the first page is your home page
          </p>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => addPage()}>
          <Icon name="plus" size={14} /> Add page
        </button>
      </div>

      <div className="page-list" role="list" aria-label="Site pages">
        {pages.map((page, index) => {
          const active = state.activePageId === page.id;
          return (
            <div key={page.id} role="listitem" className={`page-row ${active ? 'is-active' : ''}`}>
              <button type="button" className="page-main" onClick={() => setActivePage(page.id)} aria-current={active ? 'page' : undefined}>
                <span className="page-icon" aria-hidden="true">
                  <Icon name={index === 0 ? 'home' : 'pages'} size={16} />
                </span>
                <span className="page-text">
                  <strong>
                    {page.name || 'Untitled page'}
                    {index === 0 && <span className="badge badge-lime">Home</span>}
                  </strong>
                  <span>
                    {index === 0 ? 'index.html' : `${page.slug}.html`} · {page.blocks.length} block
                    {page.blocks.length === 1 ? '' : 's'}
                  </span>
                </span>
              </button>
              <div className="page-actions">
                <button
                  type="button"
                  className="mini-btn"
                  onClick={() => movePage(page.id, -1)}
                  disabled={index === 0}
                  aria-label={`Move ${page.name} up`}
                  title="Move up"
                >
                  <Icon name="chevron-up" size={14} />
                </button>
                <button
                  type="button"
                  className="mini-btn"
                  onClick={() => movePage(page.id, 1)}
                  disabled={index === pages.length - 1}
                  aria-label={`Move ${page.name} down`}
                  title="Move down"
                >
                  <Icon name="chevron-down" size={14} />
                </button>
                <button
                  type="button"
                  className="mini-btn"
                  onClick={() => duplicatePage(page.id)}
                  aria-label={`Duplicate ${page.name}`}
                  title="Duplicate page"
                >
                  <Icon name="duplicate" size={13} />
                </button>
                <button
                  type="button"
                  className="mini-btn mini-btn-danger"
                  onClick={() => deletePage(page.id)}
                  aria-label={`Delete ${page.name}`}
                  title={pages.length <= 1 ? 'A site needs at least one page' : 'Delete page'}
                >
                  <Icon name="trash" size={13} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="tip-card">
        <span className="tip-icon" aria-hidden="true">
          <Icon name="link" size={16} />
        </span>
        <div>
          <strong>Linking between pages</strong>
          <p>
            Point any button or navigation link at <code>page:{pages[1]?.slug ?? 'pricing'}</code> to jump to that page. External
            links use <code>https://…</code>, and emails use <code>mailto:…</code>.
          </p>
        </div>
      </div>
    </div>
  );
}
