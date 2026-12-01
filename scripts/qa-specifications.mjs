import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import {copy} from '../src/i18n/content.ts';
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const baseline=JSON.parse(await fs.readFile('qa/specifications/scope-baseline.json','utf8'));
const rest=structuredClone(copy);for(const locale of ['fr','en']){assert.deepEqual(copy[locale].quality.items,baseline.checklist[locale]);delete rest[locale].quality;}
assert.equal(hash(JSON.stringify(rest)),baseline.copy);
assert.equal(hash((await fs.readFile('src/app/[locale]/page.tsx','utf8')).replace(/ <section className="quality section shell quality-editorial".*?<\/section>/s,'')),baseline.page);
assert.equal(hash((await fs.readFile('src/app/globals.css','utf8')).split('/* WHOLESALE SPECIFICATIONS')[0]),baseline.css);
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const results=[];
try{
 for(const width of [1440,1024,768,390,320]){
  const page=await browser.newPage({viewport:{width,height:1200},reducedMotion:'reduce'});const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:3000/fr/',{waitUntil:'networkidle'});
  for(const locale of ['fr','en']){
   if(locale==='en'){await page.locator('.nav .languages').getByRole('link',{name:'EN',exact:true}).click();await page.waitForURL('**/en/');}
   const section=page.locator('.quality-editorial'),c=copy[locale].quality;await section.scrollIntoViewIfNeeded();await section.locator('img').evaluate(i=>i.decode());await page.evaluate(()=>document.fonts.ready);
   assert.equal(await section.locator('.eyebrow').textContent(),c.eyebrow);assert.deepEqual(await section.locator('h2 span').allTextContents(),[c.title,c.accent]);assert.equal(await section.locator(':scope>div:first-child>p:not(.eyebrow)').textContent(),c.body);
   assert.deepEqual(await section.locator('.quality-list li').allTextContents(),baseline.checklist[locale]);assert.equal(await section.locator('.quality-list li').count(),6);
   assert.deepEqual(await section.locator('dt').allTextContents(),c.rows.map(r=>r[0]));assert.deepEqual(await section.locator('dd').allTextContents(),c.rows.map(r=>r[1]));assert.equal(await section.locator('.spec-cross').count(),0);
   assert.equal(await section.locator('.spec-panel .fine').textContent(),c.note);assert.equal(await section.locator('img').getAttribute('alt'),c.photoAlt);
   const report=await section.evaluate(s=>{
    const text=s.children[0].getBoundingClientRect(),panel=s.querySelector('.spec-panel').getBoundingClientRect(),image=s.querySelector('img'),css=getComputedStyle(s);
    return {containerWidth:s.getBoundingClientRect().width,gap:css.gap,paddingTop:css.paddingTop,paddingBottom:css.paddingBottom,sideBySide:text.right<panel.left,stacked:text.bottom<panel.top,grid:getComputedStyle(s.querySelector('.spec-panel')).backgroundImage,imageLoaded:image.naturalWidth>=1600,imageHeight:image.getBoundingClientRect().height,imageFit:getComputedStyle(image).objectFit,blend:getComputedStyle(image).mixBlendMode,rows:s.querySelectorAll('.spec-row').length,separators:Array.from(s.querySelectorAll('.spec-row')).every(e=>getComputedStyle(e).borderTopWidth==='1px'),clipped:Array.from(s.querySelectorAll('h2,h3,p,dt,dd,li')).some(e=>e.scrollWidth>e.clientWidth+1),overflow:document.documentElement.scrollWidth>innerWidth};
   });
   assert.ok(report.containerWidth<=1280);assert.equal(width>560?report.sideBySide:report.stacked,true);assert.equal(report.grid.split('linear-gradient').length,3);assert.equal(report.imageLoaded,true);assert.equal(report.imageFit,'cover');assert.equal(report.blend,'normal');assert.equal(report.rows,6);assert.equal(report.separators,true);assert.equal(report.clipped,false);assert.equal(report.overflow,false);
   assert.equal(report.imageHeight,width<=560?230:width<=800?200:225);
   await section.screenshot({path:`qa/specifications/${width}-${locale}.png`,animations:'disabled'});results.push({width,locale,...report});
  }
  assert.deepEqual(errors,[]);await page.close();
 }
 await fs.writeFile('qa/specifications/results.json',JSON.stringify({scope:'Only specifications markup, copy, scoped typography/panel styles and its photograph changed. Existing grid geometry, spacing, responsive rules and six checklist items preserved.',layouts:results},null,2));
 console.log(JSON.stringify(results.map(({width,locale,rows,imageLoaded,clipped,overflow})=>({width,locale,rows,imageLoaded,clipped,overflow})),null,2));
}finally{await browser.close();}
