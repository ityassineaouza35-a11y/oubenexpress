import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import {copy} from '../src/i18n/content.ts';
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const baseline=JSON.parse(await fs.readFile('qa/expertise/scope-baseline.json','utf8'));
const rest=structuredClone(copy);for(const locale of ['fr','en'])delete rest[locale].expertise;
assert.equal(hash(JSON.stringify(rest)),baseline.copy);
assert.equal(hash((await fs.readFile('src/app/[locale]/page.tsx','utf8')).replace(/ <section className="expertise dark expertise-editorial".*?<\/section>/s,'')),baseline.page);
assert.equal(hash((await fs.readFile('src/app/globals.css','utf8')).split('/* EXPERTISE EDITORIAL')[0]),baseline.css);
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const results=[];
try{
 for(const width of [1440,1101,1024,768,390,320]){
  const page=await browser.newPage({viewport:{width,height:1100},reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:3000/fr/',{waitUntil:'networkidle'});
  for(const locale of ['fr','en']){
   if(locale==='en'){await page.locator('.nav .languages').getByRole('link',{name:'EN',exact:true}).click();await page.waitForURL('**/en/');}
   const section=page.locator('#expertise');await section.scrollIntoViewIfNeeded();await section.locator('img').evaluate(i=>i.decode());await page.evaluate(()=>document.fonts.ready);
   const c=copy[locale].expertise;
   assert.equal(await section.locator('.eyebrow').textContent(),c.eyebrow);
   assert.deepEqual(await section.locator('h2 span').allTextContents(),[c.title,c.accent]);
   assert.equal(await section.locator('.expertise-description').textContent(),c.body);
   assert.equal((await section.locator('.expertise-cta').textContent()).trim(),c.link);
   assert.deepEqual(await section.locator('.expertise-activities li>span:last-child').allTextContents(),c.activities);
   assert.deepEqual(await section.locator('.expertise-number').allTextContents(),['01','02','03']);
   assert.equal(await section.locator('.expertise-shade,.expertise-foot').count(),0);
   assert.equal(await section.locator('.expertise-cta').getAttribute('href'),'#bulk-purchasing');assert.equal(await page.locator('#bulk-purchasing').count(),1);
   const report=await section.evaluate(s=>{
    const h=s.querySelector('h2'),p=s.querySelector('.expertise-description'),img=s.querySelector('img'),text=s.querySelector('.expertise-copy').getBoundingClientRect(),photo=s.querySelector('.expertise-photo').getBoundingClientRect(),grid=s.querySelector('.expertise-grid').getBoundingClientRect(),css=getComputedStyle(h);
    return {background:getComputedStyle(s).backgroundColor,contentWidth:s.querySelector('.expertise-inner').getBoundingClientRect().width,fontSize:parseFloat(css.fontSize),fontWeight:css.fontWeight,paragraphSize:getComputedStyle(p).fontSize,first:getComputedStyle(h.children[0]).color,second:getComputedStyle(h.children[1]).color,photoLoaded:img.naturalWidth>0,photoOpacity:getComputedStyle(img).opacity,photoFilter:getComputedStyle(img).filter,photoPosition:getComputedStyle(img).position,textRatio:text.width/grid.width,photoRatio:photo.width/grid.width,sideBySide:text.right<=photo.left+1,stacked:text.bottom<photo.top,headlineLines:Array.from(h.children).map(e=>e.getBoundingClientRect().height/parseFloat(css.lineHeight)),clipped:Array.from(s.querySelectorAll('h2,p,a,li')).some(e=>e.scrollWidth>e.clientWidth+1),overflow:document.documentElement.scrollWidth>innerWidth};
   });
   assert.equal(report.background,'rgb(11, 32, 52)');assert.ok(report.contentWidth<=1280);assert.equal(report.fontWeight,'500');assert.equal(report.paragraphSize,'16px');assert.equal(report.first,'rgb(255, 255, 255)');assert.equal(report.second,'rgb(172, 201, 221)');assert.equal(report.photoLoaded,true);assert.equal(report.photoOpacity,'1');assert.equal(report.photoFilter,'none');assert.equal(report.photoPosition,'static');assert.equal(report.clipped,false);assert.equal(report.overflow,false);
   if(width>800){assert.equal(report.sideBySide,true);assert.ok(Math.abs(report.textRatio-.45)<.001);assert.ok(Math.abs(report.photoRatio-.55)<.001);}else assert.equal(report.stacked,true);
   if(width>=1101)assert.ok(report.fontSize>=48&&report.fontSize<=56);
   await section.screenshot({path:`qa/expertise/${width}-${locale}.png`,animations:'disabled'});results.push({width,locale,...report});
  }
  assert.deepEqual(errors,[]);await page.close();
 }
 await fs.writeFile('qa/expertise/results.json',JSON.stringify({scope:'Only expertise markup, copy, scoped styles and its local photograph changed.',layouts:results},null,2));
 console.log(JSON.stringify(results.map(({width,locale,fontSize,headlineLines,overflow,clipped})=>({width,locale,fontSize,headlineLines,overflow,clipped})),null,2));
}finally{await browser.close();}
