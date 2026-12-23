import {ADJUSTMENTS,mechanicalSetup} from './tuning.js';

const parts=['tires','rack','engine','springs','flywheel','shifter','hydro'];
// Versioned list. No identity, credits, cosmetic inventory or save data.
const names='trail pedal finalDrive diff rearGrip brakes camber caster toe pressure height rate gear2 gear3 gear4 boost lockTrim'.split(' ');
const keys=names.map(k=>ADJUSTMENTS.find(i=>i.key===k));
export function setupCode(setup){
  const cfg=mechanicalSetup(setup,setup.tune);
  return 'BL1-'+[...parts.map(k=>cfg[k]),...keys.map(k=>cfg.tune[k.key]-k.low)]
    .map(x=>x.toString(36).toUpperCase().padStart(2,'0')).join('');
}
export function readCode(value){
  const text=String(value||'').trim().toUpperCase();
  if(!/^BL1-[0-9A-Z]{48}$/.test(text))return null;
  const n=text.slice(4).match(/../g).map(s=>parseInt(s,36));
  const partsIn=Object.fromEntries(parts.map((key,i)=>[key,n[i]]));
  const tune=Object.fromEntries(keys.map(({key,low},i)=>[key,n[i+parts.length]+low]));
  const setup=mechanicalSetup(partsIn,tune);
  return setupCode(setup)===text?setup:null;
}
export function library(data){
  return Array.from({length:3},(_,i)=>readCode(data?.[i])?data[i].toUpperCase():null);
}
