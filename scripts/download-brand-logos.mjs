import {mkdir,writeFile} from 'node:fs/promises';
const logos={dell:'Dell logo 2016.svg',hp:'HP logo 2012.svg',lenovo:'Lenovo logo 2015.svg',apple:'Apple logo black.svg',cisco:'Cisco logo blue 2016.svg',intel:'Intel logo (2020, dark blue).svg',microsoft:'Microsoft logo (2012).svg',acer:'Acer 2011.svg',asus:'ASUS Logo.svg',samsung:'Samsung wordmark.svg'};
await mkdir('public/images/brands',{recursive:true});
const sources=[];
for(const [name,title] of Object.entries(logos)){
 const api='https://commons.wikimedia.org/w/api.php?'+new URLSearchParams({action:'query',format:'json',prop:'imageinfo',titles:'File:'+title,iiprop:'url|extmetadata'});
 const infoResponse=await fetch(api);if(!infoResponse.ok)throw Error(name+': metadata unavailable');const data=await infoResponse.json();const info=Object.values(data.query.pages)[0]?.imageinfo?.[0];
 if(!info||info.extmetadata?.LicenseShortName?.value!=='Public domain')throw Error('Review license: '+name);
 const url=new URL(info.url);let r;for(let attempt=0;attempt<3;attempt++){r=await fetch(url);if(r.ok)break;await new Promise(resolve=>setTimeout(resolve,2000));}if(!r.ok)throw Error(name+': '+r.status);const svg=await r.text();if(!svg.includes('<svg')||/<script|<foreignObject|\bonload\s*=/i.test(svg))throw Error('Unexpected SVG '+name);
 await writeFile('public/images/brands/'+name+'.svg',svg);
 sources.push({name,file:name+'.svg',title,source:info.descriptionurl,original:url.href,license:info.extmetadata.LicenseShortName.value,licenseDetails:info.extmetadata.License?.value,author:info.extmetadata.Artist?.value});console.log(name);await new Promise(resolve=>setTimeout(resolve,700));
}
await writeFile('public/images/brands/sources.json',JSON.stringify(sources,null,2)+'\n');
await writeFile('public/images/brands/README.txt','Original manufacturer SVG logos sourced from Wikimedia Commons.\nEach file is recorded as public domain on its linked description page; see sources.json for file-level provenance and license details.\nLogos are unmodified; grayscale is applied only through CSS. Trademarks remain the property of their respective owners. They identify equipment manufacturers and do not imply affiliation, endorsement or authorized reseller status.\n');
console.log('Stored '+sources.length+' original SVG logos locally.');
