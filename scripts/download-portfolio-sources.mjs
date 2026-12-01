import fs from 'node:fs/promises';
const photos=[
 ['elitebook','HP EliteBook 840 G8.png'],
 ['zbook','HP ZBook 15 G3 with AKiTiO Node (35030980124).jpg'],
 ['latitude','Dell Latitude 7490 running Ubuntu Cinnamon 23.10.jpg'],
 ['thinkpad','ThinkPad T480 (2) (cropped).jpg'],
];
await fs.mkdir('public/images/products/originals',{recursive:true});
const records=[];
for(const [name,title] of photos){
 const api='https://commons.wikimedia.org/w/api.php?'+new URLSearchParams({action:'query',format:'json',prop:'imageinfo',titles:'File:'+title,iiprop:'url|extmetadata|size'});
 const response=await fetch(api);if(!response.ok)throw Error(response.status);const data=await response.json();const info=Object.values(data.query.pages)[0].imageinfo[0];
 const ext=name==='elitebook'?'png':'jpg';const file=`${name}.${ext}`;
 if(name==='thinkpad')await fs.copyFile('public/images/thinkpad.jpg',`public/images/products/originals/${file}`);
 else {
  const image=await fetch(info.url);if(!image.ok)throw Error(`${title}: ${image.status}`);
  await fs.writeFile(`public/images/products/originals/${file}`,Buffer.from(await image.arrayBuffer()));
 }
 records.push({name,title,file,source:info.descriptionurl,original:info.url,author:info.extmetadata.Artist?.value,license:info.extmetadata.LicenseShortName?.value,licenseUrl:info.extmetadata.LicenseUrl?.value,width:info.width,height:info.height});
 console.log(`${name}: ${info.width}x${info.height}, ${info.extmetadata.LicenseShortName?.value}`);
}
await fs.writeFile('public/images/products/sources.json',JSON.stringify(records,null,2)+'\n','utf8');
