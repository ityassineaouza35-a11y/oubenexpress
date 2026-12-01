import {chromium,expect} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import {copy} from '../src/i18n/content.ts';
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const baseline=JSON.parse(await fs.readFile('qa/process/scope-baseline.json','utf8'));
const rest=structuredClone(copy);for(const locale of ['fr','en'])delete rest[locale].process;
assert.equal(hash(JSON.stringify(rest)),baseline.copy);
assert.equal(hash((await fs.readFile('src/app/[locale]/page.tsx','utf8')).replace(/ <section className="process section ice process-editorial".*?<\/section>/s,'')),baseline.page);
assert.equal(hash((await fs.readFile('src/app/globals.css','utf8')).split('/* COMMERCIAL PROCESS')[0]),baseline.css);
const polish=JSON.parse(await fs.readFile('qa/process/polish-baseline.json','utf8'));
assert.equal(hash(await fs.readFile('src/app/[locale]/page.tsx')),polish.page,'All markup preserved');
assert.equal(hash(await fs.readFile('src/i18n/content.ts')),polish.copy,'All bilingual content preserved');
const oldStyles=(await fs.readFile('src/app/globals.css','utf8')).replaceAll('#8aa5b9','#b7cbd8').replaceAll('#40596d','#526b7e').replace('border:1px solid #102438;border-radius:50%;background:#102438;color:#fff','border:1px solid #a9c0d0;border-radius:50%;background:#f8fbfd;color:#102438').replace('.process-step-icon{display:block;color:#3e7296;stroke-width:1.6;','.process-step-icon{display:block;color:#64859c;');
assert.equal(hash(oldStyles),polish.css,'Only process colors and icon stroke may change');
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const results=[];
try{
 for(const width of [1440,1024,768,390,320]){
  const page=await browser.newPage({viewport:{width,height:1200},reducedMotion:'reduce'});const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:3000/fr/',{waitUntil:'networkidle'});
  for(const locale of ['fr','en']){
   if(locale==='en'){await page.locator('.nav .languages').getByRole('link',{name:'EN',exact:true}).click();await page.waitForURL('**/en/');}
   const section=page.locator('.process-editorial');await section.scrollIntoViewIfNeeded();await page.evaluate(()=>document.fonts.ready);
   const c=copy[locale].process;
   assert.equal(await section.locator('.eyebrow').textContent(),c.eyebrow);assert.equal(await section.locator('h2').textContent(),c.title);assert.equal(await section.locator('.section-heading>p').textContent(),c.body);
   assert.deepEqual(await section.locator('h3').allTextContents(),c.steps.map(s=>s[0]));assert.deepEqual(await section.locator('li>p').allTextContents(),c.steps.map(s=>s[1]));assert.deepEqual(await section.locator('.step-number').allTextContents(),['01','02','03','04','05']);assert.equal(await section.locator('svg[aria-hidden="true"]').count(),5);
   for(const marker of await section.locator('.step-number').all()){await expect(marker).toHaveCSS('background-color','rgb(16, 36, 56)');await expect(marker).toHaveCSS('color','rgb(255, 255, 255)');}
   for(const icon of await section.locator('.process-step-icon').all()){await expect(icon).toHaveCSS('color','rgb(62, 114, 150)');await expect(icon).toHaveCSS('stroke-width','1.6px');}
   for(const heading of await section.locator('h3').all())await expect(heading).toHaveCSS('font-weight','600');
   for(const description of await section.locator('li>p').all())await expect(description).toHaveCSS('color','rgb(64, 89, 109)');
   const report=await section.evaluate(s=>{const marks=Array.from(s.querySelectorAll('.step-number')).map(e=>{const r=e.getBoundingClientRect(),css=getComputedStyle(e);return {left:r.left,top:r.top,width:r.width,height:r.height,radius:css.borderRadius};});const items=Array.from(s.querySelectorAll('li'));return {background:getComputedStyle(s).backgroundColor,shell:s.querySelector('.shell').getBoundingClientRect().width,marks,overflow:document.documentElement.scrollWidth>innerWidth,clipped:Array.from(s.querySelectorAll('h2,h3,p')).some(e=>e.scrollWidth>e.clientWidth+1),line:getComputedStyle(s.querySelector('ol'),'::before').display,stepFont:getComputedStyle(s.querySelector('h3')).fontSize,bodyFont:getComputedStyle(s.querySelector('li>p')).fontSize,animation:getComputedStyle(items[0]).transitionDuration};});
   assert.equal(report.background,'rgb(238, 244, 247)');assert.ok(report.shell<=1280);assert.equal(report.overflow,false);assert.equal(report.clipped,false);assert.ok(report.marks.every(m=>m.width===48&&m.height===48&&m.radius==='50%'));assert.equal(report.bodyFont,'14px');assert.equal(report.animation,'0s');
   if(width>900){assert.ok(report.marks.every(m=>Math.abs(m.top-report.marks[0].top)<1));const gaps=report.marks.slice(1).map((m,i)=>m.left-report.marks[i].left);assert.ok(Math.max(...gaps)-Math.min(...gaps)<1);}else{assert.equal(report.line,'none');assert.ok(report.marks.every(m=>Math.abs(m.left-report.marks[0].left)<1));assert.ok(report.marks.slice(1).every((m,i)=>m.top>report.marks[i].top));}
   await section.screenshot({path:`qa/process/${width}-${locale}.png`,animations:'disabled'});results.push({width,locale,...report});
  }
  assert.deepEqual(errors,[]);await page.close();
 }
 const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'no-preference'});await page.goto('http://127.0.0.1:3000/fr/',{waitUntil:'networkidle'});
 const items=page.locator('.process-editorial li');await expect(items.first()).toHaveClass(/reveal-pending/);await page.locator('.process-editorial ol').scrollIntoViewIfNeeded();await expect(items.last()).toHaveClass(/visible/);await expect(items.last()).toHaveCSS('opacity','1');
 assert.deepEqual(await items.evaluateAll(es=>es.map(e=>parseFloat(getComputedStyle(e).transitionDelay))),[0,.1,.2,.3,.4]);await page.close();
 await fs.writeFile('qa/process/results.json',JSON.stringify({scope:'Only commercial process markup, copy and scoped styles changed.',animation:'Staggered reveal and reduced-motion support verified',layouts:results},null,2));
 console.log(JSON.stringify(results.map(({width,locale,overflow,clipped})=>({width,locale,overflow,clipped})),null,2));
}finally{await browser.close();}
