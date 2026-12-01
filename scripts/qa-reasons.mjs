import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import {copy} from '../src/i18n/content.ts';
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const baseline=JSON.parse(await fs.readFile('qa/reasons/scope-baseline.json','utf8'));
const rest=structuredClone(copy);for(const locale of ['fr','en'])delete rest[locale].reasons;
assert.equal(hash(JSON.stringify(rest)),baseline.copy);
assert.equal(hash((await fs.readFile('src/app/[locale]/page.tsx','utf8')).replace(/ <section className="reasons section shell reasons-editorial".*?<\/section>/s,'')),baseline.page);
assert.equal(hash((await fs.readFile('src/app/globals.css','utf8')).split('/* WHY OUBEN EXPRESS')[0]),baseline.css);
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});const results=[];
try{
 for(const width of [1440,1024,768,390,320]){
  const page=await browser.newPage({viewport:{width,height:1400},reducedMotion:'reduce'});const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:3000/fr/',{waitUntil:'networkidle'});
  for(const locale of ['fr','en']){
   if(locale==='en'){await page.locator('.nav .languages').getByRole('link',{name:'EN',exact:true}).click();await page.waitForURL('**/en/');}
   const section=page.locator('.reasons-editorial'),c=copy[locale].reasons;await section.scrollIntoViewIfNeeded();await page.evaluate(()=>document.fonts.ready);
   assert.equal(await section.locator('h2').textContent(),c.title);assert.equal(await section.locator('.eyebrow').textContent(),c.eyebrow);assert.equal(await section.locator('.reason-description').textContent(),c.body);assert.deepEqual(await section.locator('h3').allTextContents(),c.items.map(i=>i[0]));assert.deepEqual(await section.locator('article p').allTextContents(),c.items.map(i=>i[1]));assert.equal(await section.locator('article svg[aria-hidden="true"]').count(),6);
   const report=await section.evaluate(s=>{const rect=e=>{const b=e.getBoundingClientRect();return {x:b.x,y:b.y,width:b.width,height:b.height};};return {overflow:document.documentElement.scrollWidth>innerWidth,clipped:[...s.querySelectorAll('h2,h3,p')].some(e=>e.scrollWidth>e.clientWidth+1),padding:getComputedStyle(s).paddingTop,background:getComputedStyle(s).backgroundColor,columns:getComputedStyle(s).gridTemplateColumns.split(' ').map(parseFloat),gridColumns:getComputedStyle(s.querySelector('.reasons-grid')).gridTemplateColumns.split(' ').length,heading:rect(s.querySelector('.reason-heading')),grid:rect(s.querySelector('.reasons-grid')),articles:[...s.querySelectorAll('article')].map(rect),weights:[...s.querySelectorAll('h3')].map(e=>getComputedStyle(e).fontWeight),icons:[...s.querySelectorAll('article svg')].map(e=>getComputedStyle(e).color),reduced:[...s.querySelectorAll('[data-reveal]')].every(e=>getComputedStyle(e).opacity==='1'&&getComputedStyle(e).transitionDuration==='0s')};});
   assert.equal(report.overflow,false);assert.equal(report.clipped,false);assert.equal(report.background,'rgb(255, 255, 255)');assert.equal(report.gridColumns,width<=560?1:2);assert.equal(report.columns.length,width>900?2:1);assert.equal(report.padding,width<=560?'66px':width<=1150?'85px':'112px');assert.ok(report.weights.every(w=>w==='600'));assert.ok(report.icons.every(c=>c==='rgb(83, 126, 156)'));assert.equal(report.reduced,true);
   if(width>900){assert.ok(Math.abs(report.columns[0]/report.columns[1]-2/3)<.001);assert.ok(Math.abs(report.heading.y+report.heading.height/2-report.grid.y-report.grid.height/2)<1);}
   if(width>560)for(let i=0;i<6;i+=2)assert.ok(Math.abs(report.articles[i].y-report.articles[i+1].y)<1);
   await section.screenshot({path:`qa/reasons/${width}-${locale}.png`,animations:'disabled'});results.push({width,locale,...report});
  }
  assert.deepEqual(errors,[]);await page.close();
 }
 const page=await browser.newPage({viewport:{width:1440,height:1200},reducedMotion:'no-preference'});await page.goto('http://127.0.0.1:3000/en/',{waitUntil:'networkidle'});const section=page.locator('.reasons-editorial');assert.equal(await section.locator('article').first().evaluate(e=>e.classList.contains('reveal-pending')),true);assert.deepEqual(await section.locator('article').evaluateAll(es=>es.map(e=>getComputedStyle(e).transitionDelay)),['0s','0.075s','0.15s','0.225s','0.3s','0.375s']);await section.scrollIntoViewIfNeeded();await page.waitForTimeout(1300);assert.ok((await section.locator('article').evaluateAll(es=>es.map(e=>getComputedStyle(e).opacity))).every(o=>o==='1'));await section.locator('article').first().hover();await page.waitForTimeout(300);assert.equal(await section.locator('article svg').first().evaluate(e=>getComputedStyle(e).color),'rgb(49, 93, 123)');
 await fs.writeFile('qa/reasons/results.json',JSON.stringify({scope:'Only reasons markup, translations and scoped styles changed.',layouts:results,animation:'Staggered entrance, restrained hover and reduced-motion verified.'},null,2));console.log('Why Ouben Express QA passed: both languages, five widths, scope, grid, typography, alignment, reveal, hover and reduced motion.');
}finally{await browser.close();}
