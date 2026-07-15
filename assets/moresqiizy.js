(() => {
  const scene = document.getElementById('journeyScene');
  const collage = document.getElementById('journeyCollage');
  const shade = document.getElementById('journeyShade');
  const copy = document.getElementById('journeyCopy');

  if (!scene || !collage || !shade || !copy) return;

  let ticking = false;

  const update = () => {
    ticking = false;
    const rect = scene.getBoundingClientRect();
    const distance = Math.max(1, scene.offsetHeight - window.innerHeight);
    const progress = MD.clamp(-rect.top / distance, 0, 1);

    const clearProgress = MD.clamp((progress - 0.16) / 0.74, 0, 1);
    const copyExit = MD.clamp((progress - 0.5) / 0.34, 0, 1);

    const blur = 20 - clearProgress * 20;
    const scale = 1.09 - clearProgress * 0.09;
    const brightness = 0.4 + clearProgress * 0.56;
    const saturation = 0.68 + clearProgress * 0.32;

    collage.style.filter = `blur(${blur}px) brightness(${brightness}) saturate(${saturation})`;
    collage.style.transform = `scale(${scale})`;
    shade.style.opacity = String(0.76 - clearProgress * 0.64);

    copy.style.opacity = String(1 - copyExit);
    copy.style.transform = `translateY(${-copyExit * 78}px) scale(${1 - copyExit * 0.035})`;
    copy.style.pointerEvents = copyExit > 0.85 ? 'none' : 'auto';

    document.documentElement.style.setProperty('--journey-progress', String(progress));
  };

  const requestUpdate = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  };

  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate);
  update();
})();
