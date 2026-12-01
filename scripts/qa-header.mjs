import {chromium, expect} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
await mkdir('qa/header',{recursive:true});
const results=[];
try {
 for(const [size,width,height] of [['desktop',1440,1000],['compact-desktop',1101,900],['tablet',1024,1000],['mobile',390,844],['small-mobile',320,780]]){
  for(const locale of ['fr','en']){
   const en=locale==='en';const labels=en?['Home','About','Products','Services','Inventory','FAQ']:['Accueil','À propos','Produits','Services','Inventaire','FAQ'];
   const productLabels=en?['Business Laptops','Desktop Computers','Refurbished Computers','Our Brands']:['Portables professionnels','Ordinateurs de bureau','Ordinateurs remis à neuf','Nos marques'];
   const serviceLabels=en?['Bulk Purchasing','Wholesale Sales','International Export','Distribution']:['Achat en gros','Vente en gros','Exportation internationale','Distribution'];
   const page=await browser.newPage({viewport:{width,height}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(`http://127.0.0.1:3000/${locale}/`,{waitUntil:'networkidle'});
   const header=page.locator('header.header');const mobile=width<=1100;
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'No horizontal overflow');
   assert.ok(await header.getByRole('link',{name:en?'Contact Us':'Nous contacter',exact:true}).isVisible(),'Contact link remains in header');
   const anchors=await header.locator('a').evaluateAll(as=>[...new Set(as.map(a=>a.href))]);const ids=await page.locator('[id]').evaluateAll(es=>es.map(e=>e.id));
   for(const href of anchors){const u=new URL(href);if(u.pathname===`/${locale}/`&&u.hash)assert.ok(ids.includes(u.hash.slice(1)),`Missing anchor ${href}`);}
   for(const path of [`/${locale}/inventory/`,`/${locale}/faq/`,`/${locale}/products/desktops/`])assert.equal((await page.request.get('http://127.0.0.1:3000'+path)).status(),200,path);
   if(mobile)await header.getByRole('button',{name:en?'Open menu':'Ouvrir le menu',exact:true}).click();
   const nav=header.locator(mobile?'.mobile-nav':'.desktop-nav');
   const names=await nav.locator(':scope > ul > li').evaluateAll(items=>items.map(li=>li.firstElementChild.textContent.trim()));assert.deepEqual(names,labels);
   const products=nav.getByRole('button',{name:labels[2],exact:true});const services=nav.getByRole('button',{name:labels[3],exact:true});
   if(!mobile){
    const styles=await products.evaluate(e=>({size:getComputedStyle(e).fontSize,weight:getComputedStyle(e).fontWeight,color:getComputedStyle(e).color,gap:getComputedStyle(e.closest('ul')).gap}));assert.deepEqual(styles,{size:'15px',weight:'500',color:'rgb(16, 36, 56)',gap:'30px'});
    await products.hover();assert.equal(await products.getAttribute('aria-expanded'),'true');
    await products.click();assert.equal(await products.getAttribute('aria-expanded'),'true','Click keeps a hover-opened menu open');
    await products.click();assert.equal(await products.getAttribute('aria-expanded'),'false');
    await page.mouse.move(width-10,height-10);await products.hover();
    await page.screenshot({path:`qa/header/${size}-${locale}-products.png`,clip:{x:0,y:0,width,height:420}});
    await page.mouse.move(width-10,height-10);await products.evaluate(e=>e.blur());await page.locator('h1').click();assert.equal(await products.getAttribute('aria-expanded'),'false');
    await products.focus();await products.press('ArrowDown');await expect(nav.getByRole('link',{name:productLabels[0],exact:true})).toBeFocused();
    await page.keyboard.press('End');await expect(nav.getByRole('link',{name:productLabels[3],exact:true})).toBeFocused();
    await page.keyboard.press('ArrowDown');await expect(nav.getByRole('link',{name:productLabels[0],exact:true})).toBeFocused();
    await page.keyboard.press('Escape');assert.equal(await products.getAttribute('aria-expanded'),'false');await expect(products).toBeFocused();
    await products.press('Enter');await page.keyboard.press('Tab');await expect(nav.getByRole('link',{name:productLabels[0],exact:true})).toBeFocused();
    await page.keyboard.press('Escape');
   } else {
    await products.click();assert.equal(await products.getAttribute('aria-expanded'),'true');await page.screenshot({path:`qa/header/${size}-${locale}-products.png`,clip:{x:0,y:0,width,height:Math.min(height,850)}});
    await products.click();assert.equal(await products.getAttribute('aria-expanded'),'false');
   }
   await services.focus();await services.press('ArrowUp');await expect(nav.getByRole('link',{name:serviceLabels[3],exact:true})).toBeFocused();
   assert.deepEqual(await nav.locator(mobile?'#nav-mobile-services a':'#nav-desktop-services a').allTextContents(),serviceLabels);
   await page.keyboard.press('Home');await expect(nav.getByRole('link',{name:serviceLabels[0],exact:true})).toBeFocused();
   await page.keyboard.press('Escape');assert.equal(await services.getAttribute('aria-expanded'),'false');
   await nav.getByRole('link',{name:labels[4],exact:true}).click();await page.waitForURL(`**/${locale}/inventory/`);
   assert.match(await page.locator('main').innerText(),en?/not a live stock listing/:/ne présente pas un inventaire en temps réel/);
   const next=en?'fr':'en';await page.locator('.nav .languages').getByRole('link',{name:next.toUpperCase(),exact:true}).click();await page.waitForURL(`**/${next}/inventory/`);
   assert.equal(await page.locator('h1').innerText(),next==='en'?'Computer inventory inquiries':'Demandes d’inventaire d’ordinateurs');
   await page.goto(`http://127.0.0.1:3000/${locale}/faq/`,{waitUntil:'networkidle'});const question=page.locator('.navigation-faq summary').first();await question.focus();await question.press('Enter');assert.equal(await page.locator('.navigation-faq details').first().getAttribute('open'),'');
   assert.equal(await header.getByRole('link',{name:en?'Contact Us':'Nous contacter',exact:true}).getAttribute('href'),`/${locale}/#contact`);
   assert.deepEqual(errors,[]);results.push({size,locale,width,links:anchors.length,keyboard:true,routes:true,languageSwitch:true,errors});await page.close();
  }
 }
 await writeFile('qa/header/results.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));
} finally {await browser.close();}
