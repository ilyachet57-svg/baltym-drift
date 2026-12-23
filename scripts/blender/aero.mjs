// Read-only handoff. Export the same dimensional model as the game's non-LOD car.
import {mkdirSync,writeFileSync} from 'node:fs';
import {Color} from 'three';
import {Batch} from '../../src/geometry.js';
import {dimensions} from '../../src/dimensions.js';
import {CARS, PAINT, STYLES, DEFAULT_CONFIG} from '../../src/specs.js';
import {aero} from '../../src/aero.js';
const kits=STYLES.find(x=>x.key==='kit').levels;
const rows=[];
for(const [model,car] of CARS.entries())for(const kit of [1,2,3]){
 const groups=new Map();
 const cfg={...DEFAULT_CONFIG,model,kit};
 const params={cfg,classic:model===1,wagon:model===2,coachbuilt:true,workshop:false,low:false,size:dimensions(model)};
 const get=(name)=>{
  if(groups.has(name))return groups.get(name);
  const piece={...params,piece:(_,id)=>get(id)};
  for(const key of ['paint','trim','metal','emissive','decals','glass','brakes'])piece[key]=new Batch();
  groups.set(name,piece);return piece;
 };
 aero(get('Main'));
 const parts=[];
 for(const [name,b] of groups){
  const layers={};
  for(const [layer,v] of Object.entries(b)){
   if(!(v instanceof Batch)||!v.idx.length)continue;
   if(v.p.length!==v.col.length||v.p.some(x=>!Number.isFinite(x))||v.idx.length%3)throw Error('Malformed '+name+'/'+layer);
   const p=[],t=[];
   const base=layer==='paint'?new Color(PAINT[0][1]):new Color(0xffffff);
   for(let i=0;i<v.p.length;i+=3)p.push([v.p[i],-v.p[i+2],v.p[i+1]].map(x=>+x.toFixed(7)));
   for(let i=0;i<v.idx.length;i+=3){
    const tri=v.idx.slice(i,i+3);
    const avg=(j)=>tri.reduce((acc,k)=>acc+v.col[k*3+j],0)/3;
    const hex=new Color(avg(0),avg(1),avg(2)).multiply(base).getHexString();
    t.push([...tri,hex]);
   }
   layers[layer]={p,t};
  }
  if(Object.keys(layers).length)parts.push({name,layers});
 }
 rows.push({model,id:car.id,kit,title:kits[kit],parts});
}
if(!rows[0].parts.length)throw Error('No geometry found.');
const out = new URL('../../qa/',import.meta.url);
mkdirSync(out,{recursive:true});
writeFileSync(new URL('aero.json',out),JSON.stringify(rows));
for(const {id,kit,title,parts} of rows)console.log(id,kit,title,parts.map(({name,layers})=>String(name)+' '+Object.entries(layers).map(([k,v])=>k+':'+v.t.length).join(',')).join(' / '));
