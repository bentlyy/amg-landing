const form = document.getElementById('project-form');
form?.addEventListener('submit', event => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const body = Array.from(new FormData(form), ([key, value]) => key + ': ' + String(value).trim()).join('\n');
  document.getElementById('project-status').textContent = 'Tu aplicación de correo debería abrirse. Revisa y envía el mensaje para completar la solicitud. Si no se abre, usa el correo directo.';
  location.href = 'mailto:alejandro@amgdeveloper.cl?subject=' + encodeURIComponent('Solicitud de proyecto AMG') + '&body=' + encodeURIComponent(body);
});
