// Ruble equivalents are shown next to the premium currency. No drift
// credits can be exchanged. The server independently checks every price.
export const spikePrices = {"vinyl":[0,0,0,100],"wheels":[0,0,100,200,0,200,300],"wing":[0,0,100,200,300],"lights":[0,0,100],"kit":[0,200,300,300],"shell":[0,100,200,300],"steering":[0,100,200,200],"knob":[0,100,100,200],"gloves":[0,100,100,100,200],"plate":[0,100,200,300]};
export const spikes = n => '<span class="spikes"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#79edff" d="M7 1h10l4 4-2 5-7 13L5 10 3 5z"/><path fill="#176384" d="M8 5h8l-1 3H9zm2 6h4l-2 7z"/></svg>'+n+'</span>';
export const costLabel = n => spikes(n)+'<span class="spikeRub"> · '+n+' ₽</span>';
export function ownedList(grants) {
  return Object.entries(spikePrices).flatMap(([key, band]) => band.flatMap((price,i) =>
    price && grants?.includes(key+':'+i) ? [key+':'+i] : []));
}
