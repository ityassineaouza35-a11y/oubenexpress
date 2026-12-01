import fs from 'node:fs/promises';

const photos=[
  {file:'activity-purchasing.jpg',id:3550483,activity:'Bulk computer purchasing',source:'https://www.pexels.com/photo/black-and-gray-laptop-computer-3550483/'},
  {file:'activity-sales.jpg',id:8062282,activity:'Wholesale computer sales',source:'https://www.pexels.com/photo/businesspeople-using-laptops-on-a-table-8062282/'},
  {file:'activity-preowned.jpg',id:9746929,extension:'png',activity:'Pre-owned and refurbished business computers',source:'https://www.pexels.com/photo/close-up-shot-of-a-black-laptop-on-the-table-9746929/'},
  {file:'activity-export.jpg',id:24244232,activity:'International export',source:'https://www.pexels.com/photo/aerial-view-of-containers-and-machinery-in-a-port-24244232/'},
  {file:'activity-relationships.jpg',id:33175650,activity:'Supplier and reseller relationships',source:'https://www.pexels.com/photo/professional-handshake-in-business-meeting-33175650/'},
  {file:'activity-distribution.jpg',id:8377802,activity:'Wholesale distribution',source:'https://www.pexels.com/photo/an-aisle-of-a-retail-store-warehouse-8377802/'},
];
await Promise.all(photos.map(async photo=>{
  const response=await fetch(`https://images.pexels.com/photos/${photo.id}/pexels-photo-${photo.id}.${photo.extension||'jpeg'}?auto=compress&cs=tinysrgb&w=1800&q=88&fm=jpg`);
  if(!response.ok)throw new Error(`${photo.file}: ${response.status}`);
  await fs.writeFile(`public/images/${photo.file}`,Buffer.from(await response.arrayBuffer()));
}));
await fs.writeFile('public/images/activities.sources.json',JSON.stringify({license:'Pexels License',licenseUrl:'https://www.pexels.com/license/',note:'Illustrative stock photography. Does not depict Ouben Express facilities, staff, business partners or available stock. No repair, refurbishment process or manufacturing is represented.',photos},null,2)+'\n','utf8');
console.log('Downloaded six distinct activity photographs.');
