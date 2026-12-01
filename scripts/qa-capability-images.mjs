import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import {copy} from '../src/i18n/content.ts';
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const baseline=JSON.parse(await fs.readFile('qa/capabilities/scope-baseline.json','utf8'));
const names=['purchasing','sales','preowned','export','relationships','distribution'].map(n=>`activity-${n}.jpg`);
const mapping='['+names.map(n=>`'${n}'`).join(',')+']';
assert.equal(hash((await fs.readFile('src/app/[locale]/page.tsx','utf8')).replace(mapping,'IMAGE_ARRAY')),baseline.page,'Only the six photo paths may change in page markup');
assert.equal(hash((await fs.readFile('src/app/globals.css','utf8')).replace('.tile-2>img{object-fit:cover}','.tile-2>img{object-fit:contain;background:#c6d1da;padding:18px}')),baseline.css,'Only replace the old cutout image fit; preserve layout, typography, overlays and hover styles');
assert.equal(hash(await fs.readFile('src/i18n/content.ts')),baseline.copy,'Keep all bilingual content unchanged');
assert.equal(new Set(await Promise.all(names.map(async n=>hash(await fs.readFile(`public/images/${n}`))))).size,6,'Six distinct photographs');
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const results=[];
try{
 for(const width of [1440,768,390,320]){
  const page=await browser.newPage({viewport:{width,height:1200},reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:3000/fr/',{waitUntil:'networkidle'});
  for(const locale of ['fr','en']){
   if(locale==='en'){await page.locator('.nav .languages').getByRole('link',{name:'EN',exact:true}).click();await page.waitForURL('**/en/');}
   const section=page.locator('.capabilities');await section.scrollIntoViewIfNeeded();
   await section.locator('.capability img').evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode())));
   assert.deepEqual(await section.locator('.capability h3').allTextContents(),copy[locale].capabilities.items.map(i=>i[0]));
   assert.deepEqual(await section.locator('.capability p').allTextContents(),copy[locale].capabilities.items.map(i=>i[1]));
   assert.deepEqual(await section.locator('.capability img').evaluateAll(imgs=>imgs.map(i=>i.getAttribute('src'))),names.map(n=>`/images/${n}`));
   const report=await section.evaluate(s=>({overflow:document.documentElement.scrollWidth>innerWidth,cards:Array.from(s.querySelectorAll('.capability')).map(c=>{const i=c.querySelector('img'),shade=c.querySelector('.tile-shade'),r=c.getBoundingClientRect();return {width:r.width,height:r.height,loaded:i.naturalWidth>=1200,fit:getComputedStyle(i).objectFit,overlay:getComputedStyle(shade).backgroundImage,heading:getComputedStyle(c.querySelector('h3')).fontSize,body:getComputedStyle(c.querySelector('p')).fontSize};})}));
   assert.equal(report.overflow,false);assert.equal(report.cards.length,6);assert.ok(report.cards.every(c=>c.loaded&&c.fit==='cover'&&c.overlay!=='none'));
   await section.screenshot({path:`qa/capabilities/${width}-${locale}.png`,animations:'disabled'});
   results.push({width,locale,...report});
  }
  assert.deepEqual(errors,[]);await page.close();
 }
 await fs.writeFile('qa/capabilities/results.json',JSON.stringify({scope:'Only six image paths and the third image fit changed; layout, dimensions, typography, overlays, hover effects, all text and remaining markup are preserved.',layouts:results},null,2));
 console.log(JSON.stringify(results.map(({width,locale,overflow})=>({width,locale,overflow,photos:6})),null,2));
}finally{await browser.close();}
