(() => {
  const intro = document.getElementById('intro');
  const signal = document.getElementById('introSignal');
  const signalVideo = document.getElementById('logoSignal');
  const signalCount = document.getElementById('signalCount');
  const copy = document.getElementById('introCopy');
  const welcome = document.getElementById('introWelcome');
  const artist = document.getElementById('introArtist');
  const title = document.getElementById('introTitle');
  const statement = document.getElementById('introStatement');
  const gate = document.getElementById('introGate');
  const gateArt = document.getElementById('introGateArt');

  let sequenceId = 0;
  let finalScreenReady = false;
  let leaving = false;

  const wait = ms => new Promise(resolve => window.setTimeout(resolve, MD.reducedMotion ? 0 : ms));

  const showGateAsEnter = () => {
    finalScreenReady = true;
    gate.dataset.mode = 'enter';
    gate.setAttribute('aria-label', 'Enter My Dystopia');
    gateArt.src = 'assets/type-v4/enter.png';
    gateArt.alt = 'ENTER';
    gate.classList.add('is-enter');
  };

  const revealAllCopy = () => {
    signal.classList.add('intro__signal--off');
    copy.classList.add('intro__copy--visible');
    [welcome, artist, title, statement].forEach(el => {
      el.classList.remove('is-typing');
      el.classList.add('is-complete');
    });
    showGateAsEnter();
  };

  const finishIntro = () => {
    if (leaving) return;
    leaving = true;
    document.body.classList.remove('intro-locked');
    intro.classList.add('intro--gone');
    window.setTimeout(() => intro.remove(), MD.reducedMotion ? 0 : 520);
  };

  const playSignalFiveTimes = token => new Promise(resolve => {
    if (!signalVideo || MD.reducedMotion) return resolve();
    let plays = 0;
    const cleanup = () => signalVideo.removeEventListener('ended', onEnded);
    const onEnded = () => {
      if (token !== sequenceId) {
        cleanup();
        resolve();
        return;
      }
      if (plays < 5) playAgain();
      else {
        cleanup();
        resolve();
      }
    };
    const playAgain = () => {
      plays += 1;
      signalCount.textContent = `${String(plays).padStart(2, '0')} / 05`;
      signalVideo.currentTime = 0;
      signalVideo.playbackRate = 1;
      const result = signalVideo.play();
      if (result && typeof result.catch === 'function') result.catch(() => resolve());
    };
    signalVideo.addEventListener('ended', onEnded);
    playAgain();
  });

  const revealType = (el, duration, steps, token) => new Promise(resolve => {
    if (!el || token !== sequenceId) return resolve();
    el.style.setProperty('--type-duration', `${duration}ms`);
    el.style.setProperty('--type-steps', String(steps));
    void el.offsetWidth;
    el.classList.add('is-typing');
    window.setTimeout(() => {
      if (token === sequenceId) el.classList.add('is-complete');
      resolve();
    }, MD.reducedMotion ? 0 : duration + 45);
  });

  const runIntro = async () => {
    const token = ++sequenceId;
    await playSignalFiveTimes(token);
    if (token !== sequenceId) return;

    signal.classList.add('intro__signal--off');
    await wait(220);
    if (token !== sequenceId) return;
    copy.classList.add('intro__copy--visible');

    await revealType(welcome, 1700, 24, token);
    await wait(1200);
    await revealType(artist, 820, 8, token);
    await wait(1200);
    await revealType(title, 900, 11, token);
    await wait(650);
    await revealType(statement, 3500, 112, token);
    await wait(650);
    if (token === sequenceId) showGateAsEnter();
  };

  gate.addEventListener('click', () => {
    if (finalScreenReady) {
      finishIntro();
      return;
    }
    sequenceId += 1;
    signalVideo?.pause();
    revealAllCopy();
  });

  if (new URLSearchParams(window.location.search).get('skipIntro') === '1') {
    revealAllCopy();
  } else {
    runIntro();
  }
})();
