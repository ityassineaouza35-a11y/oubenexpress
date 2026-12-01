import {chromium} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
await mkdir('qa/brands',{recursive:true});
const expected=['Dell','HP','Lenovo','Apple','Cisco','Intel','Microsoft','Acer','Asus','Samsung'];
const results=[];
try{
 for(const [name,width,height] of [['desktop',1440,1000],['tablet',768,1024],['mobile',390,844],['small-mobile',320,780]]){
  const page=await browser.newPage({viewport:{width,height}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:3000/fr/',{waitUntil:'networkidle'});
  const section=page.locator('.brand-marquee');await section.scrollIntoViewIfNeeded();await section.locator('img').evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode())));
  assert.equal(await section.locator('h2').innerText(),'Les marques que nous distribuons');
  assert.equal(await section.locator('.brand-marquee-eyebrow').innerText(),'NOS MARQUES');
  assert.equal(await section.locator('p').count(),1);
  assert.match(await page.locator('footer .manufacturer-disclaimer').innerText(),/aucune affiliation officielle/);
  const styles=await section.evaluate(e=>{const h=getComputedStyle(e.querySelector('h2'));const css=getComputedStyle(e);return {top:css.paddingTop,bottom:css.paddingBottom,size:parseFloat(h.fontSize),weight:h.fontWeight,heights:Array.from(e.querySelectorAll('img')).map(i=>parseFloat(getComputedStyle(i).height))};});
  assert.equal(styles.top,'45px');assert.equal(styles.bottom,'45px');assert.ok(styles.size>=28&&styles.size<=32);assert.equal(styles.weight,'600');assert.ok(styles.heights.every(h=>h>=35&&h<=45));
  const heading=section.locator('.brand-marquee-heading');
  assert.equal(await heading.evaluate(e=>getComputedStyle(e).textAlign),'center');
  assert.equal(await heading.evaluate(e=>getComputedStyle(e).marginBottom),'30px');
  assert.equal(await section.locator('button,svg,.brand-marquee-toggle').count(),0);
  assert.equal(await section.getAttribute('tabindex'),'0');
  assert.equal(await section.getAttribute('aria-keyshortcuts'),'Space');
  assert.match(await section.locator('#brand-marquee-keyboard').textContent(),/Appuyez sur Espace/);
  await page.mouse.move(0,0);
  assert.deepEqual(await section.locator('ul').first().locator('img').evaluateAll(imgs=>imgs.map(i=>i.alt)),expected);
  assert.equal(await section.evaluate(e=>e.previousElementSibling.id),'company');
  const geometry=await section.evaluate(e=>{const track=e.querySelector('.brand-marquee-track');const groups=Array.from(e.querySelectorAll('ul'));return {duration:getComputedStyle(track).animationDuration,iteration:getComputedStyle(track).animationIterationCount,widths:groups.map(g=>g.getBoundingClientRect().width),overflow:document.documentElement.scrollWidth>innerWidth,localImages:Array.from(e.querySelectorAll('img')).every(i=>new URL(i.src).pathname.startsWith('/images/brands/')),loaded:Array.from(e.querySelectorAll('img')).every(i=>i.naturalWidth>0)}});
  assert.equal(geometry.duration,'35s');assert.equal(geometry.iteration,'infinite');assert.ok(Math.abs(geometry.widths[0]-geometry.widths[1])<.01,'Duplicate groups must have equal widths');assert.equal(geometry.overflow,false);assert.equal(geometry.loaded,true);assert.equal(geometry.localImages,true);
  const loopDelta=await section.evaluate(e=>{const track=e.querySelector('.brand-marquee-track');const anim=track.getAnimations()[0];anim.pause();anim.currentTime=0;const a=e.querySelectorAll('ul')[0].getBoundingClientRect().left;anim.currentTime=34999;const b=e.querySelectorAll('ul')[1].getBoundingClientRect().left;anim.currentTime=0;anim.play();return Math.abs(a-b);});assert.ok(loopDelta<.2,'Loop must join without a jump');
  const logo=section.locator('.brand-marquee-dell img').first();assert.equal(await logo.evaluate(i=>getComputedStyle(i).filter),'grayscale(1)');assert.equal(await logo.evaluate(i=>getComputedStyle(i).opacity),'0.8');
  const track=section.locator('.brand-marquee-track');
  await track.evaluate(t=>{t.qaAnimation=t.getAnimations()[0];t.qaTime=t.qaAnimation.currentTime;});
  await section.locator('.brand-marquee-window').hover();assert.equal(await track.evaluate(t=>getComputedStyle(t).animationPlayState),'running');
  await logo.hover({force:true});await page.waitForTimeout(300);assert.equal(await logo.evaluate(i=>getComputedStyle(i).filter),'grayscale(0)');
  assert.equal(await track.evaluate(t=>getComputedStyle(t).animationPlayState),'running');
  assert.equal(await track.evaluate(t=>t.getAnimations()[0]===t.qaAnimation&&t.qaAnimation.currentTime>t.qaTime),true,'Hover must keep the same animation moving without restarting');
  await page.mouse.move(0,0);await section.focus();
  assert.equal(await track.evaluate(t=>getComputedStyle(t).animationPlayState),'running');
  await section.press('Space');assert.equal(await section.getAttribute('data-paused'),'true');
  assert.equal(await track.evaluate(t=>getComputedStyle(t).animationPlayState),'paused');
  await section.press('Space');assert.equal(await section.getAttribute('data-paused'),'false');
  assert.equal(await track.evaluate(t=>getComputedStyle(t).animationPlayState),'running');
  await section.evaluate(e=>e.blur());
  await section.screenshot({path:`qa/brands/${name}-fr.png`});
  await page.goto('http://127.0.0.1:3000/en/',{waitUntil:'networkidle'});await page.getByRole('heading',{name:'The brands we distribute',exact:true}).waitFor();
  assert.equal(await page.locator('.brand-marquee-eyebrow').innerText(),'OUR BRANDS');
  assert.match(await page.locator('footer .manufacturer-disclaimer').innerText(),/do not imply official affiliation/);
  assert.equal(await page.title(),'Ouben Express Inc. | International Computer Wholesaler & Exporter');
  await page.emulateMedia({reducedMotion:'reduce'});await page.locator('.brand-marquee').scrollIntoViewIfNeeded();
  const reduced=await page.locator('.brand-marquee').evaluate(e=>({animation:getComputedStyle(e.querySelector('.brand-marquee-track')).animationName,duplicateHidden:getComputedStyle(e.querySelector('.brand-marquee-group[aria-hidden="true"]')).display,allWithinViewport:Array.from(e.querySelector('ul').children).every(i=>{const r=i.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth}),buttons:e.querySelectorAll('button').length,overflow:document.documentElement.scrollWidth>innerWidth}));
  assert.equal(reduced.animation,'none');assert.equal(reduced.duplicateHidden,'none');assert.equal(reduced.allWithinViewport,true);assert.equal(reduced.buttons,0);assert.equal(reduced.overflow,false);assert.deepEqual(errors,[]);
  await page.locator('.brand-marquee').screenshot({path:`qa/brands/${name}-reduced-en.png`});results.push({name,...geometry,loopDelta,reduced,errors});await page.close();
 }
 await writeFile('qa/brands/results.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));
}finally{await browser.close();}

