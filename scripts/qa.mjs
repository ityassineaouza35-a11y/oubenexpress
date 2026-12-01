import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
await mkdir('qa',{recursive:true});
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const results=[];
for(const [name,width,height] of [['desktop',1440,1000],['tablet',768,1024],['mobile',390,844],['small-mobile',320,780]]){
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:3000/fr/',{waitUntil:'networkidle'});
 assert.equal((await page.locator('h1').innerText()).replace(/\s+/g,' ').trim(),'Des ordinateurs pour les marchés du monde entier.');
 await page.getByRole('heading',{name:"Du Canada vers l'Afrique, l'Asie et l'Europe.",exact:true}).waitFor();
 assert.equal(await page.locator('.brand-marquee h2').innerText(),'Les grandes marques que nous distribuons.');
 assert.equal(await page.locator('.brand-marquee-group').first().locator('img').count(),10);
 const regions=await page.locator('.world-map').evaluate(svg=>Object.fromEntries(['canada','africa','asia','europe'].map(region=>[region,svg.querySelectorAll('[data-region="'+region+'"]').length])));
 assert.ok(Object.values(regions).every(count=>count>100),'Each market region must cover its continent');
 assert.match(await page.locator('.world-map').getAttribute('aria-label'),/Afrique.*Asie.*Europe/);
 assert.equal(await page.locator('.hero .eyebrow').innerText(),"Grossiste et exportateur international d'ordinateurs.");
 await page.evaluate(async()=>{for(const img of document.images){img.loading='eager';}await Promise.all(Array.from(document.images).map(img=>img.decode().catch(()=>{})));});
 await page.evaluate(async()=>{document.documentElement.style.scrollBehavior='auto';for(let y=0;y<document.body.scrollHeight;y+=400){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,90));}window.scrollTo(0,0);});await page.waitForTimeout(800);await page.screenshot({path:`qa/${name}-fr.png`,fullPage:true});
 await page.locator('#markets').screenshot({path:`qa/${name}-markets-fr.png`});
 const report=await page.evaluate(()=>({lang:document.documentElement.lang,width:innerWidth,scrollWidth:document.documentElement.scrollWidth,sections:document.querySelectorAll('main section').length,brokenImages:Array.from(document.images).filter(i=>!i.complete||!i.naturalWidth).map(i=>i.src),hiddenSections:document.querySelectorAll('.reveal-pending:not(.visible)').length,badAnchors:Array.from(document.querySelectorAll('a[href^="#"]')).filter(a=>!document.getElementById(a.getAttribute('href').slice(1))).map(a=>a.getAttribute('href')),overflows:Array.from(document.querySelectorAll('main *')).filter(el=>el.getBoundingClientRect().right>innerWidth+1).map(el=>el.className).slice(0,10)}));
 if(width<=768){await page.getByRole('button',{name:'Ouvrir le menu'}).click();await page.locator('#mobile-nav').waitFor({state:'visible'});await page.locator('#mobile-nav').getByRole('button',{name:'Produits',exact:true}).click();await page.locator('#mobile-nav').getByRole('link',{name:'Portables professionnels',exact:true}).click();if(await page.locator('#mobile-nav').isVisible())errors.push('Menu did not close');}
 await page.locator('.nav .languages').getByRole('link',{name:'EN',exact:true}).click();await page.waitForURL('**/en/');await page.getByRole('heading',{level:1}).filter({hasText:'Computers for global markets.'}).waitFor();
 assert.equal((await page.locator('h1').innerText()).replace(/\s+/g,' ').trim(),'Computers for global markets.');
 assert.equal(await page.locator('.hero .eyebrow').innerText(),'International Computer Wholesaler & Exporter.');
 await page.getByRole('heading',{name:'From Canada to Africa, Asia and Europe.',exact:true}).waitFor();
 assert.equal(await page.locator('.brand-marquee h2').innerText(),'Leading computer brands we distribute.');
 assert.ok(!/North Africa|IT equipment|IT services|consulting|computer repair/i.test(await page.locator('body').innerText()),'Remove obsolete positioning');
 const english=await page.evaluate(()=>({lang:document.documentElement.lang,title:document.title,description:document.querySelector('meta[name="description"]')?.getAttribute('content'),overflow:document.documentElement.scrollWidth>innerWidth}));
 const mail=await page.getByRole('link',{name:'Prepare my email'}).getAttribute('href');
 results.push({name,regions,...report,errors,english,mailtoValid:mail.startsWith('mailto:roubenzakri@gmail.com?subject=')&&decodeURIComponent(mail).includes('Computer models, specifications and grades')});
 if(name==='desktop'){await page.evaluate(async()=>{document.documentElement.style.scrollBehavior='auto';for(let y=0;y<document.body.scrollHeight;y+=400){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,90));}window.scrollTo(0,0);});await page.waitForTimeout(800);}if(name==='desktop')await page.screenshot({path:'qa/desktop-en.png',fullPage:true});
 await page.close();
}
const p=await browser.newPage();await p.goto('http://127.0.0.1:3000/');await p.waitForURL('**/fr/');results.push({rootRedirect:p.url()});
await browser.close();await writeFile('qa/results.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));
if(results.some(r=>r.hiddenSections||r.errors?.length||r.brokenImages?.length||r.badAnchors?.length||r.scrollWidth>r.width||r.english?.overflow||r.mailtoValid===false))process.exitCode=1;
