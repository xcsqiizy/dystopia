(() => {
  const films = {
    'fever-dream': {
      key: 'fever-dream', title: 'FEVER DREAM', year: '2024', runtime: '53s',
      desktop: 'assets/films/fever-full-desktop.mp4',
      mobile: 'assets/videos-new/fever-mobile.mp4',
      accent: '#c8d700', sections: 4,
      drive: 'https://drive.google.com/file/d/1Li8AGST60cs3G3BlIRa7HPs1ShAGVLnj/view?usp=share_link',
      desktopIsFull: true
    },
    'confused-struggling': {
      key: 'confused-struggling', title: 'CONFUSED, STRUGGLING', year: '2025', runtime: '1:33',
      desktop: 'assets/films/confused-full-desktop.mp4',
      mobile: 'assets/videos-new/confused-mobile.mp4',
      accent: '#b97c5b', sections: 4,
      drive: 'https://drive.google.com/file/d/11MI2NCTU2oDqX_b6KW37dR2GyscVoon3/view?usp=share_link',
      desktopIsFull: true,
      people: '<a href="https://www.instagram.com/byqualia" target="_blank" rel="noreferrer">byqualia</a> — cinematography'
    },
    'vengeance': {
      key: 'vengeance', title: 'VENGEANCE', year: '2026', runtime: '1:18',
      desktop: 'assets/videos-new/vengeance-desktop.mp4',
      mobile: 'assets/videos-new/vengeance-mobile.mp4',
      accent: '#8f2927', sections: 4,
      drive: '',
      desktopIsFull: false
    }
  };

  const params = new URLSearchParams(window.location.search);
  const slug = params.get('film') || 'fever-dream';
  const film = films[slug] || films['fever-dream'];
  const root = document.getElementById('filmRoot');
  const isMobile = window.matchMedia('(max-width: 720px)').matches;
  const filmSource = film.desktop;
  const mediaLabel = film.desktopIsFull
    ? (isMobile ? 'LANDSCAPE WEB COPY / WATCH IN HIGHER QUALITY BELOW' : 'COMPRESSED WEB COPY')
    : 'PREVIEW / FULL FILM COMING';

  document.title = `${film.title} — My Dystopia`;
  document.body.style.setProperty('--film-accent', film.accent);

  const qualityButton = film.drive ? `
    <div class="film-quality-first">
      <p>THE WEB COPY IS COMPRESSED.</p>
      <a class="quality-key" href="${film.drive}" target="_blank" rel="noreferrer">
        <span class="quality-key__face"><img src="assets/type-v4/watch-hq.png" alt="Watch in higher quality" /></span>
      </a>
    </div>` : `
    <div class="film-quality-first film-quality-first--pending">
      <p>HIGHER QUALITY LINK COMING AFTER THE FINAL EXPORT.</p>
    </div>`;

  root.innerHTML = `
    <section class="film-hero" id="filmHero">
      <div class="film-hero__ambient" aria-hidden="true">
        <video muted autoplay loop playsinline preload="auto"><source src="${filmSource}" type="video/mp4" /></video>
      </div>
      <div class="film-hero__sticky" id="filmSticky">
        <div class="film-tv" id="filmTv">
          <div class="film-tv__screen">
            <video id="mainFilmVideo" muted autoplay loop playsinline preload="auto" aria-label="${film.title} ${film.desktopIsFull && !isMobile ? 'film' : 'preview'}">
              <source src="${filmSource}" type="video/mp4" />
            </video>
            <span class="film-tv__scanlines"></span>
            <span class="film-preview-label">${mediaLabel}</span>
            <button class="film-sound-key" id="filmSoundKey" type="button" aria-label="Play with sound">
              <span class="film-sound-key__face"><img src="assets/type-v4/sound-on.png" alt="Play with sound" /></span>
            </button>
          </div>
          <img src="assets/images/green-tv.png" alt="Green television showing ${film.title}" />
        </div>
        <div class="film-hero__label">
          <span>${film.year} / ${film.runtime}</span>
          <img class="film-page-title-art film-page-title-art--light" src="assets/type/${film.key}-page-title-light.png" alt="${film.title}" />
        </div>
        <div class="film-scroll-cue" aria-hidden="true">
          <img src="assets/type-v4/scroll.png" alt="" />
          <span>⌄</span><span>⌄</span>
        </div>
      </div>
    </section>

    <section class="film-story" id="filmStory">
      ${qualityButton}
      <header class="film-story__head">
        <p>MY DYSTOPIA / WORLD / ${film.year}</p>
        <img class="film-page-title-art film-page-title-art--dark" src="assets/type/${film.key}-page-title-dark.png" alt="${film.title}" />
        <img class="film-question-art" src="assets/type/${film.key}-question.png" alt="" />
      </header>
      <div class="film-story__sections">
        ${Array.from({ length: film.sections }, (_, index) => `
          <article class="film-copy-card" style="--card-index:${index}">
            <span>${String(index + 1).padStart(2, '0')}</span>
            <img class="film-section-heading-art" src="assets/type/${film.key}-section-${index}-heading.png" alt="" />
            <img class="film-section-body-art" src="assets/type/${film.key}-section-${index}-body.png" alt="" />
          </article>`).join('')}
      </div>
      ${film.people ? `<aside class="film-people"><span>PEOPLE</span><p>${film.people}</p></aside>` : ''}
      <footer class="film-story__footer">
        ${film.drive ? `<a href="${film.drive}" target="_blank" rel="noreferrer">WATCH IN HIGHER QUALITY ↗</a>` : '<span>HIGHER QUALITY LINK COMING AFTER FINAL EXPORT.</span>'}
        <a href="worlds.html">← RETURN TO WORLD</a>
      </footer>
    </section>`;

  const videos = [...root.querySelectorAll('video')];
  videos.forEach(video => video.play().catch(() => {}));

  const mainVideo = document.getElementById('mainFilmVideo');
  const soundKey = document.getElementById('filmSoundKey');
  soundKey?.addEventListener('click', event => {
    event.stopPropagation();
    mainVideo.muted = false;
    mainVideo.currentTime = 0;
    mainVideo.play().catch(() => {});
    soundKey.classList.add('is-on');
    window.setTimeout(() => soundKey.setAttribute('hidden', ''), 260);
  });

  const hero = document.getElementById('filmHero');
  const tv = document.getElementById('filmTv');
  const ambient = document.querySelector('.film-hero__ambient');
  let ticking = false;
  const update = () => {
    ticking = false;
    const rect = hero.getBoundingClientRect();
    const distance = Math.max(1, hero.offsetHeight - window.innerHeight);
    const progress = MD.clamp(-rect.top / distance, 0, 1);
    const blur = progress * 18;
    const scale = 1 + progress * 0.25;
    tv.style.filter = `blur(${blur}px)`;
    tv.style.transform = `scale(${scale})`;
    tv.style.opacity = String(1 - progress * 0.48);
    ambient.style.filter = `blur(${12 + progress * 18}px) saturate(${0.7 - progress * 0.25})`;
    ambient.style.opacity = String(0.55 - progress * 0.25);
    document.documentElement.style.setProperty('--film-scroll', String(progress));
  };
  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }, { passive: true });
  update();
})();
