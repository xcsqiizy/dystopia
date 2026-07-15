(() => {
  const root = document.documentElement;
  root.classList.add('js');

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.MD = {
    reducedMotion,
    clamp(value, min, max) {
      return Math.min(max, Math.max(min, value));
    },
    wait(ms) {
      return new Promise(resolve => setTimeout(resolve, reducedMotion ? Math.min(ms, 80) : ms));
    },
    typeText(element, text, speed = 45) {
      return new Promise(resolve => {
        if (!element) return resolve();
        if (reducedMotion) {
          element.textContent = text;
          return resolve();
        }
        element.textContent = '';
        let index = 0;
        const cursor = document.createElement('span');
        cursor.className = 'type-cursor';
        cursor.setAttribute('aria-hidden', 'true');
        element.appendChild(cursor);

        const tick = () => {
          if (index < text.length) {
            cursor.before(text[index]);
            index += 1;
            window.setTimeout(tick, speed + Math.random() * 22);
          } else {
            window.setTimeout(() => cursor.remove(), 250);
            resolve();
          }
        };
        tick();
      });
    },
    routeWithFlash(url) {
      document.body.classList.add('page-cut');
      window.setTimeout(() => { window.location.href = url; }, reducedMotion ? 0 : 130);
    }
  };

  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link) return;
    const url = link.getAttribute('href');
    if (!url || url.startsWith('#') || link.target === '_blank' || link.hasAttribute('download')) return;
    if (/^(mailto:|tel:|https?:)/.test(url)) return;
    event.preventDefault();
    window.MD.routeWithFlash(url);
  });

})();
