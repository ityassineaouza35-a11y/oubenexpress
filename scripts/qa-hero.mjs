import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import {copy} from '../src/i18n/content.ts';
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const baseline=JSON.parse(await fs.readFile('qa/hero/scope-baseline.json','utf8'));
assert.equal(hash(await fs.readFile('src/i18n/content.ts')),baseline.content,'All bilingual copy must remain unchanged');
assert.equal(hash(await fs.readFile('src/components/navigation.tsx')),baseline.navigation,'Do not modify the header');
assert.equal(hash((await fs.readFile('src/app/[locale]/page.tsx','utf8')).replace(/ <section className="hero" id="top">.*?<\/section>/s,'')),baseline.otherPageContent,'Other homepage sections must remain unchanged');
assert.equal(hash((await fs.readFile('src/app/globals.css','utf8')).split('/* HERO VISUAL REFINEMENT')[0]),baseline.stylesheetPrefix,'Existing styles must remain unchanged');
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const results=[];
try{
 for(const [name,width,height] of [['desktop',1440,1000],['compact-desktop',1101,900],['tablet',1024,1000],['small-tablet',768,1024],['landscape',844,390],['mobile',390,844],['small-mobile',320,780]]){
  const page=await browser.newPage({viewport:{width,height}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:3000/fr/',{waitUntil:'networkidle'});
  for(const locale of ['fr','en']){
   if(locale==='en'){await page.locator('.nav .languages').getByRole('link',{name:'EN',exact:true}).click();await page.waitForURL('**/en/');}
   await page.evaluate(()=>document.fonts.ready);await page.locator('.hero>img').evaluate(i=>i.decode());
   assert.equal((await page.locator('.hero h1').textContent()).replace(/\s+/g,' ').trim(),copy[locale].hero.title+' '+copy[locale].hero.accent);
   assert.equal(await page.locator('.hero-content>p:not(.eyebrow)').innerText(),copy[locale].hero.body);
   const report=await page.locator('.hero').evaluate(hero=>{
    const rect=hero.getBoundingClientRect();const h=hero.querySelector('h1');const text=hero.querySelector('.hero-content>p:not(.eyebrow)');const row=hero.querySelector('.button-row');const bottom=hero.querySelector('.hero-bottom');const font=getComputedStyle(h);
    const boxes=Array.from(hero.querySelectorAll('.eyebrow,h1,.hero-content>p:not(.eyebrow),.button,.hero-bottom span')).map(e=>{const r=e.getBoundingClientRect();return {tag:e.tagName,left:r.left,right:r.right,top:r.top,bottom:r.bottom,visible:getComputedStyle(e).display!=='none'};});
    return {height:rect.height,fontSize:parseFloat(font.fontSize),weight:font.fontWeight,lineHeight:parseFloat(font.lineHeight),letterSpacing:parseFloat(font.letterSpacing),family:font.fontFamily,bodySize:getComputedStyle(text).fontSize,bodyWeight:getComputedStyle(text).fontWeight,fontLoaded:Array.from(document.fonts).some(f=>f.family==='OubenHero'&&f.status==='loaded'),white:font.color,blue:getComputedStyle(h.querySelector('span')).color,photo:hero.querySelector('img').naturalWidth,photoRight:hero.querySelector('img').getBoundingClientRect().right===rect.right,clipped:boxes.filter(b=>!b.visible||b.left<rect.left-.5||b.right>rect.right+.5||b.top<rect.top-.5||b.bottom>rect.bottom+.5),buttonsBeforeBottom:row.getBoundingClientRect().bottom<=bottom.getBoundingClientRect().top-12,overflow:document.documentElement.scrollWidth>innerWidth,contentCenterOffset:Math.abs((hero.querySelector('.eyebrow').getBoundingClientRect().top+row.getBoundingClientRect().bottom)/2-(rect.top+rect.height/2))};
   });
   assert.equal(report.fontLoaded,true);assert.equal(report.weight,'600');assert.equal(report.bodyWeight,'400');assert.equal(report.bodySize,'17px');assert.equal(report.white,'rgb(255, 255, 255)');assert.equal(report.blue,'rgb(181, 206, 226)');
   assert.ok(Math.abs(report.letterSpacing/report.fontSize+.035)<.001);assert.ok(Math.abs(report.lineHeight/report.fontSize-1.1)<.001);
   assert.deepEqual(report.clipped,[],'All hero content must be visible');assert.equal(report.buttonsBeforeBottom,true);assert.equal(report.overflow,false);assert.equal(report.photoRight,true);assert.ok(report.photo>=2000);
   if(width>=1101){assert.ok(report.fontSize>=60&&report.fontSize<=68);assert.equal(report.height,680);assert.ok(report.contentCenterOffset<=60);}
   for(const href of ['#expertise','#contact']){assert.ok(await page.locator(`.hero a[href="${href}"]`).isVisible());assert.equal(await page.locator(href).count(),1);}
   await page.screenshot({path:`qa/hero/${name}-${locale}.png`,clip:{x:0,y:0,width,height:Math.ceil((await page.locator('.hero').boundingBox()).y+report.height)},animations:'disabled'});
   results.push({name,locale,width,...report});
  }
  assert.deepEqual(errors,[]);await page.close();
 }
 await fs.writeFile('qa/hero/results.json',JSON.stringify({scope:'Copy, header, other homepage sections and original stylesheet preserved',layouts:results},null,2));console.log(JSON.stringify(results.map(({name,locale,height,fontSize,clipped,overflow})=>({name,locale,height,fontSize,clipped,overflow})),null,2));
}finally{await browser.close();}
