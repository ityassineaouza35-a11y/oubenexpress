import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {encodingIssue} from './check-encoding.mjs';
import {copy} from '../src/i18n/content.ts';
import {navigationCopy} from '../src/i18n/navigation.ts';

// Verify that the guard catches lossy writes and legacy decoding, while
// preserving ordinary questions, punctuation and query strings.
for(const bad of ['Fran\u003fais','l\u003fachat','\u003f PROPOS','Qu\uFFFD bec','Qu\u00C3\u00A9bec']) assert.ok(encodingIssue(bad));
for(const good of ['À propos — Québec, l’achat et l’exportation.','Que recherchez-vous ?','https://example.com/?title=Québec']) assert.equal(encodingIssue(good),null);

await fs.mkdir('qa/encoding',{recursive:true});
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const results=[];
try {
 for(const locale of ['fr','en']) for(const route of ['', 'inventory/', 'faq/', 'products/desktops/']) {
  const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const response=await page.goto(`http://127.0.0.1:3000/${locale}/${route}`,{waitUntil:'networkidle'});
  assert.match(response.headers()['content-type'],/charset=utf-8/i);
  const raw=await response.body();new TextDecoder('utf-8',{fatal:true}).decode(raw);
  assert.equal(await page.evaluate(()=>document.characterSet),'UTF-8');
  assert.equal(await page.locator('meta[charset]').getAttribute('charset'),'utf-8');
  assert.equal(await page.locator('html').getAttribute('lang'),`${locale}-CA`);
  const text=await page.evaluate(()=>{
   const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),parts=[];
   while(walker.nextNode())if(!walker.currentNode.parentElement.closest('script,style'))parts.push(walker.currentNode.textContent);
   parts.push(...Array.from(document.querySelectorAll('meta[content],img[alt],[aria-label]')).map(e=>e.getAttribute('content')||e.getAttribute('alt')||e.getAttribute('aria-label')));
   return parts.join('\n');
  });
  assert.equal(encodingIssue(text),null,`${locale}/${route}: rendered text encoding`);
  assert.equal(await page.locator('.desktop-nav').getByRole('link',{name:navigationCopy[locale].about,exact:true}).innerText(),navigationCopy[locale].about);
  if(!route) {
   assert.equal(await page.title(),copy[locale].meta.title);
   assert.equal(await page.locator('meta[name="description"]').getAttribute('content'),copy[locale].meta.description);
   assert.equal(await page.locator('.hero-content>p:not(.eyebrow)').textContent(),copy[locale].hero.body);
   for(const width of [1440,768,390,320]) {
    await page.setViewportSize({width,height:1100});
    const about=page.locator('#company');await about.scrollIntoViewIfNeeded();await about.locator('img').evaluate(i=>i.decode());
    assert.equal(await about.locator('h2').textContent(),copy[locale].intro.title);
    assert.deepEqual(await about.locator('.intro-copy>p:not(.eyebrow)').allTextContents(),[copy[locale].intro.body,copy[locale].intro.body2]);
    const style=await about.evaluate(s=>{
     const h=getComputedStyle(s.querySelector('h2')),p=getComputedStyle(s.querySelector('.intro-copy>p:not(.eyebrow)')),e=getComputedStyle(s.querySelector('.eyebrow'));
     return {headingSize:h.fontSize,weight:h.fontWeight,bodySize:p.fontSize,lineHeight:p.lineHeight,eyebrow:e.fontSize,overflow:document.documentElement.scrollWidth>innerWidth};
    });
    if(width===1440)assert.equal(style.headingSize,'42px');
    assert.equal(style.weight,'600');assert.equal(style.bodySize,'16px');assert.equal(style.lineHeight,'28.8px');assert.equal(style.eyebrow,'11px');assert.equal(style.overflow,false);
    await about.screenshot({path:`qa/encoding/about-${locale}-${width}.png`,animations:'disabled'});
   }
   await page.locator('.nav .languages').getByRole('link',{name:locale==='fr'?'EN':'FR',exact:true}).click();
   await page.waitForURL(`**/${locale==='fr'?'en':'fr'}/`);
  }
  assert.deepEqual(errors,[]);results.push({locale,route:route||'home',charset:'UTF-8',status:'passed'});await page.close();
 }
 await fs.writeFile('qa/encoding/results.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));
}finally {await browser.close();}
