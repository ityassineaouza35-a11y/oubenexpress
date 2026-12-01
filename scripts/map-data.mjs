import fs from 'node:fs/promises';
const url='https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_admin_0_countries.geojson';
const r=await fetch(url);if(!r.ok)throw Error(String(r.status));const geo=await r.json();
function inside(x,y,poly){let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if(((a[1]>y)!==(b[1]>y))&&(x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]))c=!c;}return c;}
// Canada is the home country; whole continents are international markets.
// These groupings do not identify individual countries served or physical offices.
const regions={Africa:2,Asia:3,Europe:4};
const polys=geo.features.filter(f=>f.properties.ADMIN!=='Antarctica').flatMap(f=>(f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates).map(p=>({ring:p[0],holes:p.slice(1),region:f.properties.ADMIN==='Canada'?1:(regions[f.properties.CONTINENT]||0)})));
const dots=[];
for(let lat=-55;lat<83;lat+=3)for(let lon=-178;lon<180;lon+=3){const p=polys.find(p=>inside(lon,lat,p.ring)&&!p.holes.some(h=>inside(lon,lat,h)));if(!p)continue;dots.push([Math.round((lon+180)/360*760+10),Math.round((85-lat)/145*340+20),p.region]);}
await fs.writeFile('src/components/map-dots.json',JSON.stringify(dots));
const counts=dots.reduce((all,[,,region])=>(all[region]=(all[region]||0)+1,all),{});
for(const region of [1,2,3,4])if(!counts[region])throw Error('Missing map region '+region);
console.log({points:dots.length,counts,legend:{1:'Canada',2:'Africa',3:'Asia',4:'Europe'}});
