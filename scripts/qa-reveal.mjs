import {chromium} from '@playwright/test';
const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
for(const [u,w] of [['/fr/inventory/',390],['/fr/faq/',1440],['/en/products/',1440],['/fr/',390]]){
const p=await b.newPage({viewport:{width:w,height:844}});await p.goto('http://localhost:3000'+u,{waitUntil:'networkidle'});
await p.evaluate(async()=>{for(let y=0;y<=document.body.scrollHeight;y+=200){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,120));}});
await p.waitForTimeout(1000);
console.log(u,w,await p.evaluate(()=>[...document.querySelectorAll('.reveal-pending:not(.visible)')].map(e=>e.className.slice(0,40)+'@'+Math.round(e.getBoundingClientRect().top+scrollY))));}
await b.close();
