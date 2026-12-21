import { describe, expect, it } from 'vitest';
import { auditProject, siteStats } from './audit';
import { createBlankProject, instantiateTemplate, TEMPLATES } from './templates';
import { makeTheme } from './theme';

describe('site audit', () => {
  it('gives every built-in template a strong, clean bill of health', () => {
    for (const template of TEMPLATES) {
      const project = instantiateTemplate(template.id);
      const result = auditProject(project);
      const problems = result.issues
        .filter((i) => i.severity !== 'pass')
        .map((i) => `[${i.severity}/${i.category}] ${i.title}: ${i.detail}`);
      expect(problems, `${template.name} audit problems:\n${problems.join('\n')}`).toEqual([]);
      expect(result.score, template.name).toBe(100);
      expect(result.errors).toBe(0);
      expect(result.warnings).toBe(0);
    }
  });

  it('flags a blank project with placeholder links and short SEO copy', () => {
    const project = createBlankProject('Test');
    const result = auditProject(project);
    expect(result.warnings).toBeGreaterThan(0);
    const ids = result.issues.map((i) => i.id);
    expect(ids).toContain('seo-desc-' + project.pages[0].id);
    expect(result.issues.some((i) => i.category === 'Links' && i.severity === 'warning')).toBe(true);
  });

  it('catches broken links, missing contact destinations and empty pages', () => {
    const project = createBlankProject('Broken');
    const page = project.pages[0];
    page.blocks[0].props.primaryHref = 'page:missing';
    page.blocks.push({
      id: 'blk_contact',
      type: 'contact',
      name: 'Contact',
      props: { email: '', formEndpoint: '', title: 'Talk' },
      style: { background: 'none', padding: 'lg', width: 'contained', align: 'left', radius: 'default', hideOn: [] },
    });
    page.blocks.push({
      id: 'blk_image',
      type: 'image',
      name: 'Image',
      props: { image: 'asset:aurora', alt: '' },
      style: { background: 'none', padding: 'lg', width: 'contained', align: 'left', radius: 'default', hideOn: [] },
    });
    page.blocks.push({
      id: 'blk_hero2',
      type: 'hero',
      name: 'Second hero',
      props: { title: 'Another headline' },
      style: { background: 'none', padding: 'lg', width: 'contained', align: 'left', radius: 'default', hideOn: [] },
    });
    const result = auditProject(project);
    expect(result.issues.find((i) => i.id === 'links-' + page.blocks[0].id)?.severity).toBe('error');
    expect(result.issues.find((i) => i.id === 'contact-destination-blk_contact')?.severity).toBe('error');
    expect(result.issues.find((i) => i.id === 'alt-blk_image')?.severity).toBe('warning');
    expect(result.issues.find((i) => i.id === 'h1-' + page.id)?.severity).toBe('error');
  });

  it('flags low-contrast palettes and invalid colour values', () => {
    const project = instantiateTemplate('northstar');
    project.theme = makeTheme('ivory');
    project.theme.colors.muted = '#d8d2c8';
    const result = auditProject(project);
    expect(result.issues.find((i) => i.id === 'contrast-muted-bg')?.severity).not.toBe('pass');
    expect(result.issues.find((i) => i.id === 'contrast-muted-surface')?.severity).not.toBe('pass');
    expect(result.score).toBeLessThan(100);
  });

  it('summarises site stats', () => {
    const project = instantiateTemplate('bloom');
    const stats = siteStats(project);
    expect(stats.pages).toBe(3);
    expect(stats.blocks).toBeGreaterThan(15);
    expect(stats.words).toBeGreaterThan(300);
  });
});
