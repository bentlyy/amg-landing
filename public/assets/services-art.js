const cards=[...document.querySelectorAll('#servicios .amg-service-card')];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let animations=[];
for(const card of cards){
 const button=card.querySelector('.service-toggle'),extra=document.getElementById(button.getAttribute('aria-controls'));
 const label=card.firstElementChild.lastElementChild;
 const update=()=>card.style.setProperty('--ink-top',`${label.offsetTop+card.firstElementChild.offsetTop+label.offsetHeight}px`);
 new ResizeObserver(update).observe(card.firstElementChild);update();
 function toggle(){
  animations.forEach(a=>a.cancel());animations=[];
  const before=cards.map(c=>({card:c,rect:c.getBoundingClientRect(),ink:c.querySelector('.service-ink').getBoundingClientRect()}));
  const open=button.getAttribute('aria-expanded')!=='true';
  button.setAttribute('aria-expanded',String(open));card.classList.toggle('is-open',open);extra.hidden=!open;
  button.innerHTML=open?'Ver menos <span aria-hidden="true">−</span>':'Ver más <span aria-hidden="true">+</span>';
  if(reduced.matches)return;
  const opts={duration:360,easing:'cubic-bezier(.22,.75,.25,1)'};
  for(const {card:c,rect:r,ink:i} of before){
   const n=c.getBoundingClientRect(),art=c.querySelector('.service-ink'),j=art.getBoundingClientRect();
   if(r.height!==n.height||r.top!==n.top){
    animations.push(c.animate([{transform:`translateY(${r.top-n.top}px)`,clipPath:`inset(0 0 ${Math.max(0,n.height-r.height)}px 0 round 16px)`},{transform:'translateY(0)',clipPath:'inset(0 round 16px)'}],opts));
   }
   if(j.width&&j.height)animations.push(art.animate([{transformOrigin:'right top',transform:`scale(${i.width/j.width},${i.height/j.height})`},{transformOrigin:'right top',transform:'scale(1)'}],opts));
  }
  if(open)animations.push(extra.animate([{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],opts));
 }
 button.addEventListener('click',toggle);card.addEventListener('click',e=>{if(!e.target.closest('button,a')&&!window.getSelection()?.toString())toggle()});
}
