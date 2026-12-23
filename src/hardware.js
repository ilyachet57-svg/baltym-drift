// One purchase per variant for the whole garage. The adjustable drives
// cover their entire slider range. Wheel return and throttle feel are controls.
const levels = {
  tires: [0, 1200, 3900, 8800],
  rack: [0, 1600, 4700, 9800],
  engine: [0, 3400, 8600, 16500],
  springs: [0, 1500, 4500, 9500],
  flywheel: [0, 2800],
  shifter: [0, 2300],
  hydro: [0, 3100],
};
export const adjustments = {
  finalDrive: {base:410, price:3200},
  diff: {base:100, price:2700},
  rearGrip: {base:0, price:1300},
  brakes: {base:60, price:1100},
  camber:{base:-15,price:1400},caster:{base:40,price:1800},toe:{base:0,price:900},
  pressure:{base:180,price:500},height:{base:0,price:1200},rate:{base:0,price:1600},
  gear2:{base:210,price:1900},gear3:{base:136,price:1900},gear4:{base:100,price:1900},
  boost:{base:0,price:3500},lockTrim:{base:0,price:1800},
};
const book = new Map();
for (const [k,band] of Object.entries(levels))
  band.forEach((value,i)=>{ if (value) book.set(k+':'+i,value); });
for (const [k,{price}] of Object.entries(adjustments)) book.set(k,price);
export const techList = ids => [...book.keys()].filter(k=>Array.isArray(ids) && ids.includes(k));
export const techValue = ids => techList(ids).reduce((sum,k)=>sum+book.get(k),0);
export const points = n => Math.floor(n).toLocaleString('ru-RU')+' очк.';

function sku(key,value) {
  if (Object.hasOwn(adjustments,key))
    return value !== undefined && value !== adjustments[key].base ? key : null;
  return value ? key+':'+value : null;
}
export function partCost(p,key,value) {
  const id=sku(key,value);
  return p.tech?.includes(id) ? 0 : book.get(id) || 0;
}
export function requiredTech(draft) {
  if (!draft) return [];
  return [...Object.keys(levels),...Object.keys(adjustments)]
    .map(k=>sku(k,draft.tune?.[k] ?? draft[k])).filter(id=>book.has(id));
}
export function invoice(p,draft) {
  const add=requiredTech(draft).filter(id=>!p.tech?.includes(id));
  return {add, cost:techValue(add)};
}
export function readTech(ids,p) {
  // Before update 30, the cars and the saved personal setups were free.
  // Keep the installed items and any explicitly saved setup on migration.
  if (ids !== undefined) return techList(ids);
  return techList([...p.garage.map((cfg,i)=>({...cfg,tune:p.tuning[i]})),...p.savedSetups].flatMap(requiredTech));
}
export function enforceTech(p) {
  for (const [i,cfg] of p.garage.entries()) {
    for (const key of Object.keys(levels)) if (partCost(p,key,cfg[key])) cfg[key]=0;
    for (const [key,item] of Object.entries(adjustments))
      if (partCost(p,key,p.tuning[i][key])) p.tuning[i][key]=item.base;
  }
}
