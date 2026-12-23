// One compact field also fits the low-bandwidth room protocol. Invalid
// reserved bits and unsupported component numbers reset to factory trim.
export const palette = ['','#ff3737','#ff9938','#f6ed62','#59ed78','#28dbfc','#6f77ff','#f054cf'];
export const options = Object.freeze({
  noFront:1,noRear:1,lip:2,mirrors:2,frontLamps:1,rearLamps:1,
  arches:2,rims:2,spoiler:2,tint:2,neon:7,interior:2
});
const entries = Object.entries(options);
function part(value,max){
  return Number.isInteger(value)&&value>=0&&value<=max?value:0;
}
export function encodeDetails(input){
  let bits=0,shift=0;
  for(const [key,max] of entries){
    bits|=part(input?.[key],max)<<shift;
    shift+=max===1?1:max===7?3:2;
  }
  return bits;
}
const factory=Object.freeze(Object.fromEntries(entries.map(([k])=>[k,0])));
export function details(cfg){
  let bits=part(cfg?.detail,0x1fffff);
  if(!bits)return factory;
  const data={};
  for(const [key,max] of entries){
    const mask=max===2?3:max;
    data[key]=part(bits&mask,max);
    bits>>>=mask===1?1:mask===7?3:2;
  }
  if(data.noFront)data.lip=0;
  return data;
}
