import {mkdir,writeFile} from 'node:fs/promises';
const dir = 'public/images'; await mkdir(dir,{recursive:true});
const photos = {
 hero:'photo-1496181133206-80ce9b88a853',
 city:'photo-1517935706615-2717063c2225',
 laptop:'photo-1588872657578-7efd1f1555ed',
 components:'photo-1518770660439-4636190af475',
 logistics:'photo-1586528116311-ad8dd3c8310d',
 work:'photo-1497366811353-6870744d04b2',
 reuse:'photo-1516387938699-a93567ec168e'
};
await Promise.all(Object.entries(photos).map(async ([name,id])=>{
 const url=`https://images.unsplash.com/${id}?auto=format&fit=crop&w=${name==='hero'?2400:1400}&q=85`;
 const r=await fetch(url);if(!r.ok)throw Error(`${name}: ${r.status}`);
 await writeFile(`${dir}/${name}.jpg`,Buffer.from(await r.arrayBuffer()));console.log(name,'downloaded');
}));
const products={elitebook:'HP EliteBook 840 G8.png',zbook:'HP ZBook 15 G3 with AKiTiO Node (35030980124).jpg',thinkpad:'ThinkPad T480 (2) (cropped).jpg',latitude:'Dell Latitude 7490 running Ubuntu Cinnamon 23.10.jpg'};
const credits=[];
for(const [name,title] of Object.entries(products)){
 const endpoint='https://commons.wikimedia.org/w/api.php?'+new URLSearchParams({action:'query',format:'json',prop:'imageinfo',titles:'File:'+title,iiprop:'url|extmetadata',iiurlwidth:'1200'});
 const r=await fetch(endpoint); const data=await r.json();
 const p=Object.values(data.query.pages)[0];const info=p.imageinfo?.[0];
 if(!info) {console.log('MISSING',title);continue;}
 const img=await fetch(info.thumburl||info.url);if(!img.ok)throw Error(`${name}: ${img.status}`);
 await writeFile(`${dir}/${name}${name==='elitebook'?'.png':'.jpg'}`,Buffer.from(await img.arrayBuffer()));
 credits.push({name,title,url:info.descriptionurl,author:info.extmetadata.Artist?.value,license:info.extmetadata.LicenseShortName?.value,licenseUrl:info.extmetadata.LicenseUrl?.value});console.log(name,'downloaded');
}
await writeFile('src/i18n/credits.json',JSON.stringify(credits,null,2));

