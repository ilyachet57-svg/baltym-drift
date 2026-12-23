import { STYLES } from '../src/specs.js';
import { current } from '../src/profile.js';

// Construct pre-wallet saves for migration and offline conflict fixtures.
export function legacyPurchase(p,key,value) {
  const sku=key+':'+value;
  const cost=STYLES.find(s=>s.key===key).costs[value];
  if (!p.owned.includes(sku)) {
    if(p.credits<cost) return false;
    p.credits-=cost;
    p.owned.push(sku);
  }
  current(p)[key]=value;
  return true;
}
