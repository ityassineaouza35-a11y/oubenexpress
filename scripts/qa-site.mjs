// Full-site QA. Run `npm run build`, then `npm run preview`, then `node scripts/qa-site.mjs`.
import {chromium} from '@playwright/test';
import {mkdir, writeFile} from 'node:fs/promises';

const base = 'http://localhost:3000';
const pages = ['', 'about/', 'products/', 'products/desktops/', 'services/', 'inventory/', 'faq/', 'privacy/', 'terms/'];
const locales = ['fr', 'en'];
const widths = [375, 390, 768, 1024, 1440, 1920];
const out = 'qa/site';
await mkdir(out, {recursive: true});

const browser = await chromium.launch({executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true});
const problems = [];
const titles = new Map();
const links = new Set();
const fail = (msg) => {problems.push(msg); console.log('FAIL', msg);};

for (const width of widths) {
  const context = await browser.newContext({viewport: {width, height: 900}});
  const page = await context.newPage();
  const errors = [];
  page.on('console', m => {if (m.type() === 'error' || m.type() === 'warning') errors.push(m.text());});
  page.on('pageerror', e => errors.push(String(e)));
  for (const locale of locales) for (const p of pages) {
    const url = `${base}/${locale}/${p}`;
    errors.length = 0;
    const res = await page.goto(url, {waitUntil: 'networkidle'});
    if (!res || res.status() !== 200) fail(`${url} status ${res?.status()}`);
    // Scroll through the page so lazy images and reveal animations settle.
    await page.evaluate(async () => {for (let y = 0; y < document.body.scrollHeight; y += 600) {window.scrollTo(0, y); await new Promise(r => setTimeout(r, 25));} window.scrollTo(0, 0);});
    await page.waitForTimeout(250);
    const info = await page.evaluate(() => {
      const doc = document.documentElement;
      const wide = [...document.querySelectorAll('body *')].filter(el => {const r = el.getBoundingClientRect(); return r.width > 0 && r.right > doc.clientWidth + 1 && !el.closest('.brand-marquee-window,.markets-map,.inquiry-honeypot,.skip-link,.page-top');}).slice(0, 5).map(el => `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 40)}`);
      const broken = [...document.images].filter(img => img.complete && img.naturalWidth === 0).map(img => img.src);
      const ids = [...document.querySelectorAll('[id]')].map(el => el.id);
      const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
      return {
        overflow: doc.scrollWidth > doc.clientWidth + 1, wide, broken, dupes,
        title: document.title, desc: document.querySelector('meta[name="description"]')?.content,
        h1: document.querySelectorAll('h1').length, lang: doc.lang,
        bad: /\uFFFD|Ã©|Ã¨|\?\?/.test(document.body.innerText),
        missingAlt: [...document.images].filter(img => !img.hasAttribute('alt')).length,
        hrefs: [...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href')),
      };
    });
    if (info.overflow) fail(`${url} @${width} horizontal overflow: ${info.wide.join(', ')}`);
    if (info.broken.length) fail(`${url} broken images ${info.broken.join(', ')}`);
    if (info.dupes.length) fail(`${url} duplicate ids ${[...new Set(info.dupes)].join(', ')}`);
    if (info.h1 !== 1) fail(`${url} has ${info.h1} h1`);
    if (info.bad) fail(`${url} encoding problem`);
    if (info.missingAlt) fail(`${url} ${info.missingAlt} images without alt`);
    if (!info.desc) fail(`${url} missing description`);
    if (info.lang !== (locale === 'en' ? 'en-CA' : 'fr-CA')) fail(`${url} lang ${info.lang}`);
    if (errors.length) fail(`${url} @${width} console: ${errors.join(' | ')}`);
    if (width === 1440) {
      titles.set(url, info.title);
      info.hrefs.forEach(h => {if (h.startsWith('/')) links.add(h.split('#')[0].split('?')[0] || '/');});
    }
    if ([390, 1440].includes(width)) await page.screenshot({path: `${out}/${locale}-${(p || 'home/').replace(/\//g, '_')}${width}.png`, fullPage: true});
  }
  await context.close();
}

// Unique titles.
const seen = new Map();
for (const [url, title] of titles) {if (seen.has(title)) fail(`duplicate title "${title}" on ${url} and ${seen.get(title)}`); seen.set(title, url);}

// Internal links resolve.
for (const href of links) {const r = await fetch(base + href); if (r.status !== 200) fail(`link ${href} -> ${r.status}`);}

// Interactions on desktop and mobile.
{
  const context = await browser.newContext({viewport: {width: 1440, height: 900}});
  const page = await context.newPage();
  await page.goto(`${base}/fr/products/`);
  await page.click('.header .languages a[lang="en"]');
  if (!page.url().endsWith('/en/products/')) fail(`language switch went to ${page.url()}`);
  await page.locator('.header .desktop-nav button.nav-dropdown-trigger').first().click();
  if (!(await page.locator('#nav-desktop-products').isVisible())) fail('products dropdown not visible');
  await page.keyboard.press('Escape');

  // Form validation and email fallback (no endpoint configured).
  await page.goto(`${base}/en/`);
  await page.click('#inquiry button[type="submit"]');
  const errorCount = await page.locator('#inquiry .inquiry-error').count();
  if (errorCount !== 7) fail(`expected 7 required errors, got ${errorCount}`);
  const focused = await page.evaluate(() => document.activeElement?.getAttribute('name'));
  if (focused !== 'name') fail(`first invalid field not focused (${focused})`);
  await page.fill('#inquiry-email', 'not-an-email');
  await page.locator('#inquiry-email').blur();
  if (!(await page.locator('#inquiry-email-error').textContent())?.includes('valid')) fail('email validation message missing');
  await page.fill('#inquiry-name', 'Test Buyer');
  await page.fill('#inquiry-company', 'Test Co');
  await page.fill('#inquiry-email', 'buyer@example.com');
  await page.fill('#inquiry-country', 'Morocco');
  await page.selectOption('#inquiry-type', 'purchasing');
  await page.fill('#inquiry-requirements', 'HP EliteBook 840, Grade A');
  await page.fill('#inquiry-message', 'Test message é à ç');
  let mailto = '';
  await page.evaluate(() => {window.__mailto = ''; window.addEventListener('beforeunload', () => {});});
  page.on('framenavigated', f => {if (f.url().startsWith('mailto:')) mailto = f.url();});
  await page.route('mailto:*', route => {mailto = route.request().url(); route.abort();});
  await page.click('#inquiry button[type="submit"]');
  await page.waitForTimeout(400);
  const status = await page.locator('#inquiry .inquiry-status').textContent();
  if (!status?.includes('email application')) fail(`email fallback status missing: ${status}`);
  if (status?.toLowerCase().includes('has been sent')) fail('fake success message shown');
  console.log('mailto captured:', mailto ? mailto.slice(0, 120) : '(navigation handled by browser)');

  // Pre-fill from product link.
  await page.goto(`${base}/en/products/?type=purchasing&product=HP%20ZBook#quote`);
  await page.waitForTimeout(200);
  if ((await page.inputValue('#quote-form-requirements')) !== 'HP ZBook') fail('product prefill failed');
  await context.close();

  const mobile = await browser.newContext({viewport: {width: 390, height: 844}});
  const m = await mobile.newPage();
  await m.goto(`${base}/fr/`);
  await m.click('.menu-toggle');
  if (!(await m.locator('#mobile-nav').isVisible())) fail('mobile nav did not open');
  await m.click('#mobile-nav button.nav-dropdown-trigger >> nth=1');
  if (!(await m.locator('#nav-mobile-services').isVisible())) fail('mobile services submenu did not open');
  await m.click('#nav-mobile-services a >> nth=1');
  await m.waitForLoadState();
  if (!m.url().includes('/fr/services/#bulk-purchasing')) fail(`mobile submenu link went to ${m.url()}`);
  await mobile.close();
}

await browser.close();
await writeFile(`${out}/results.json`, JSON.stringify({problems, titles: Object.fromEntries(titles), links: [...links]}, null, 2), 'utf8');
console.log(problems.length ? `${problems.length} problem(s)` : 'All checks passed', `— ${titles.size} pages, ${links.size} internal links`);
process.exit(problems.length ? 1 : 0);
