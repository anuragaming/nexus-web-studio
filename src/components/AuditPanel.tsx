import { useMemo, useState } from 'react';
import { auditProject, findBlockPage, siteStats } from '../lib/audit';
import {
  activeProject,
  focusBlockFromAudit,
  setActivePage,
  setInspectorTab,
  useAppState,
} from '../lib/store';
import type { AuditIssue, Page, Project } from '../lib/types';
import { Icon } from './Icon';

type Filter = 'issues' | 'passed' | 'all';

const CATEGORY_ORDER: AuditIssue['category'][] = ['SEO', 'Content', 'Accessibility', 'Links', 'Contrast'];

function issuePage(project: Project, issue: AuditIssue): Page | null {
  if (issue.blockId) return findBlockPage(project, issue.blockId);
  return project.pages.find((p) => issue.id.endsWith(p.id)) ?? null;
}

function severityIcon(severity: AuditIssue['severity']): string {
  if (severity === 'error') return 'alert-circle';
  if (severity === 'warning') return 'alert-triangle';
  return 'check-circle';
}

function scoreCopy(score: number): { label: string; note: string; tone: string } {
  if (score >= 95) return { label: 'Ready to publish', note: 'Every check is in great shape. Export when you are ready.', tone: 'great' };
  if (score >= 80) return { label: 'Almost there', note: 'A few small improvements will make your site even stronger.', tone: 'good' };
  if (score >= 55) return { label: 'Needs some polish', note: 'Work through the highlighted items before you share this site.', tone: 'fair' };
  return { label: 'Needs attention', note: 'Fix the errors first so visitors get a complete, readable site.', tone: 'poor' };
}

export function AuditPanel() {
  const state = useAppState();
  const project = activeProject(state);
  const result = useMemo(() => (project ? auditProject(project) : null), [project]);
  const stats = useMemo(() => (project ? siteStats(project) : null), [project]);
  const [filter, setFilter] = useState<Filter>(result && result.errors + result.warnings > 0 ? 'issues' : 'passed');
  const [category, setCategory] = useState<'All' | AuditIssue['category']>('All');

  if (!project || !result || !stats) return null;

  const problemCount = result.errors + result.warnings;
  const copy = scoreCopy(result.score);
  const baseList = result.issues.filter((issue) => {
    if (filter === 'issues' && issue.severity === 'pass') return false;
    if (filter === 'passed' && issue.severity !== 'pass') return false;
    return true;
  });
  const list = baseList.filter((issue) => category === 'All' || issue.category === category);

  const categoryCounts = CATEGORY_ORDER.map((cat) => ({
    cat,
    issues: result.issues.filter((i) => i.category === cat && i.severity !== 'pass').length,
    total: result.issues.filter((i) => i.category === cat).length,
  }));

  function handleAction(issue: AuditIssue) {
    if (!project) return;
    if (issue.blockId) {
      focusBlockFromAudit(issue.blockId);
      return;
    }
    const page = issuePage(project, issue);
    if (page) {
      setActivePage(page.id);
      setInspectorTab('page');
      return;
    }
    if (issue.id.startsWith('contrast-')) {
      setInspectorTab('theme');
      return;
    }
    setInspectorTab('page');
  }

  function actionLabel(issue: AuditIssue): string | null {
    if (issue.severity === 'pass' || !project) return null;
    if (issue.blockId) return 'Edit block';
    if (issuePage(project, issue)) return 'Open page';
    if (issue.id.startsWith('contrast-')) return 'Open theme';
    return 'Open settings';
  }

  return (
    <div className="inspector-scroll audit-panel">
      <section className={`score-card tone-${copy.tone}`}>
        <div className="score-ring" style={{ background: `conic-gradient(var(--score-color) ${result.score * 3.6}deg, rgba(255,255,255,0.09) 0deg)` }}>
          <div className="score-ring-inner">
            <strong>{result.score}</strong>
            <span>/ 100</span>
          </div>
        </div>
        <div className="score-copy">
          <span className="score-kicker">Site health</span>
          <h3>{copy.label}</h3>
          <p>{copy.note}</p>
        </div>
      </section>

      <div className="audit-counts">
        <div className="audit-count is-error">
          <strong>{result.errors}</strong>
          <span>Errors</span>
        </div>
        <div className="audit-count is-warning">
          <strong>{result.warnings}</strong>
          <span>Warnings</span>
        </div>
        <div className="audit-count is-pass">
          <strong>{result.passed}</strong>
          <span>Passed</span>
        </div>
      </div>

      <div className="audit-stats">
        <span>
          <strong>{stats.pages}</strong> pages
        </span>
        <span>
          <strong>{stats.blocks}</strong> blocks
        </span>
        <span>
          <strong>{stats.words.toLocaleString()}</strong> words
        </span>
      </div>

      <div className="audit-filter-block">
        <div className="segmented" role="tablist" aria-label="Filter audit results">
          <button
            type="button"
            role="tab"
            aria-selected={filter === 'issues'}
            className={`segmented-btn ${filter === 'issues' ? 'is-active' : ''}`}
            onClick={() => setFilter('issues')}
          >
            Issues{problemCount > 0 ? ` (${problemCount})` : ''}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filter === 'passed'}
            className={`segmented-btn ${filter === 'passed' ? 'is-active' : ''}`}
            onClick={() => setFilter('passed')}
          >
            Passed ({result.passed})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filter === 'all'}
            className={`segmented-btn ${filter === 'all' ? 'is-active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All ({result.total})
          </button>
        </div>

        <div className="chips-row audit-cats" role="group" aria-label="Filter by category">
          <button
            type="button"
            className={`chip ${category === 'All' ? 'is-active' : ''}`}
            onClick={() => setCategory('All')}
          >
            All topics
          </button>
          {categoryCounts.map(({ cat, issues }) => (
            <button
              key={cat}
              type="button"
              className={`chip ${category === cat ? 'is-active' : ''}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
              {issues > 0 && <span className="chip-dot" aria-label={`${issues} issues`}>{issues}</span>}
            </button>
          ))}
        </div>
      </div>

      {list.length === 0 ? (
        <div className="audit-empty">
          <span className="audit-empty-icon" aria-hidden="true">
            <Icon name={filter === 'issues' ? 'check-circle' : 'search'} size={24} />
          </span>
          <strong>{filter === 'issues' ? 'No errors or warnings' : 'No checks match these filters'}</strong>
          <p>
            {filter === 'issues'
              ? 'Your content, links, accessibility and SEO checks all passed. Open the Passed tab to see everything that was verified.'
              : 'Try a different topic or switch back to all checks.'}
          </p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setFilter(filter === 'issues' ? 'passed' : 'all');
              setCategory('All');
            }}
          >
            {filter === 'issues' ? 'View passed checks' : 'Show all checks'}
          </button>
        </div>
      ) : (
        <ul className="audit-list">
          {list.map((issue) => {
            const label = actionLabel(issue);
            return (
              <li key={issue.id} className={`audit-item is-${issue.severity}`}>
                <span className="audit-item-icon" aria-hidden="true">
                  <Icon name={severityIcon(issue.severity)} size={17} />
                </span>
                <div className="audit-item-body">
                  <div className="audit-item-top">
                    <span className="audit-cat">{issue.category}</span>
                    {label && (
                      <button type="button" className="audit-fix" onClick={() => handleAction(issue)}>
                        {label} <Icon name="arrow-right" size={12} />
                      </button>
                    )}
                  </div>
                  <strong className="audit-item-title">{issue.title}</strong>
                  <p className="audit-item-detail">{issue.detail}</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <p className="section-note audit-note">
        <Icon name="info" size={13} /> The audit runs in your browser on every change. It checks SEO basics, working links,
        alt text, heading structure, content completeness and WCAG colour contrast.
      </p>
    </div>
  );
}
