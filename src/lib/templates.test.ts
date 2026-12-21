import { describe, expect, it } from 'vitest';
import { auditProject } from './audit';
import { createBlankProject, getTemplate, instantiateTemplate, TEMPLATES } from './templates';

describe('templates', () => {
  it('ships five distinct multi-page templates', () => {
    expect(TEMPLATES.map((t) => t.id)).toEqual(['northstar', 'aurelia', 'bloom', 'ember-oak', 'lumen']);
    for (const template of TEMPLATES) {
      expect(template.project.pages.length, template.name).toBe(3);
      expect(template.project.pages[0].blocks.length, template.name).toBeGreaterThan(2);
      for (const page of template.project.pages) {
        expect(page.slug, `${template.name}/${page.name}`).toMatch(/^[a-z0-9-]+$/);
      }
      const slugs = template.project.pages.map((p) => p.slug);
      expect(new Set(slugs).size, `${template.name} unique slugs`).toBe(slugs.length);
    }
  });

  it('keeps every template free of audit errors and warnings', () => {
    for (const template of TEMPLATES) {
      const result = auditProject(template.project);
      expect(result.score, template.name).toBe(100);
      expect(result.errors, template.name).toBe(0);
      expect(result.warnings, template.name).toBe(0);
    }
  });

  it('instantiates independent copies with fresh ids', () => {
    const a = instantiateTemplate('northstar');
    const b = instantiateTemplate('northstar');
    expect(a.id).not.toBe(b.id);
    expect(a.pages[0].id).not.toBe(b.pages[0].id);
    expect(a.pages[1].id).not.toBe(b.pages[1].id);
    a.pages[0].blocks[0].props.title = 'Changed copy';
    expect(b.pages[0].blocks[0].props.title).not.toBe('Changed copy');
    expect(instantiateTemplate('northstar').pages[0].blocks[0].props.title).not.toBe('Changed copy');
  });

  it('returns undefined for unknown template ids', () => {
    expect(getTemplate('nope')).toBeUndefined();
  });

  it('creates a valid blank project with a hero block', () => {
    const blank = createBlankProject('My site');
    expect(blank.name).toBe('My site');
    expect(blank.pages).toHaveLength(1);
    expect(blank.pages[0].slug).toBe('home');
    expect(blank.pages[0].blocks).toHaveLength(1);
    expect(blank.pages[0].blocks[0].type).toBe('hero');
    expect(blank.theme.presetId).toBe('midnight');
    expect(blank.settings.brandName.length).toBeGreaterThan(0);
  });
});
