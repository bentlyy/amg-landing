(() => {
  const header = document.querySelector('.amg-architectural > header');
  if (header) {
    const update = () => header.classList.toggle('is-scrolled', window.scrollY > 16);
    window.addEventListener('scroll', update, { passive: true });
    update();
  }
  if (!window.IntersectionObserver || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const observer = new IntersectionObserver(entries => {
    entries.forEach(({target, isIntersecting}) => {
      if (!isIntersecting) return;
      target.classList.add('amg-title-enter');
      observer.unobserve(target);
    });
  }, {threshold: 0.15});
  document.querySelectorAll('.arch-content h1, .arch-content h2').forEach(title => observer.observe(title));
})();
