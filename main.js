(() => {
  gsap.registerPlugin(ScrollTrigger);
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = gsap.utils.clamp;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const P = window.PROJECTS;
  const N = P.length;
  const thumb = s => s.replace('/web/', '/web/t_');
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  document.body.classList.add('is-loading');

  /* ---------- smooth scroll (single raf loop via gsap ticker) ---------- */
  const lenis = new Lenis({ lerp: .1, smoothWheel: !reduce });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    if (a.getAttribute('href') === '#work') { e.preventDefault(); lenis.scrollTo(heroEnd * .34, { duration: 2 }); return; }
    const t = $(a.getAttribute('href'));
    if (t) { e.preventDefault(); lenis.scrollTo(t, { duration: 1.6 }); }
  }));

  /* ---------- lightbox ---------- */
  const lb = $('#lightbox'), lbImg = $('#lbImg'), lbCap = $('#lbCap');
  let lbSet = [], lbI = 0, lbCb = null;
  const lbShow = i => { lbI = (i + lbSet.length) % lbSet.length; lbImg.src = lbSet[lbI][0]; lbCap.textContent = `${lbSet[lbI][1]} · ${lbI + 1}/${lbSet.length}`; lbCb && lbCb(lbI); };
  const openLB = (set, i, cb) => { lbSet = set; lbCb = cb; lbShow(i); lb.classList.add('on'); lb.setAttribute('aria-hidden', 'false'); lenis.stop(); };
  const closeLB = () => { lb.classList.remove('on'); lb.setAttribute('aria-hidden', 'true'); lenis.start(); };
  $('#lbClose').onclick = closeLB;
  $('#lbPrev').onclick = () => lbShow(lbI - 1);
  $('#lbNext').onclick = () => lbShow(lbI + 1);
  lb.addEventListener('click', e => { if (e.target === lb) closeLB(); });
  addEventListener('keydown', e => {
    if (!lb.classList.contains('on')) return;
    if (e.key === 'Escape') closeLB(); if (e.key === 'ArrowLeft') lbShow(lbI - 1); if (e.key === 'ArrowRight') lbShow(lbI + 1);
  });

  /* ---------- project library: click a cover to open its details ---------- */
  const det = $('#detail'), dImg = $('#dImg'), dCap = $('#dCap'), dThumbs = $('#dThumbs');
  let dI = 0, dCur = 0, dTok = 0, dOpen = false;
  function dShowImg(i) {
    const p = P[dI], n = p.images.length; dCur = (i + n) % n;
    const my = ++dTok, nx = new Image(); nx.src = p.images[dCur][0]; dImg.classList.add('out');
    (nx.decode ? nx.decode() : Promise.resolve()).catch(() => {}).then(() => {
      if (my !== dTok) return;
      dImg.src = nx.src; dImg.alt = p.images[dCur][1]; dCap.textContent = `${p.images[dCur][1]} · ${dCur + 1}/${n}`; dImg.classList.remove('out');
    });
    $$('button', dThumbs).forEach((b, k) => b.classList.toggle('on', k === dCur));
  }
  function dFill(i) {
    dI = (i + N) % N; const p = P[dI];
    $('#dCount').textContent = `${p.index} / 0${N} · ${p.tag}`;
    $('#dTitle').innerHTML = `<span>${esc(p.title)}</span>`; $('#dSub').textContent = p.subtitle; $('#dSum').textContent = p.summary;
    $('#dMeta').innerHTML = p.metrics.map(m => `<div><dt>${esc(m[0])}</dt><dd>${esc(m[1])}</dd></div>`).join('');
    $('#dTags').textContent = p.stack.join(' · ');
    dThumbs.innerHTML = p.images.length > 1 ? p.images.map((im, k) => `<button aria-label="${esc(im[1])}"><img src="${thumb(im[0])}" alt=""></button>`).join('') : '';
    $$('button', dThumbs).forEach((b, k) => b.addEventListener('click', () => dShowImg(k)));
    dShowImg(0); det.scrollTop = 0;
  }
  function openDetail(i, from) {
    if (dOpen) return; dOpen = true; lenis.stop();
    dFill(i); det.classList.add('on'); det.setAttribute('aria-hidden', 'false');
    const main = $('#dMain'), r = from.getBoundingClientRect(), ttl = $('#dTitle span');
    gsap.set(det, { opacity: 0 }); gsap.set(main, { opacity: 0 });
    gsap.set('.detail__cap,.detail__thumbs,.detail__bar,.detail__text > :not(h3)', { opacity: 0, y: 26 }); gsap.set(ttl, { yPercent: 110 });
    requestAnimationFrame(() => {
      const t = main.getBoundingClientRect(), fl = document.createElement('div');
      fl.className = 'fly'; fl.innerHTML = `<img src="${thumb(P[i].images[0][0])}" alt="">`;
      Object.assign(fl.style, { width: t.width + 'px', height: t.height + 'px', left: t.left + 'px', top: t.top + 'px', transformOrigin: '0 0', borderRadius: '6px' });
      document.body.appendChild(fl);
      const tl = gsap.timeline({ defaults: { ease: 'expo.inOut' } });
      tl.to(det, { opacity: 1, duration: .6, ease: 'power2.out' }, 0)
        .fromTo(fl, { x: r.left - t.left, y: r.top - t.top, scaleX: r.width / t.width, scaleY: r.height / t.height },
          { x: 0, y: 0, scaleX: 1, scaleY: 1, borderRadius: 8, duration: 1.05 }, 0)
        .to(main, { opacity: 1, duration: .35, ease: 'none' }, .8)
        .add(() => fl.remove(), 1.15)
        .to(ttl, { yPercent: 0, duration: .9, ease: 'expo.out' }, .55)
        .to('.detail__bar,.detail__cap,.detail__thumbs,.detail__text > :not(h3)', { opacity: 1, y: 0, duration: .8, stagger: .06, ease: 'power3.out', clearProps: 'transform,opacity' }, .65);
    });
  }
  function closeDetail() {
    if (!dOpen) return; dOpen = false;
    gsap.to(det, { opacity: 0, duration: .35, onComplete: () => { det.classList.remove('on'); det.setAttribute('aria-hidden', 'true'); gsap.set(det, { clearProps: 'opacity' }); lenis.start(); } });
  }
  const swap = d => gsap.to('.detail__body', { opacity: 0, y: 16, duration: .2, onComplete: () => { dFill(dI + d); gsap.to('.detail__body', { opacity: 1, y: 0, duration: .45, ease: 'power3.out', clearProps: 'transform,opacity' }); } });
  $('#dClose').onclick = closeDetail; $('#dPrev').onclick = () => swap(-1); $('#dNext').onclick = () => swap(1);
  $('#dMain').onclick = () => openLB(P[dI].images, dCur, dShowImg);
  addEventListener('keydown', e => {
    if (!dOpen || lb.classList.contains('on')) return;
    if (e.key === 'Escape') closeDetail(); if (e.key === 'ArrowLeft') swap(-1); if (e.key === 'ArrowRight') swap(1);
  });

  /* ---------- hero: arc of project photos that expands backwards into a deep corridor ---------- */
  const world = $('#world'), copy = $('#heroCopy'), active = $('#active');
  const aIdx = $('#activeIdx'), aTitle = $('#activeTitle'), aTag = $('#activeTag');
  const wcards = P.map((p, i) => {
    const el = document.createElement('div'); el.className = 'wcard';
    el.innerHTML = `<img src="${thumb(p.images[0][0])}" alt="${esc(p.title)}" decoding="async"><span>${p.index}</span>`;
    world.appendChild(el); return el;
  });
  let A = [], B = [], TRAVEL = 0, progNow = 0, lastActive = -1;
  const intro = { t: 1 }, tilt = { x: 0, y: 0 };
  function measure() {
    const cw = clamp(150, 290, innerHeight * .31);
    world.style.setProperty('--cw', cw + 'px');
    const R = Math.max(innerWidth * .5, 540), step = 22 * Math.PI / 180, GAP = 900, XO = Math.max(cw * .8, innerWidth * .23);
    A = []; B = [];
    for (let i = 0; i < N; i++) {
      const th = (i - (N - 1) / 2) * step;
      A.push({ x: R * Math.sin(th), y: 0, z: -R * Math.cos(th) + R * .3, ry: -th * 180 / Math.PI });
      const s = i % 2 ? 1 : -1;
      B.push({ x: s * XO, y: -s * innerHeight * .035, z: -350 - i * GAP, ry: -s * 22 });
    }
    TRAVEL = 350 + (N - 1) * GAP + 1300;
  }
  const ease = t => t * t * (3 - 2 * t);
  function place() {
    const prog = progNow, e = ease(clamp(0, 1, prog / .3)), tv = clamp(0, 1, (prog - .22) / .78);
    const cam = tv * TRAVEL + intro.t * -1500;
    let best = -1, bestD = 1e9;
    for (let i = 0; i < N; i++) {
      const a = A[i], b = B[i], x = a.x + (b.x - a.x) * e, y = a.y + (b.y - a.y) * e, z = a.z + (b.z - a.z) * e, ry = a.ry + (b.ry - a.ry) * e;
      const zw = z + cam, el = wcards[i];
      const o = clamp(0, 1, (zw + 5600) / 2200) * (1 - intro.t) * (zw > 1250 ? 0 : 1);
      el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${z.toFixed(1)}px) rotateY(${ry.toFixed(2)}deg)`;
      el.style.opacity = o.toFixed(3); el.style.visibility = o < .01 ? 'hidden' : 'visible';
      const d = Math.abs(zw + 800); if (o > .05 && d < bestD) { bestD = d; best = i; }
    }
    world.style.transform = `translate3d(0,0,${cam.toFixed(1)}px) rotateY(${tilt.x.toFixed(2)}deg) rotateX(${tilt.y.toFixed(2)}deg)`;
    const showCap = clamp(0, 1, (prog - .24) / .06) * clamp(0, 1, (.97 - prog) / .04);
    active.style.opacity = showCap.toFixed(2); active.style.pointerEvents = showCap > .6 ? 'auto' : 'none';
    if (best >= 0 && best !== lastActive) {
      lastActive = best; const p = P[best];
      aIdx.textContent = `${p.index} / 0${N}`; aTitle.textContent = p.title; aTag.textContent = p.tag;
    }
  }
  measure(); place();
  const heroEl = $('#hero');
  function hitCard(x, y) {
    let best = -1, bz = -1e9;
    for (let i = 0; i < N; i++) {
      const el = wcards[i]; if (el.style.visibility === 'hidden' || +el.style.opacity < .25) continue;
      const r = el.getBoundingClientRect();
      if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom && r.width > bz) { bz = r.width; best = i; }
    }
    return best;
  }
  heroEl.addEventListener('click', e => {
    if (e.target.closest('a,button,.hero__active')) return;
    const i = hitCard(e.clientX, e.clientY); if (i >= 0) openDetail(i, wcards[i]);
  });
  heroEl.addEventListener('mousemove', e => { heroEl.classList.toggle('hero__wallhit', !e.target.closest('a,button') && hitCard(e.clientX, e.clientY) >= 0); }, { passive: true });
  active.addEventListener('click', () => lastActive >= 0 && openDetail(lastActive, wcards[lastActive]));
  if (fine && !reduce) addEventListener('mousemove', e => gsap.to(tilt, { x: (e.clientX / innerWidth - .5) * 7, y: (e.clientY / innerHeight - .5) * -4, duration: .9, ease: 'power3.out', overwrite: true, onUpdate: place }));

  /* ---------- scroll ---------- */
  const nav = $('#nav');
  let heroEnd = 1e9;
  const logo = $('#navLogo'), h1 = $('.hero__h1');
  let L = { x: 0, y: 0, k: 1 };
  function measureLogo() {
    logo.style.transform = 'none';
    const a = logo.getBoundingClientRect(), b = h1.getBoundingClientRect(), fs = parseFloat(getComputedStyle(h1).fontSize) / parseFloat(getComputedStyle(logo).fontSize);
    L = { x: b.left - a.left, y: b.top - a.top + scrollY * 0, k: fs }; logoFly();
  }
  function logoFly() {
    const q = clamp(0, 1, progNow / .1), e = 1 - Math.pow(1 - q, 3);
    logo.style.transform = `translate3d(${(L.x * (1 - e)).toFixed(1)}px,${(L.y * (1 - e)).toFixed(1)}px,0) scale(${(L.k + (1 - L.k) * e).toFixed(3)})`;
    logo.style.opacity = clamp(0, 1, (q - .25) / .5).toFixed(2);
  }
  function buildScroll() {
    const hero = ScrollTrigger.create({ trigger: '#hero', start: 'top top', end: '+=420%', pin: true, anticipatePin: 1,
      onUpdate: s => { progNow = s.progress; place(); logoFly(); const o = 1 - clamp(0, 1, progNow / .1); copy.style.opacity = o; copy.style.visibility = o < .02 ? 'hidden' : 'visible'; } });
    heroEnd = hero.end;
    lenis.on('scroll', ({ scroll, direction }) => {
      nav.classList.toggle('is-hidden', direction === 1 && scroll > heroEnd + 200 && !lb.classList.contains('on'));
      if (direction === -1) nav.classList.remove('is-hidden');
    });

    // portrait opens from a small rounded crop as it scrolls in
    gsap.fromTo('#pixel img', { clipPath: 'inset(16% 16% 16% 16% round 28px)', scale: 1.15 }, { clipPath: 'inset(0% 0% 0% 0% round 6px)', scale: 1.08, ease: 'none',
      scrollTrigger: { trigger: '#pixel', start: 'top 92%', end: 'top 35%', scrub: .6 } });

    // portrait depth: image drifts inside its frame, chips float at different speeds
    gsap.fromTo('#pixel img', { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: '#pixel', start: 'top bottom', end: 'bottom top', scrub: true } });
    [['.chip--a', -40], ['.chip--b', 70], ['.chip--c', -90]].forEach(([c, d]) => gsap.fromTo(c, { y: -d / 2 }, { y: d / 2, ease: 'none', scrollTrigger: { trigger: '#pixel', start: 'top bottom', end: 'bottom top', scrub: true } }));
    // one shared 3D language for everything below the corridor
    const P3 = { transformPerspective: 1100, transformOrigin: '50% 100%' };
    // text blocks swing up out of depth, once
    const txt = '.about__text > *, .stats dt, .contact > :not(h2), .contact__foot';
    gsap.set(txt, { opacity: 0, y: 50, z: -180, rotateX: 16, ...P3 });
    ScrollTrigger.batch(txt, { start: 'top 98%', once: true, onEnter: b => gsap.to(b, { opacity: 1, y: 0, z: 0, rotateX: 0, duration: 1.3, stagger: .09, ease: 'expo.out', overwrite: true }) });
    // headline lines fly in from the sides like the project cards
    $$('.contact h2, .stats dd').forEach((el, i) => gsap.fromTo(el, { opacity: 0, x: i % 2 ? 140 : -140, z: -700, rotateY: i % 2 ? -26 : 26, ...P3, transformOrigin: '50% 50%' },
      { opacity: 1, x: 0, z: 0, rotateY: 0, ease: 'none', scrollTrigger: { trigger: el, start: 'top 105%', end: 'top 62%', scrub: .7 } }));
    // focus rows: fly in from depth on alternating sides, then keep going toward the camera and out past the screen edge (no fade)
    $$('.focus li').forEach((li, i) => {
      const d = i % 2 ? 1 : -1;
      gsap.timeline({ scrollTrigger: { trigger: li, start: 'top bottom', end: 'bottom top', scrub: .7 } })
        .fromTo(li, { opacity: 0, x: d * 220, z: -900, rotateY: -d * 24, ...P3, transformOrigin: '50% 50%' }, { opacity: 1, x: 0, z: 0, rotateY: 0, ease: 'power2.out', duration: .4 })
        .to(li, { duration: .3 }, '>')
        .to(li, { x: d * 80, z: 520, rotateY: d * 10, ease: 'power2.in', duration: .3 });
    });
  }

  /* ---------- loader: photo arch -> fly through -> hero ---------- */
  const arch = $('#arch'), num = $('#loaderNum'), TILES = 24;
  const srcs = P.flatMap(p => p.images.slice(0, 2).map(im => thumb(im[0])));
  const tw = Math.max(44, Math.min(innerWidth * .07, 88)), AR = Math.min(innerWidth * .3, innerHeight * .5);
  arch.style.setProperty('--tw', tw + 'px');
  const tiles = Array.from({ length: TILES }, (_, k) => {
    const a = 180 + (k / (TILES - 1)) * 180, rad = a * Math.PI / 180;
    const t = document.createElement('div'); t.className = 'loader__tile'; t.innerHTML = `<img src="${srcs[k % srcs.length]}" alt="">`;
    arch.appendChild(t); gsap.set(t, { x: Math.cos(rad) * AR, y: Math.sin(rad) * AR, rotation: a + 90, scale: 0 });
    return t;
  });
  const ready = Promise.race([
    Promise.all([document.fonts ? document.fonts.ready : 0, ...srcs.slice(0, 12).map(s => { const i = new Image(); i.src = s; return i.decode ? i.decode().catch(() => {}) : 0; })]),
    new Promise(r => setTimeout(r, 3500))
  ]);

  gsap.set(['.hero__eyebrow', '.hero__h1', '.hero__tag', '.hero__sub', '.hero__btns', '.nav'], { opacity: 0, y: 24 });
  const counter = { v: 0 }, shown = new Set();
  const tl = gsap.timeline();
  tl.to(counter, { v: 100, duration: reduce ? .2 : 2, ease: 'power2.inOut', onUpdate: () => {
    const v = Math.round(counter.v); num.textContent = String(v).padStart(3, '0');
    tiles.forEach((t, k) => { if (!shown.has(k) && v >= (k + 1) / TILES * 96) { shown.add(k); gsap.to(t, { scale: 1, duration: .45, ease: 'back.out(2)' }); } });
  } });
  tl.add(() => { tl.pause(); ready.then(() => tl.resume()); });
  // morph: loader tiles travel to the exact spots of the real hero cards, then hand over
  function morph() {
    const keep = new Set(), targets = [];
    const prev = intro.t; intro.t = 0; place();
    const rects = wcards.map(c => c.getBoundingClientRect());
    intro.t = prev; place();
    wcards.forEach((c, i) => {
      const k = Math.min(TILES - 1, Math.round((i + .5) * TILES / N - .5));
      keep.add(k); targets.push([tiles[k], rects[i], c]);
    });
    const m = gsap.timeline();
    m.to('.loader__count,.loader__logo', { opacity: 0, y: -20, duration: .35, ease: 'power2.in' })
     .to('#loader', { backgroundColor: 'rgba(244,242,236,0)', duration: .5 }, '<')
     .to(tiles.filter((_, k) => !keep.has(k)), { scale: 0, opacity: 0, duration: .5, ease: 'power3.in', stagger: .015 }, '<');
    targets.forEach(([t, r, c], i) => {
      t.querySelector('img').src = c.querySelector('img').src;
      m.to(t, { x: r.left + r.width / 2 - innerWidth / 2, y: r.top + r.height / 2 - innerHeight * .62, rotation: 0, rotationY: A[i].ry, transformPerspective: 900,
        scaleX: Math.max(.01, r.width / t.offsetWidth / Math.max(.6, Math.cos(A[i].ry * Math.PI / 180))), scaleY: Math.max(.01, r.height / t.offsetHeight),
        duration: 1.25, ease: 'expo.inOut' }, .12 + i * .05);
    });
    m.add(() => { intro.t = 0; place(); }, '>-.02')
     .to('#loader', { opacity: 0, duration: .45, ease: 'power1.inOut', onComplete: () => { $('#loader').remove(); document.body.classList.remove('is-loading'); lenis.start(); } })
     .to(['.hero__eyebrow', '.hero__h1', '.hero__tag', '.hero__sub', '.hero__btns', '.nav'], { opacity: 1, y: 0, stagger: .07, duration: .9, ease: 'power3.out', clearProps: 'transform', onComplete: () => measureLogo() }, '-=1.1');
    return m;
  }
  tl.add(morph());

  buildScroll(); measureLogo();
  addEventListener('resize', () => { measure(); place(); measureLogo(); });
  addEventListener('load', () => ScrollTrigger.refresh());
  if (document.fonts) document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
