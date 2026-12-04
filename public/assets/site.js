(function () {
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[data-programa-tab]'));
  if (!tabs.length) return;
  var views = Array.prototype.slice.call(document.querySelectorAll('.programa-vista[data-programa]'));
  var current = 'suite';

  function normalize(hash) {
    hash = (hash || '').replace(/^#/, '');
    if (hash === 'vitaria' || hash === 'acceso-vitaria') return 'vitaria';
    if (hash === 'sistemas' || hash === 'acceso-taller') return 'taller';
    if (hash === 'herramientas' || hash === 'combinaciones' || hash === 'acceso-suite' || hash === 'programas') return 'suite';
    return null;
  }

  function apply(program, scroll) {
    current = program || 'suite';
    views.forEach(function (view) {
      view.classList.toggle('hidden', view.getAttribute('data-programa') !== current);
    });
    tabs.forEach(function (tab) {
      tab.setAttribute('aria-selected', tab.getAttribute('data-programa-tab') === current ? 'true' : 'false');
    });
    if (scroll) {
      var panel = document.getElementById('programa-panel');
      if (panel) {
        var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        panel.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      }
    }
  }

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      apply(tab.getAttribute('data-programa-tab'), true);
    });
  });

  var initial = normalize(location.hash);
  if (initial) {
    apply(initial, false);
    var target = document.getElementById(location.hash.slice(1));
    if (target) target.scrollIntoView({ block: 'start' });
  }

  window.addEventListener('hashchange', function () {
    var next = normalize(location.hash);
    if (next && next !== current) apply(next, false);
  });
})();