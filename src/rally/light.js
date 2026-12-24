/* Add once per root. The live action and its timing stay with the original button. */
export function baltymLight(scope){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const active=()=>!reduced.matches&&!scope.classList.contains('bd-quiet')&&!document.hidden;
 const get=e=>e.target.closest?.('button.bd-press:not(:disabled)');
 let last=null;
 function hit(btn,point){
  if(!active()||!btn||btn.closest('[inert]'))return;
  const r=btn.getBoundingClientRect();
  const part=(n,total)=>Math.max(0,Math.min(100,n*100/Math.max(1,total)))+'%';
  const x=point?part(point.clientX-r.left,r.width):'50%';
  const y=point?part(point.clientY-r.top,r.height):'50%';
  btn.querySelector('.bd-tap')?.remove();
  const light=document.createElement('i');
  light.className='bd-tap';light.setAttribute('aria-hidden','true');
  light.style.setProperty('--bd-x',x);light.style.setProperty('--bd-y',y);
  light.append(document.createElement('i'),document.createElement('i'));
  btn.append(light);
  setTimeout(()=>light.remove(),366);
 }
 scope.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  last=get(e);if(last)hit(last,e);
 },{capture:true,passive:true});
 scope.addEventListener('pointercancel',()=>{last=null},{capture:true,passive:true});
 scope.addEventListener('keydown',e=>{
  if(!e.repeat&&(e.key==='Enter'||e.key===' ')){
   last=get(e);if(last)hit(last);
  }
 },true);
 scope.addEventListener('click',e=>{
  const btn=get(e);if(btn&&btn!==last)hit(btn,e.detail?e:null);
  last=null;
 },true);
 function refresh(){
  scope.classList.toggle('bd-muted',document.hidden);
  if(!active())scope.querySelectorAll('.bd-tap').forEach(el=>el.remove());
 }
 reduced.addEventListener?.('change',refresh);
 document.addEventListener('visibilitychange',refresh);
 refresh();
 return {active,hit};
}
