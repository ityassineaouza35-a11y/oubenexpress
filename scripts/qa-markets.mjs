import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import {copy} from '../src/i18n/content.ts';
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const baseline=JSON.parse(await fs.readFile('qa/markets/scope-baseline.json','utf8'));
const rest=structuredClone(copy);for(const l of ['fr','en'])delete rest[l].markets;
assert.equal(hash(JSON.stringify(rest)),baseline.copy);
const pageSource=(await fs.readFile('src/app/[locale]/page.tsx','utf8')).replace('Check,ChevronUp,Ship}','Check,ChevronUp}').replace(/ <section className="markets section dark markets-premium".*?<\/section>/s,'');
assert.equal(hash(pageSource),baseline.page);
const css=(await fs.readFile('src/app/globals.css','utf8')).split('/* INTERNATIONAL MARKETS')[0];
assert.equal(hash(css),baseline.css);
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});const results=[];
try{
 for(const width of [1440,1024,768,390,320]){
  const page=await browser.newPage({viewport:{width,height:1200},reducedMotion:'reduce'});const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:3000/fr/',{waitUntil:'networkidle'});
  for(const locale of ['fr','en']){
   if(locale==='en'){await page.locator('.nav .languages').getByRole('link',{name:'EN',exact:true}).click();await page.waitForURL('**/en/');}
   await page.evaluate(()=>document.fonts.ready);const section=page.locator('#markets'),c=copy[locale].markets;await section.scrollIntoViewIfNeeded();
   assert.deepEqual(await section.locator('h2 span').allTextContents(),[c.title,c.accent]);assert.equal(await section.locator('.eyebrow').textContent(),c.eyebrow);assert.equal(await section.locator('.markets-intro>p').textContent(),c.body);assert.deepEqual(await section.locator('.markets-activities li span').allTextContents(),c.activities);
   assert.equal(await section.locator('.market-connection').count(),3);assert.equal(await section.locator('[data-origin="quebec"]').getAttribute('data-latitude'),'46.8139');
   const report=await section.evaluate(s=>{const rect=e=>{const b=e.getBoundingClientRect();return {x:b.x,y:b.y,right:b.right,bottom:b.bottom,width:b.width,height:b.height};};return {overflow:document.documentElement.scrollWidth>innerWidth,background:getComputedStyle(s).backgroundColor,columns:getComputedStyle(s.querySelector('.markets-activities')).gridTemplateColumns.split(' ').length,map:rect(s.querySelector('.world-map')),labels:[...s.querySelectorAll('.market-label')].map(rect),reduced:[...s.querySelectorAll('.market-particle,.market-origin-pulse')].every(e=>getComputedStyle(e).animationName==='none'),clipped:[...s.querySelectorAll('h2,p,.markets-activities li')].some(e=>e.scrollWidth>e.clientWidth+1)};});
   assert.equal(report.overflow,false);assert.equal(report.clipped,false);assert.equal(report.background,'rgb(4, 22, 41)');assert.equal(report.columns,width<=700?2:4);assert.equal(report.reduced,true);
   for(let i=0;i<report.labels.length;i++){const a=report.labels[i];assert.ok(a.x>=report.map.x&&a.right<=report.map.right+1);for(const b of report.labels.slice(i+1))assert.ok(a.right<=b.x||b.right<=a.x||a.bottom<=b.y||b.bottom<=a.y,'Labels overlap');}
   const origins=await section.locator('.market-connection').evaluateAll(paths=>paths.map(p=>p.getPointAtLength(0)).map(p=>[p.x,p.y]));assert.ok(origins.every(p=>Math.abs(p[0]-239.672)<.01&&Math.abs(p[1]-109.54)<.02));
   await section.screenshot({path:`qa/markets/${width}-${locale}.png`,animations:'disabled'});results.push({width,locale,...report});
  }
  assert.deepEqual(errors,[]);await page.close();
 }
 const page=await browser.newPage({viewport:{width:1440,height:1200},reducedMotion:'no-preference'});await page.goto('http://127.0.0.1:3000/en/',{waitUntil:'networkidle'});const section=page.locator('#markets');await section.scrollIntoViewIfNeeded();await page.waitForTimeout(900);
 const particle=section.locator('.market-particle').first(),before=await particle.evaluate(e=>getComputedStyle(e).strokeDashoffset);await section.hover();await page.waitForTimeout(350);const after=await particle.evaluate(e=>getComputedStyle(e).strokeDashoffset);assert.notEqual(before,after);assert.equal(await particle.evaluate(e=>getComputedStyle(e).animationPlayState),'running');assert.equal(await section.locator('.markets-map').evaluate(e=>getComputedStyle(e).opacity),'1');
 await fs.writeFile('qa/markets/results.json',JSON.stringify({scope:'Markets section markup, translations, map component and scoped CSS only; all other homepage sections unchanged.',layouts:results,animation:{before,after,hover:'continues'}},null,2));console.log('Markets QA passed: both languages, five viewport widths, scoped changes, geographic origin, labels, reduced motion and continuous animation.');
}finally{await browser.close();}
