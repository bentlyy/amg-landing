for(const card of document.querySelectorAll('#servicios .amg-service-card')){
 const button=card.querySelector('.service-toggle');const extra=document.getElementById(button.getAttribute('aria-controls'));
 function toggle(){const open=button.getAttribute('aria-expanded')!=='true';button.setAttribute('aria-expanded',String(open));card.classList.toggle('is-open',open);extra.hidden=!open;button.innerHTML=open?'Ver menos <span aria-hidden="true">−</span>':'Ver más <span aria-hidden="true">+</span>';}
 button.addEventListener('click',toggle);card.addEventListener('click',e=>{if(!e.target.closest('button,a')&&!window.getSelection()?.toString())toggle()});
}
