// Optional integration contract for site-owner-approved analytics. No transport or storage.
(() => {
  const emit = (name, channel) => document.dispatchEvent(new CustomEvent('amg:marketing', {
    detail: Object.freeze({event: name, channel, page_path: location.pathname})
  }));
  document.addEventListener('click', e => {
    const link = e.target.closest?.('a[href]');
    if (!link) return;
    const url = new URL(link.href, location.href);
    if (url.protocol === 'mailto:') emit('contact_click','email');
    else if (url.protocol === 'tel:') emit('contact_click','telephone');
    else if (url.hostname === 'wa.me') emit('contact_click','whatsapp');
    else if (url.hostname === 'portafolio.amgdeveloper.cl') emit('portfolio_click','portfolio');
    else if (/^(citas|espacios|solicitudes|inventario|cotizaciones|crm|activos|checklists|pagos|taller|vitaria)\.amgdeveloper\.cl$/.test(url.hostname)) emit('demo_click',url.hostname.split('.')[0]);
  });
  document.addEventListener('submit', e => {
    if (e.target.matches?.('[data-mail-form], #project-form') && e.target.checkValidity()) emit('contact_prepare','form_email');
  }, true);
})();
