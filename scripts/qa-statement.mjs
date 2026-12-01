import {chromium,expect} from '@playwright/test';
import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {copy} from '../src/i18n/content.ts';
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const baseline=JSON.parse(await fs.readFile('qa/statement/scope-baseline.json','utf8'));
const rest=structuredClone(copy);for(const locale of ['fr','en'])delete rest[locale].statement;
assert.equal(hash(JSON.stringify(rest)),baseline.copy);
assert.equal(hash(await fs.readFile('src/app/[locale]/page.tsx','utf8')),baseline.page);
assert.equal(hash((await fs.readFile('src/app/globals.css','utf8')).replace(/\/\* VISION EDITORIAL[^]*?(?=\/\* EXPERTISE EDITORIAL)/,'')),baseline.css);
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const results=[];
try {
 for(const width of [1440,1024,768,390,320]) {
  const page=await browser.newPage({viewport:{width,height:1100},reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:3000/fr/',{waitUntil:'networkidle'});
  for(const locale of ['fr','en']) {
   if(locale==='en'){await page.locator('.nav .languages').getByRole('link',{name:'EN',exact:true}).click();await page.waitForURL('**/en/');}
   const section=page.locator('.statement-editorial');await section.scrollIntoViewIfNeeded();await page.evaluate(()=>document.fonts.ready);
   for(const [selector,key] of [['.eyebrow','eyebrow'],['.statement-primary','title'],['.statement-secondary','accent'],['.statement-description','body']]) assert.equal(await section.locator(selector).textContent(),copy[locale].statement[key]);
   assert.equal(await section.locator('svg,button,a,img,.line-emblem').count(),0);
   const report=await section.evaluate(s=>{
    const content=s.querySelector('.statement-content'),h=s.querySelector('h2'),p=s.querySelector('.statement-description');
    const css=getComputedStyle(s),heading=getComputedStyle(h),paragraph=getComputedStyle(p),line=getComputedStyle(h,'::after');
    const r=s.getBoundingClientRect(),c=content.getBoundingClientRect();
    return {background:css.backgroundColor,paddingTop:css.paddingTop,paddingBottom:css.paddingBottom,align:css.textAlign,contentWidth:c.width,centerOffset:Math.abs((c.left+c.right)/2-(r.left+r.right)/2),headingSize:parseFloat(heading.fontSize),weight:heading.fontWeight,letterSpacing:parseFloat(heading.letterSpacing),lineHeight:parseFloat(heading.lineHeight),first:getComputedStyle(h.querySelector('.statement-primary')).color,second:getComputedStyle(h.querySelector('.statement-secondary')).color,paragraphSize:paragraph.fontSize,paragraphLine:paragraph.lineHeight,paragraphWidth:p.getBoundingClientRect().width,lineHeightPx:line.height,lineWidth:line.width,overflow:document.documentElement.scrollWidth>innerWidth,clipped:[h,p].some(e=>e.scrollWidth>e.clientWidth+1)};
   });
   assert.equal(report.background,'rgb(243, 246, 248)');assert.equal(report.paddingTop,'90px');assert.equal(report.paddingBottom,'90px');assert.equal(report.align,'center');assert.ok(report.contentWidth<=1200);assert.ok(report.centerOffset<1);
   if(width===1440)assert.ok(report.headingSize>=56&&report.headingSize<=64);assert.equal(report.weight,'500');assert.ok(Math.abs(report.letterSpacing/report.headingSize+.045)<.001);assert.ok(Math.abs(report.lineHeight/report.headingSize-1.15)<.001);
   assert.equal(report.first,'rgb(16, 36, 56)');assert.equal(report.second,'rgb(83, 126, 156)');assert.equal(report.paragraphSize,'17px');assert.equal(report.paragraphLine,'30.6px');assert.ok(report.paragraphWidth<=760);assert.equal(report.lineHeightPx,'1px');assert.equal(report.lineWidth,'56px');assert.equal(report.overflow,false);assert.equal(report.clipped,false);
   await section.screenshot({path:`qa/statement/${width}-${locale}.png`,animations:'disabled'});results.push({width,locale,...report});
  }
  assert.deepEqual(errors,[]);await page.close();
 }
 const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'no-preference'});
 await page.goto('http://127.0.0.1:3000/fr/',{waitUntil:'networkidle'});
 const content=page.locator('.statement-content');await expect(content).toHaveClass(/reveal-pending/);await expect(content.locator('.eyebrow')).toHaveCSS('opacity','0');
 await content.scrollIntoViewIfNeeded();await expect(content).toHaveClass(/visible/);await expect(content.locator('.statement-description')).toHaveCSS('opacity','1');assert.deepEqual(await content.evaluate(e=>['.eyebrow','.statement-primary','.statement-secondary','.statement-description'].map(selector=>parseFloat(getComputedStyle(e.querySelector(selector)).transitionDelay))),[0,.1,.2,.4]);await page.close();
 await fs.writeFile('qa/statement/results.json',JSON.stringify({scope:'Only statement copy and scoped styles changed; all page markup and other sections preserved.',entrance:'Staggered fade-up and reduced-motion visibility verified',layouts:results},null,2));
 console.log(JSON.stringify(results.map(({width,locale,headingSize,overflow,clipped})=>({width,locale,headingSize,overflow,clipped})),null,2));
}finally {await browser.close();}
