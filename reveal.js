const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.replace('reveal-pending', 'revealed');
        observer.unobserve(entry.target);
      }
    }
  }, { threshold: 0 });

  const sections = document.querySelectorAll('.panel:not(.hero)');
  const cards = document.querySelectorAll('.cards .card');

  for (const element of [...sections, ...cards]) {
    if (element.getBoundingClientRect().top >= window.innerHeight) {
      element.classList.add('reveal-pending');
      observer.observe(element);
    }
  }
}
