import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import {copy} from '../src/i18n/content.ts';
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const baseline=JSON.parse(await fs.readFile('qa/about/scope-baseline.json','utf8'));
const otherCopy=structuredClone(copy);for(const locale of ['fr','en'])delete otherCopy[locale].intro;
assert.equal(copy.fr.intro.eyebrow,'À PROPOS DE NOUS');
assert.equal(copy.fr.intro.title,"Une entreprise canadienne tournée vers l'international.");
assert.equal(copy.fr.intro.body,'Ouben Express Inc. est une entreprise établie au Québec, spécialisée dans l’achat, la vente en gros et l’exportation d’ordinateurs.');
assert.equal(copy.fr.intro.body2,'Nous collaborons avec des fournisseurs et des revendeurs afin de répondre aux besoins des marchés africains, asiatiques et européens, en privilégiant des relations commerciales durables.');
assert.equal(hash(JSON.stringify(otherCopy)),baseline.otherCopy);
assert.equal(hash((await fs.readFile('src/app/[locale]/page.tsx','utf8')).replace(/ <section className="section intro shell" id="company">.*?<\/section>/s,'')),baseline.otherPage);
assert.equal(hash(await fs.readFile('src/components/navigation.tsx')),baseline.navigation);
assert.equal(hash((await fs.readFile('src/app/globals.css','utf8')).split('/* ABOUT US')[0]),baseline.stylesheetPrefix);
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const results=[];
try{
 for(const width of [1440,1024,768,390,320]){
  const page=await browser.newPage({viewport:{width,height:1100},reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:3000/fr/',{waitUntil:'networkidle'});
  for(const locale of ['fr','en']){
   if(locale==='en'){await page.locator('.nav .languages').getByRole('link',{name:'EN',exact:true}).click();await page.waitForURL('**/en/');}
   const section=page.locator('#company');
   await section.scrollIntoViewIfNeeded();await section.locator('img').evaluate(i=>i.decode());
   assert.equal(await section.locator('.eyebrow').innerText(),copy[locale].intro.eyebrow);
   assert.equal(await section.locator('h2').innerText(),copy[locale].intro.title);
   assert.deepEqual(await section.locator('.intro-copy>p:not(.eyebrow)').allTextContents(),[copy[locale].intro.body,copy[locale].intro.body2]);
   assert.equal(await section.locator('a,button,svg,.photo-caption').count(),0);
   const report=await section.evaluate(s=>{
    const image=s.querySelector('img'),photo=s.querySelector('.intro-photo').getBoundingClientRect(),text=s.querySelector('.intro-copy').getBoundingClientRect();
    return {imageLoaded:image.naturalWidth>0,localImage:image.getAttribute('src'),sideBySide:photo.right<text.left,stacked:photo.bottom<text.top,white:getComputedStyle(s).backgroundColor,overflow:document.documentElement.scrollWidth>innerWidth,clipped:Array.from(s.querySelectorAll('h2,p')).some(e=>e.scrollWidth>e.clientWidth+1),height:s.getBoundingClientRect().height};
   });
   assert.equal(report.imageLoaded,true);assert.equal(report.localImage,'/images/about-montreal.jpg');assert.equal(report.white,'rgb(255, 255, 255)');assert.equal(report.overflow,false);assert.equal(report.clipped,false);
   assert.equal(width>800?report.sideBySide:report.stacked,true);
   await section.screenshot({path:`qa/about/${width}-${locale}.png`,animations:'disabled'});
   results.push({width,locale,...report});
  }
  assert.deepEqual(errors,[]);await page.close();
 }
 await fs.writeFile('qa/about/results.json',JSON.stringify({scope:'Only About markup, About copy and scoped styles changed; other homepage content and navigation preserved.',layouts:results},null,2));
 console.log(JSON.stringify(results,null,2));
}finally{await browser.close();}
