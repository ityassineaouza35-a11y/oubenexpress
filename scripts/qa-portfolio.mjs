import {chromium,expect} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import sharp from 'sharp';
import {copy} from '../src/i18n/content.ts';
import {encodingIssue} from './check-encoding.mjs';
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const baseline=JSON.parse(await fs.readFile('qa/portfolio/scope-baseline.json','utf8'));
const rest=structuredClone(copy);for(const locale of ['fr','en'])delete rest[locale].portfolio;
assert.equal(hash(JSON.stringify(rest)),baseline.copy);
const otherPage=(await fs.readFile('src/app/[locale]/page.tsx','utf8')).replace(/const productImages=\[[^]*?\];/,'const productImages=PRODUCT_IMAGES;').replace(/ <section className="portfolio section".*?<\/section>/s,'');
assert.equal(hash(otherPage),baseline.page);
assert.equal(hash((await fs.readFile('src/app/globals.css','utf8')).split('/* PRODUCT PORTFOLIO')[0]),baseline.css);
const names=['HP EliteBook','HP ZBook','Dell Latitude','Lenovo ThinkPad'];
const files=['elitebook','zbook','latitude','thinkpad'];
const imageMetadata=[];
for(const name of files){const file=`public/images/products/${name}.png`,m=await sharp(file).metadata();assert.ok(m.hasAlpha&&m.width>=1200&&m.height>=1200);imageMetadata.push([m.width,m.height]);const {data,info}=await sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject:true});for(const [x,y] of [[0,0],[info.width-1,0],[0,info.height-1],[info.width-1,info.height-1]])assert.ok(data[(y*info.width+x)*4+3]<=2);}
assert.ok(imageMetadata.every(m=>m[0]===imageMetadata[0][0]&&m[1]===imageMetadata[0][1]));
const credits=await fs.readFile('public/images/products/credits.html','utf8');assert.equal(encodingIssue(credits),null);assert.ok(credits.includes('AI-assisted background extraction'));
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});const results=[];
try{
 for(const width of [1440,1024,768,390,320]){
  const page=await browser.newPage({viewport:{width,height:1200},reducedMotion:'reduce'});const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:3000/fr/',{waitUntil:'networkidle'});
  for(const locale of ['fr','en']){
   if(locale==='en'){await page.locator('.nav .languages').getByRole('link',{name:'EN',exact:true}).click();await page.waitForURL('**/en/');}
   const section=page.locator('#products'),c=copy[locale].portfolio;await section.scrollIntoViewIfNeeded();await section.locator('img').evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode())));
   assert.equal(await section.locator('.eyebrow').textContent(),c.eyebrow);assert.equal(await section.locator('h2').textContent(),c.title);assert.equal(await section.locator('.section-heading>p').textContent(),c.body);assert.deepEqual(await section.locator('.product h3').allTextContents(),names);assert.deepEqual(await section.locator('.product-link').allTextContents(),Array(4).fill(c.link));
   assert.equal(await section.locator('.product-link svg[aria-hidden="true"]').count(),4);
   for(let i=0;i<4;i++){const card=section.locator('.product').nth(i),url=new URL(await card.getAttribute('href'));assert.equal(url.protocol,'mailto:');assert.equal(url.pathname,'roubenzakri@gmail.com');assert.equal(url.searchParams.get('subject'),`${c.quoteSubject} — ${names[i]}`);assert.equal(await card.getAttribute('aria-label'),`${c.link} — ${names[i]}`);}
   assert.ok((await section.locator('.portfolio-note').textContent()).includes(c.note));
   const report=await section.evaluate(s=>({columns:getComputedStyle(s.querySelector('.products-grid')).gridTemplateColumns.split(' ').length,overflow:document.documentElement.scrollWidth>innerWidth,images:Array.from(s.querySelectorAll('.product-image')).map(e=>{const image=e.querySelector('img'),css=getComputedStyle(image);return {width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height,background:getComputedStyle(e).backgroundColor,fit:css.objectFit,position:css.objectPosition,loaded:image.naturalWidth>=1200};}),clipped:Array.from(s.querySelectorAll('h2,h3,p,.product-link')).some(e=>e.scrollWidth>e.clientWidth+1)}));
   assert.equal(report.columns,width>800?4:2);assert.equal(report.overflow,false);assert.equal(report.clipped,false);assert.ok(report.images.every(i=>i.background==='rgb(255, 255, 255)'&&i.fit==='contain'&&i.position==='50% 50%'&&i.loaded));
   assert.equal((await page.request.get('http://127.0.0.1:3000/images/products/credits.html')).status(),200);
   await section.screenshot({path:`qa/portfolio/${width}-${locale}.png`,animations:'disabled'});results.push({width,locale,...report});
  }
  assert.deepEqual(errors,[]);await page.close();
 }
 const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'no-preference'});await page.goto('http://127.0.0.1:3000/en/',{waitUntil:'networkidle'});const card=page.locator('#products .product').first();await card.scrollIntoViewIfNeeded();await expect(card).toHaveCSS('opacity','1');await card.hover();await page.waitForTimeout(400);assert.match(await card.locator('img').evaluate(e=>getComputedStyle(e).transform),/^matrix\(1\.04,/);assert.match(await card.locator('.product-link svg').evaluate(e=>getComputedStyle(e).transform),/3, 0\)$/);await page.close();
 await fs.writeFile('qa/portfolio/results.json',JSON.stringify({scope:'Only portfolio markup, copy, associated image paths, local assets and scoped image/CTA styles changed. Existing layout, dimensions, typography and spacing preserved.',imageMetadata,layouts:results},null,2));
 console.log(JSON.stringify(results.map(({width,locale,columns,overflow,clipped})=>({width,locale,columns,overflow,clipped})),null,2));
}finally{await browser.close();}
