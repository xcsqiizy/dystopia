(() => {
  const films = [
    {
      slug: 'fever-dream', title: 'FEVER DREAM', year: '2024', runtime: '53s',
      desktop: 'assets/videos-new/fever-desktop.mp4',
      mobile: 'assets/videos-new/fever-mobile.mp4',
      sd: 'assets/overlays/fever-sd.png',
      accent: '#c9d300',
      note: 'I kept trying to run from something.'
    },
    {
      slug: 'confused-struggling', title: 'CONFUSED, STRUGGLING', year: '2025', runtime: '1:33',
      desktop: 'assets/videos-new/confused-desktop.mp4',
      mobile: 'assets/videos-new/confused-mobile.mp4',
      sd: 'assets/overlays/confused-sd.png',
      accent: '#b97c5b',
      note: 'Mennn, I was struggling for real.'
    },
    {
      slug: 'vengeance', title: 'VENGEANCE', year: '2026', runtime: '1:18',
      desktop: 'assets/videos-new/vengeance-desktop.mp4',
      mobile: 'assets/videos-new/vengeance-mobile.mp4',
      sd: 'assets/overlays/vengeance-sd.png',
      accent: '#8f2927',
      note: 'Presence. Not volume.'
    }
  ];

  const intro = document.getElementById('worldIntro');
  const worldGate = document.getElementById('worldGate');
  const worldGateArt = document.getElementById('worldGateArt');
  const stage = document.getElementById('worldStage');
  const counter = document.getElementById('worldCounter');
  const prev = document.getElementById('worldPrev');
  const next = document.getElementById('worldNext');
  const progress = document.getElementById('worldProgress');

  let active = 0;
  let startX = null;
  let deltaX = 0;
  let dragging = false;
  let clickBlockedUntil = 0;
  let worldIntroReady = false;
  let worldIntroTimer = null;

  const showWorldEnter = () => {
    if (worldIntroReady) return;
    worldIntroReady = true;
    intro.classList.add('world-intro--complete');
    worldGate.dataset.mode = 'enter';
    worldGate.setAttribute('aria-label', 'Enter World');
    worldGateArt.src = 'assets/type-v4/enter.png';
    worldGateArt.alt = 'ENTER';
    worldGate.classList.add('is-enter');
  };

  const leaveWorldIntro = () => {
    intro.classList.add('world-intro--gone');
    window.setTimeout(() => intro.remove(), MD.reducedMotion ? 0 : 620);
  };

  worldGate.addEventListener('click', () => {
    if (worldIntroReady) leaveWorldIntro();
    else {
      if (worldIntroTimer) window.clearTimeout(worldIntroTimer);
      showWorldEnter();
    }
  });

  worldIntroTimer = window.setTimeout(showWorldEnter, MD.reducedMotion ? 0 : 3100);

  const createScene = (film, index) => {
    const article = document.createElement('article');
    article.className = 'v3-world-scene';
    article.dataset.index = String(index);
    article.style.setProperty('--scene-accent', film.accent);
    article.setAttribute('aria-hidden', index === 0 ? 'false' : 'true');
    article.innerHTML = `
      <button class="v3-world-open v3-world-open--desktop" type="button" aria-label="Open ${film.title}">
        <video class="v3-world-bg" muted loop playsinline preload="auto">
          <source src="${film.desktop}" type="video/mp4" />
        </video>
        <span class="v3-world-vignette"></span>
        <img class="v3-world-sd" src="${film.sd}" alt="${film.title}, ${film.year}, ${film.runtime}" />
        <span class="v3-world-tap">CLICK THE SD CARD TO ENTER</span>
      </button>

      <button class="v3-world-open v3-world-open--mobile" type="button" aria-label="Open ${film.title}">
        <video class="v3-world-mobile-video" muted loop playsinline preload="auto">
          <source src="${film.mobile}" type="video/mp4" />
        </video>
        <span class="v3-world-mobile-vignette"></span>
        <span class="v3-mobile-caption">${String(index + 1).padStart(2, '0')} / ${film.year} / ${film.runtime} — TAP TO ENTER</span>
      </button>
    `;

    article.querySelectorAll('.v3-world-open').forEach(button => {
      button.addEventListener('click', () => {
        if (Date.now() < clickBlockedUntil) return;
        MD.routeWithFlash(`film.html?film=${film.slug}`);
      });
    });
    return article;
  };

  films.forEach((film, index) => stage.appendChild(createScene(film, index)));
  films.forEach(() => {
    const dot = document.createElement('span');
    dot.className = 'v3-world-progress__dot';
    progress.appendChild(dot);
  });

  const scenes = [...stage.querySelectorAll('.v3-world-scene')];
  const ensurePlaying = scene => {
    scene.querySelectorAll('video').forEach(video => {
      const promise = video.play();
      if (promise && promise.catch) promise.catch(() => {});
    });
  };
  const pauseScene = scene => scene.querySelectorAll('video').forEach(video => video.pause());

  const update = (newIndex, direction = 0) => {
    const previous = active;
    active = (newIndex + films.length) % films.length;
    scenes.forEach((scene, index) => {
      const isActive = index === active;
      scene.classList.toggle('is-active', isActive);
      scene.classList.toggle('is-leaving', index === previous && previous !== active);
      scene.setAttribute('aria-hidden', isActive ? 'false' : 'true');
      if (isActive) ensurePlaying(scene); else pauseScene(scene);
    });
    counter.textContent = `${String(active + 1).padStart(2, '0')} / ${String(films.length).padStart(2, '0')}`;
    [...progress.children].forEach((dot, index) => dot.classList.toggle('is-active', index === active));
    document.documentElement.style.setProperty('--active-accent', films[active].accent);

    if (direction) {
      stage.classList.remove('cut-left', 'cut-right');
      void stage.offsetWidth;
      stage.classList.add(direction > 0 ? 'cut-right' : 'cut-left');
    }
  };

  const goNext = () => update(active + 1, 1);
  const goPrev = () => update(active - 1, -1);
  next.addEventListener('click', goNext);
  prev.addEventListener('click', goPrev);

  stage.addEventListener('pointerdown', event => {
    startX = event.clientX;
    deltaX = 0;
    dragging = true;
    stage.setPointerCapture?.(event.pointerId);
    stage.classList.add('is-dragging');
  });
  stage.addEventListener('pointermove', event => {
    if (!dragging || startX === null) return;
    deltaX = event.clientX - startX;
  });
  const finishDrag = () => {
    if (!dragging) return;
    dragging = false;
    stage.classList.remove('is-dragging');
    if (Math.abs(deltaX) > Math.min(70, stage.clientWidth * 0.12)) {
      clickBlockedUntil = Date.now() + 260;
      deltaX < 0 ? goNext() : goPrev();
    }
    startX = null;
    deltaX = 0;
  };
  stage.addEventListener('pointerup', finishDrag);
  stage.addEventListener('pointercancel', finishDrag);
  stage.addEventListener('lostpointercapture', finishDrag);

  window.addEventListener('keydown', event => {
    if (intro?.isConnected) return;
    if (event.key === 'ArrowRight') goNext();
    if (event.key === 'ArrowLeft') goPrev();
  });

  update(0);
})();
