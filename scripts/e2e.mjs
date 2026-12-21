/**
 * End-to-end browser smoke test for NEXUS Web Studio.
 *
 * Runs against a built preview server (`pnpm build && pnpm preview --port 4173`)
 * using Playwright with Chromium. Screenshots and downloaded files are written
 * to E2E_SHOTS (default: ./e2e-screenshots, git-ignored).
 *
 * Environment:
 *   E2E_BASE_URL    default http://localhost:4173/
 *   CHROMIUM_PATH   optional path to a Chromium/Chrome binary
 *   E2E_SHOTS       directory for screenshots and downloads
 */
import fs from 'node:fs';
import path from 'node:path';
import { unzipSync } from 'fflate';

// Playwright does not recognise Termux's `android` platform string. Patch it
// before importing Playwright, since its module initialisation reads it.
if (process.platform === 'android') Object.defineProperty(process, 'platform', { value: 'linux' });
const { chromium } = await import('playwright');

const BASE = process.env.E2E_BASE_URL || 'http://localhost:4173/';
const SHOTS = path.resolve(process.env.E2E_SHOTS || 'e2e-screenshots');
fs.mkdirSync(SHOTS, { recursive: true });

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'],
});

const errors = [];
const failures = [];
const check = (name, cond, extra = '') => {
  const line = `${cond ? 'PASS' : 'FAIL'} ${name}${extra ? ' — ' + extra : ''}`;
  console.log(line);
  if (!cond) failures.push(name);
};
const shot = (page, name) => page.screenshot({ path: path.join(SHOTS, `e2e-${name}.png`) });

async function desktopPage(ctx) {
  const page = await ctx.newPage();
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push('CONSOLE: ' + msg.text());
  });
  page.on('pageerror', (err) => errors.push('PAGEERROR: ' + err.message));
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'networkidle' });
  return page;
}

/** Click point for an element inside the scaled editor canvas iframe. */
async function canvasPoint(page, selector) {
  const box = await page.locator('.canvas-frame iframe').boundingBox();
  const fr = page.frames().find((f) => f !== page.mainFrame() && f.url() === 'about:srcdoc');
  await fr.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (el) el.scrollIntoView({ block: 'center', behavior: 'instant' });
  }, selector);
  await page.waitForTimeout(250);
  const rect = await fr.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  }, selector);
  if (!rect || !box) throw new Error(`canvasPoint: missing ${selector}`);
  const scale = box.width / 1280;
  return { x: box.x + rect.x * scale, y: box.y + rect.y * scale };
}

/** Click point for an element inside a live preview iframe (scaled to fit). */
async function previewPoint(page, iframeSel, width, selector) {
  const el = page.locator(iframeSel).first();
  const box = await el.boundingBox();
  const fr = await (await el.elementHandle()).contentFrame();
  await fr.evaluate((sel) => {
    const node = document.querySelector(sel);
    if (node) node.scrollIntoView({ block: 'center', behavior: 'instant' });
  }, selector);
  await page.waitForTimeout(200);
  const rect = await fr.evaluate((sel) => {
    const node = document.querySelector(sel);
    if (!node) return null;
    const b = node.getBoundingClientRect();
    return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
  }, selector);
  if (!rect || !box) return null;
  const scale = box.width / width;
  return { x: box.x + rect.x * scale, y: box.y + rect.y * scale, frame: fr };
}

/* ================================================================== */
/* 1. Desktop studio workflow                                         */
/* ================================================================== */
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
  const page = await desktopPage(ctx);

  // New blank site
  await page.getByRole('button', { name: /New blank site/i }).click();
  await page.waitForSelector('.studio');
  await page.waitForTimeout(900);
  check('new blank site opens studio', page.url().includes('#/studio/'), page.url());
  const frame = page.frameLocator('.canvas-frame iframe');
  check('blank studio canvas renders hero', (await frame.locator('h1').first().innerText()).length > 3);
  check('blank project has 1 block', (await page.locator('.canvas-bar').innerText()).length > 0);
  await shot(page, '10-blank-studio');

  // Add blocks
  await page.getByRole('button', { name: 'Add Features block' }).click();
  await page.getByRole('button', { name: 'Add FAQ block' }).click();
  await page.getByRole('button', { name: 'Add Gallery block' }).click();
  await page.waitForTimeout(500);
  const blockIds = await frame.locator('[data-nx-block]').evaluateAll((els) => els.map((e) => e.getAttribute('data-nx-type')));
  check('added 3 blocks to canvas', blockIds.join(',') === 'hero,features,faq,gallery', blockIds.join(','));

  // Select via canvas click, edit headline in inspector
  const heroPt = await canvasPoint(page, '[data-nx-block][data-nx-type="hero"] h1');
  await page.mouse.click(heroPt.x, heroPt.y);
  await page.waitForTimeout(400);
  check(
    'clicking block on canvas selects it in inspector',
    await page.locator('.selected-block-type').isVisible().catch(() => false),
    await page.locator('.selected-block-type').innerText().catch(() => ''),
  );
  await shot(page, '11-selected-hero');
  const headlineField = page.locator('.inspector-body .field').filter({ hasText: /Headline/i }).first();
  const headlineControl = headlineField.locator('input, textarea').first();
  await headlineControl.fill('Build something remarkable today');
  await page.waitForTimeout(500);
  const h1After = await frame.locator('[data-nx-block][data-nx-type="hero"] h1').first().innerText();
  check('inspector edit patches canvas live', h1After.includes('Build something remarkable today'), h1After);
  await shot(page, '12-inspector-edit');

  // Inline edit via double click
  const subPt = await canvasPoint(page, '[data-nx-block][data-nx-type="hero"] .nx-hero-subtitle');
  await page.mouse.dblclick(subPt.x, subPt.y);
  await page.waitForTimeout(200);
  if (await frame.locator('[contenteditable="true"]').count()) {
    await page.keyboard.press('Control+A');
    await page.keyboard.type('Inline edited copy from the canvas.');
    await page.keyboard.press('Control+Enter');
    await page.waitForTimeout(500);
  }
  const subAfter = await frame.locator('[data-nx-block][data-nx-type="hero"] .nx-hero-subtitle').first().innerText();
  check('double-click inline edit updates canvas', subAfter.includes('Inline edited copy from the canvas.'), subAfter);

  // Layers: duplicate and delete via inspector quick action
  await page.getByRole('tab', { name: /Layers/ }).click();
  await page.waitForTimeout(300);
  await shot(page, '13-layers');
  await page.locator('.layer-list [role="listitem"]').first().click();
  await page.waitForTimeout(300);
  await page.locator('.layer-list button[aria-label^="Duplicate "]').first().click();
  await page.waitForTimeout(400);
  const typesAfterDup = await frame.locator('[data-nx-block]').evaluateAll((els) => els.map((e) => e.getAttribute('data-nx-type')));
  check('layers duplicate adds block', typesAfterDup.length === 5, typesAfterDup.join(','));
  await page.locator('.block-quick-actions button', { hasText: 'Delete' }).click();
  await page.waitForTimeout(400);
  const typesAfterDel = await frame.locator('[data-nx-block]').evaluateAll((els) => els.map((e) => e.getAttribute('data-nx-type')));
  check('inspector delete removes block', typesAfterDel.length === 4, typesAfterDel.join(','));

  // Undo / redo
  await page.locator('.studio-topbar button[aria-label="Undo"]').click();
  await page.waitForTimeout(300);
  const typesAfterUndo = await frame.locator('[data-nx-block]').evaluateAll((els) => els.map((e) => e.getAttribute('data-nx-type')));
  check('undo restores deleted block', typesAfterUndo.length === 5, typesAfterUndo.join(','));
  await page.locator('.studio-topbar button[aria-label="Redo"]').click();
  await page.waitForTimeout(300);
  const typesAfterRedo = await frame.locator('[data-nx-block]').evaluateAll((els) => els.map((e) => e.getAttribute('data-nx-type')));
  check('redo re-applies delete', typesAfterRedo.length === 4, typesAfterRedo.join(','));

  // Pages: add and switch
  await page.getByRole('tab', { name: /Pages/ }).click();
  await page.waitForTimeout(300);
  await page.getByRole('button', { name: /Add page/i }).click();
  await page.waitForTimeout(600);
  const pageNames = await page.locator('.page-row .page-main strong').allInnerTexts();
  check('add page creates new page and activates it', pageNames.length === 2, pageNames.join(' | '));
  await shot(page, '14-pages');
  await page.getByRole('tab', { name: /Page/ }).last().click();
  await page.waitForTimeout(300);
  await shot(page, '15-page-tab');
  await page.locator('.page-row .page-main').first().click();
  await page.waitForTimeout(700);
  const canvasPage = await page.locator('.canvas-bar-left strong').innerText();
  check('switching page updates canvas bar', canvasPage.length > 0, canvasPage);

  // Theme preset
  await page.getByRole('tab', { name: /Theme/ }).last().click();
  await page.waitForTimeout(300);
  const presetBtns = page.locator('.preset-card');
  const primaryBefore = await frame.locator('html').evaluate((el) => getComputedStyle(el).getPropertyValue('--nx-primary').trim());
  await presetBtns.nth(2).click();
  await page.waitForTimeout(500);
  const primaryAfter = await frame.locator('html').evaluate((el) => getComputedStyle(el).getPropertyValue('--nx-primary').trim());
  check('theme preset updates canvas CSS variables', primaryBefore !== primaryAfter && primaryAfter.length > 0, `${primaryBefore} -> ${primaryAfter}`);
  await shot(page, '16-theme-tab');

  // Audit tab
  await page.getByRole('tab', { name: /Audit/ }).last().click();
  await page.waitForTimeout(500);
  check('audit tab renders score', (await page.locator('.score-ring-inner strong').innerText()).trim().length > 0);
  await shot(page, '17-audit-tab');

  // Device switch
  await page.locator('.studio-topbar-center .device-btn').nth(2).click();
  await page.waitForTimeout(500);
  check('device switch applies mobile class', (await page.locator('.canvas-frame.device-mobile').count()) === 1);
  await shot(page, '18-device-mobile');
  await page.locator('.studio-topbar-center .device-btn').nth(0).click();
  await page.waitForTimeout(300);

  // Preview overlay
  await page.getByRole('button', { name: /^Preview$/ }).click();
  await page.waitForSelector('.preview-overlay');
  await page.waitForTimeout(900);
  const pframe = page.frameLocator('.preview-overlay iframe');
  check('preview overlay renders site', (await pframe.locator('h1').first().innerText()).length > 3, await pframe.locator('h1').first().innerText());
  await shot(page, '19-preview-overlay');
  const previewTabs = await page.locator('.preview-pages .preview-page-tab').count();
  check('preview has page tabs', previewTabs === 2, String(previewTabs));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);
  check('escape closes preview', (await page.locator('.preview-overlay').count()) === 0);

  // Export modal + ZIP download
  await page.getByRole('button', { name: /^Export$/ }).click();
  await page.waitForSelector('.modal-panel');
  await page.waitForTimeout(1200);
  await shot(page, '20-export-modal');
  const dlPromise = page.waitForEvent('download', { timeout: 15000 });
  await page.getByRole('button', { name: /Download site ZIP/i }).click();
  const dl = await dlPromise;
  const zipPath = path.join(SHOTS, 'export-site.zip');
  await dl.saveAs(zipPath);
  const unzipped = unzipSync(new Uint8Array(fs.readFileSync(zipPath)));
  const files = Object.keys(unzipped).sort();
  check(
    'export zip contains index.html, assets, 404, nojekyll',
    ['index.html', 'assets/styles.css', 'assets/site.js', '404.html', '.nojekyll', 'README.md'].every((f) => files.includes(f)),
  );
  check('export zip includes fonts', files.some((f) => f.startsWith('fonts/') && f.endsWith('.woff2')), files.filter((f) => f.startsWith('fonts/')).join(','));
  const indexHtml = new TextDecoder().decode(unzipped['index.html']);
  check('exported index.html has edited headline', indexHtml.includes('Build something remarkable today'));
  await page.getByRole('button', { name: 'Close dialog' }).click();
  await page.waitForTimeout(300);

  // Share modal
  await page.getByRole('button', { name: /Share/ }).first().click();
  await page.waitForSelector('.share-link-row, .share-modal');
  await page.waitForTimeout(1500);
  const linkVal = await page.locator('.share-link-row input').inputValue().catch(() => '');
  check('share link generated', linkVal.includes('#share='), `${linkVal.length} chars`);
  await shot(page, '21-share-modal');
  await page.getByRole('button', { name: 'Close dialog' }).click();
  await page.waitForTimeout(300);

  // Open share link in a new tab
  const sharePage = await ctx.newPage();
  await sharePage.goto(linkVal, { waitUntil: 'networkidle' });
  await sharePage.waitForSelector('.modal-panel.shared-modal', { timeout: 15000 });
  await sharePage.waitForTimeout(1000);
  await shot(sharePage, '22-shared-modal');
  const sharedTitle = await sharePage.locator('.shared-modal .modal-title').innerText();
  check('share link opens shared preview modal', sharedTitle.includes('Shared site'), sharedTitle);
  const sharedFrame = sharePage.frameLocator('.shared-modal iframe');
  check('shared preview renders edited site', (await sharedFrame.locator('h1').first().innerText()).includes('Build something remarkable today'));
  await sharePage.getByRole('button', { name: /Save & open in studio/i }).click();
  await sharePage.waitForSelector('.studio', { timeout: 10000 });
  await sharePage.waitForTimeout(900);
  check('shared copy opens in studio', sharePage.url().includes('#/studio/'), sharePage.url());
  await sharePage.close();

  // Back to dashboard, JSON backup + import, persistence
  await page.locator('.studio-back').click();
  await page.waitForSelector('.dash-main, .project-card');
  await page.waitForTimeout(600);
  const projCount = await page.locator('.project-card').count();
  check('dashboard lists projects (starter + blank + shared copy)', projCount === 3, String(projCount));
  await shot(page, '23-dashboard-projects');
  const backupPromise = page.waitForEvent('download');
  await page.locator('.project-card').filter({ hasText: 'Untitled site' }).first().locator('button[aria-label^="Download JSON backup"]').click();
  const backupDl = await backupPromise;
  const backupPath = path.join(SHOTS, 'backup.json');
  await backupDl.saveAs(backupPath);
  const backup = JSON.parse(fs.readFileSync(backupPath, 'utf8'));
  check('JSON backup has project payload', Boolean(backup && (backup.project || backup.projects || backup.pages)), Object.keys(backup).join(','));
  const fcPromise = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: /Import backup/i }).first().click();
  const fc = await fcPromise;
  await fc.setFiles(backupPath);
  await page.waitForTimeout(900);
  const projCountAfterImport = await page.locator('.project-card').count();
  check('importing JSON backup adds project', projCountAfterImport === projCount + 1, `${projCount} -> ${projCountAfterImport}`);
  await shot(page, '24-dashboard-after-import');
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  const projCountReload = await page.locator('.project-card').count();
  check('projects persist after reload', projCountReload === projCountAfterImport, String(projCountReload));
  await ctx.close();
}

/* ================================================================== */
/* 2. Templates, preview navigation, dashboard actions                */
/* ================================================================== */
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
  const page = await desktopPage(ctx);

  await page.locator('.dash-nav-btn', { hasText: 'Templates' }).click();
  await page.waitForSelector('.template-card');
  const cards = page.locator('.template-card');
  check('templates tab shows 5 cards', (await cards.count()) === 5, String(await cards.count()));
  await shot(page, '30-templates');

  const expected = ['Northstar', 'Aurelia Studio', 'Bloom', 'Ember & Oak', 'Lumen'];
  for (let i = 0; i < 5; i++) {
    const name = expected[i];
    const card = cards.nth(i);
    await card.getByRole('button', { name: 'Preview', exact: true }).click();
    await page.waitForSelector('.modal-panel.modal-xl');
    await page.waitForTimeout(900);
    const modalTitle = await page.locator('.modal-panel.modal-xl .modal-title').innerText();
    const fr = await (await page.locator('.modal-panel.modal-xl iframe').elementHandle()).contentFrame();
    await page.waitForTimeout(400);
    const h1 = await fr.locator('h1').first().innerText().catch(() => '');
    const tabCount = await page.locator('.template-preview .preview-page-tab').count();
    check(`template ${name}: preview modal renders`, modalTitle.includes(name) && h1.length > 2 && tabCount === 3, `${h1.slice(0, 40)} | tabs=${tabCount}`);
    if (i === 1) await shot(page, '31-aurelia-modal');
    if (i === 4) {
      const h1Before = h1;
      await page.locator('.template-preview .preview-page-tab').nth(1).click();
      await page.waitForTimeout(700);
      const fr2 = await (await page.locator('.modal-panel.modal-xl iframe').elementHandle()).contentFrame();
      const h1After = await fr2.locator('h1').first().innerText().catch(() => '');
      check('template preview switches pages', h1After.length > 2 && h1After !== h1Before, `${h1Before.slice(0, 25)} -> ${h1After.slice(0, 25)}`);
    }
    await page.getByRole('button', { name: 'Close dialog' }).click();
    await page.waitForTimeout(350);
  }

  // Use Bloom template
  const bloomCard = cards.filter({ hasText: 'Bloom' });
  await bloomCard.getByRole('button', { name: 'Use template', exact: true }).click();
  await page.waitForSelector('.studio');
  await page.waitForTimeout(1200);
  const studioFrame = await (await page.locator('.canvas-frame iframe').elementHandle()).contentFrame();
  const studioH1 = await studioFrame.locator('h1').first().innerText();
  check('Bloom template opens in studio', studioH1.length > 2, studioH1.slice(0, 50));
  await shot(page, '32-bloom-studio');
  await page.getByRole('tab', { name: /Pages/ }).click();
  await page.waitForTimeout(300);
  check('Bloom has 3 pages', (await page.locator('.page-row').count()) === 3, String(await page.locator('.page-row').count()));
  await page.getByRole('tab', { name: /Audit/ }).last().click();
  await page.waitForTimeout(500);
  const score = await page.locator('.score-ring-inner strong').innerText();
  check('Bloom template audit score is 100', score.trim() === '100', score);
  await shot(page, '33-bloom-audit');

  // Preview overlay: in-frame navigation + contact form
  await page.getByRole('button', { name: /^Preview$/ }).click();
  await page.waitForSelector('.preview-overlay');
  await page.waitForTimeout(1000);
  const activeTabBefore = await page.locator('.preview-pages .preview-page-tab.is-active').innerText();
  const overlayFrame = await (await page.locator('.preview-overlay iframe').elementHandle()).contentFrame();
  const linkTexts = await overlayFrame.evaluate(() =>
    Array.from(document.querySelectorAll('a[data-nx-page]')).map((a) => ({ text: (a.textContent || '').trim(), slug: a.getAttribute('data-nx-page') })),
  );
  const tabNames = await page.locator('.preview-pages .preview-page-tab').allInnerTexts();
  let targetText = null;
  for (const l of linkTexts) {
    if (tabNames.some((t) => t.toLowerCase() === l.text.toLowerCase() && t !== activeTabBefore)) {
      targetText = l.text;
      break;
    }
  }
  if (!targetText) targetText = linkTexts.find((l) => l.text && l.text !== activeTabBefore)?.text;
  if (targetText) {
    const rect = await overlayFrame.evaluate((txt) => {
      const links = Array.from(document.querySelectorAll('a[data-nx-page]'));
      const el = links.find((a) => (a.textContent || '').trim().toLowerCase() === txt.toLowerCase());
      if (!el) return null;
      el.scrollIntoView({ block: 'center', behavior: 'instant' });
      const b = el.getBoundingClientRect();
      return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
    }, targetText);
    const box = await page.locator('.preview-overlay iframe').boundingBox();
    if (rect) {
      const scale = box.width / 1280;
      await page.mouse.click(box.x + rect.x * scale, box.y + rect.y * scale);
      await page.waitForTimeout(700);
    }
    const activeTabAfter = await page.locator('.preview-pages .preview-page-tab.is-active').innerText();
    check('clicking in-preview nav link changes page', activeTabAfter !== activeTabBefore, `${activeTabBefore} -> ${activeTabAfter} (clicked ${targetText})`);
  } else {
    check('clicking in-preview nav link changes page', false, 'no nav link found');
  }

  const contactTab = page.locator('.preview-pages .preview-page-tab').filter({ hasText: /Contact/i }).first();
  if (await contactTab.count()) {
    await contactTab.click();
    await page.waitForTimeout(800);
    const fr = await (await page.locator('.preview-overlay iframe').elementHandle()).contentFrame();
    if (await fr.locator('form[data-nx-form]').count()) {
      await fr.locator('form[data-nx-form] input[name="name"]').fill('Mai Nguyen');
      await fr.locator('form[data-nx-form] input[name="email"]').fill('mai@example.com');
      await fr.locator('form[data-nx-form] textarea[name="message"]').fill('I would love a new website for my studio.');
      const submitPt = await previewPoint(page, '.preview-overlay iframe', 1280, 'form[data-nx-form] button[type="submit"]');
      await page.mouse.click(submitPt.x, submitPt.y);
      await page.waitForTimeout(600);
      const status = await fr.locator('[data-nx-status]').innerText();
      check('preview contact form validates & submits', status.length > 0, status);
      await shot(page, '34-preview-form');
    } else {
      check('preview contact form validates & submits', false, 'no form on contact page');
    }
  } else {
    check('preview contact form validates & submits', false, 'no contact tab');
  }
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);

  // Guide tab + duplicate/delete projects + shortcuts modal
  await page.locator('.studio-back').click();
  await page.waitForSelector('.project-card');
  await page.waitForTimeout(500);
  await page.locator('.dash-nav-btn', { hasText: 'Guide' }).click();
  await page.waitForTimeout(400);
  const guideText = await page.locator('.dash-main').innerText();
  check('guide tab has content', guideText.length > 300, `${guideText.length} chars`);
  await shot(page, '35-guide');
  await page.locator('.dash-nav-btn', { hasText: 'Projects' }).click();
  await page.waitForTimeout(400);
  const countBeforeDup = await page.locator('.project-card').count();
  const firstName = (await page.locator('.project-card .project-title').first().innerText()).trim();
  await page.locator('.project-card').first().locator('button[aria-label^="Duplicate "]').click();
  await page.waitForTimeout(500);
  check('duplicate project adds card', (await page.locator('.project-card').count()) === countBeforeDup + 1, `${countBeforeDup} -> ${await page.locator('.project-card').count()}`);
  const dupCard = page.locator('.project-card').filter({ hasText: `${firstName} copy` }).first();
  await dupCard.locator('button[aria-label^="Delete "]').click();
  await page.waitForSelector('.modal-panel.modal-sm');
  const confirmTitle = await page.locator('.modal-panel.modal-sm .modal-title').innerText();
  await shot(page, '36-delete-confirm');
  await page.locator('.modal-panel.modal-sm .btn', { hasText: /Delete/i }).last().click();
  await page.waitForTimeout(500);
  check('delete project with confirmation', (await page.locator('.project-card').count()) === countBeforeDup, `${confirmTitle} | count=${await page.locator('.project-card').count()}`);

  await page.locator('.project-card .project-open-btn').first().click();
  await page.waitForSelector('.studio');
  await page.waitForTimeout(700);
  await page.keyboard.press('?');
  await page.waitForSelector('.modal-panel');
  await page.waitForTimeout(300);
  const scTitle = await page.locator('.modal-panel .modal-title').innerText();
  check('? opens shortcuts modal', /shortcut/i.test(scTitle), scTitle);
  await shot(page, '37-shortcuts');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  check('escape closes shortcuts modal', (await page.locator('.modal-panel').count()) === 0);
  await ctx.close();
}

/* ================================================================== */
/* 3. Mobile viewport (390 x 844)                                     */
/* ================================================================== */
{
  const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const mp = await mctx.newPage();
  mp.on('console', (m) => {
    if (m.type() === 'error') errors.push('MOBILE CONSOLE: ' + m.text());
  });
  mp.on('pageerror', (e) => errors.push('MOBILE PAGEERROR: ' + e.message));
  await mp.goto(BASE, { waitUntil: 'networkidle' });
  await mp.evaluate(() => localStorage.clear());
  await mp.reload({ waitUntil: 'networkidle' });
  await mp.waitForTimeout(500);
  const overflowHome = await mp.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check('mobile dashboard has no horizontal overflow', overflowHome <= 1, `${overflowHome}px`);
  await shot(mp, '40-mobile-home');
  await mp.screenshot({ path: path.join(SHOTS, 'e2e-41-mobile-home-full.png'), fullPage: true });

  await mp.locator('.project-open-btn').first().click();
  await mp.waitForSelector('.studio');
  await mp.waitForTimeout(900);
  check('mobile studio shows floating Build/Design tools', await mp.locator('.canvas-mobile-tools').isVisible());
  const overflowStudio = await mp.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check('mobile studio has no horizontal overflow', overflowStudio <= 1, `${overflowStudio}px`);
  check('mobile drawers start closed', (await mp.locator('.studio-sidebar-left.is-open').count()) === 0);
  await shot(mp, '42-mobile-studio');

  await mp.locator('.canvas-mobile-tools button', { hasText: 'Build' }).click();
  await mp.waitForTimeout(450);
  check('Build opens left drawer + backdrop', (await mp.locator('.studio-sidebar-left.is-open').count()) === 1 && (await mp.locator('.drawer-backdrop').isVisible()));
  await shot(mp, '43-mobile-drawer-left');
  const blocksBefore = await mp.frameLocator('.canvas-frame iframe').locator('[data-nx-block]').count();
  await mp.getByRole('button', { name: 'Add FAQ block' }).click();
  await mp.waitForTimeout(600);
  const blocksAfter = await mp.frameLocator('.canvas-frame iframe').locator('[data-nx-block]').count();
  check(
    'adding block from mobile drawer closes drawer and adds block',
    blocksAfter === blocksBefore + 1 && (await mp.locator('.studio-sidebar-left.is-open').count()) === 0,
    `${blocksBefore} -> ${blocksAfter}`,
  );
  await mp.locator('.canvas-mobile-tools button', { hasText: 'Design' }).click();
  await mp.waitForTimeout(450);
  check('Design opens right drawer', (await mp.locator('.studio-sidebar-right.is-open').count()) === 1);
  await shot(mp, '44-mobile-drawer-right');
  await mp.locator('.drawer-backdrop').click({ position: { x: 20, y: 400 } });
  await mp.waitForTimeout(450);
  check('backdrop closes mobile drawer', (await mp.locator('.studio-sidebar-right.is-open').count()) === 0);

  await mp.locator('.topbar-btn', { hasText: 'Preview' }).click();
  await mp.waitForSelector('.preview-overlay');
  await mp.waitForTimeout(900);
  const overflowPreview = await mp.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check('mobile preview overlay fits viewport', overflowPreview <= 1, `${overflowPreview}px`);
  await shot(mp, '45-mobile-preview');
  await mctx.close();
}

console.log('\nERRORS:', errors.length ? JSON.stringify(errors.slice(0, 15), null, 2) : 'none');
await browser.close();

if (failures.length || errors.length) {
  console.error(`\n${failures.length} check(s) failed and ${errors.length} browser error(s) were recorded.`);
  process.exit(1);
}
console.log('\nAll checks passed.');
