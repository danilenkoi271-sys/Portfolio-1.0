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

  /* ---------- projects list ---------- */
  const list = $('#list');
  P.forEach(p => {
    const n = p.images.length;
    const el = document.createElement('article');
    el.className = 'proj'; el.id = p.id;
    el.innerHTML = `
      <div class="proj__media">
        <div class="proj__main"><img src="${p.images[0][0]}" alt="${esc(p.images[0][1])}" loading="lazy" decoding="async"></div>
        <p class="proj__cap">${esc(p.images[0][1])} · 1/${n}</p>
        ${n > 1 ? `<div class="proj__thumbs">${p.images.map((im, i) => `<button class="${i ? '' : 'on'}" aria-label="${esc(im[1])}"><img src="${thumb(im[0])}" alt="" loading="lazy" decoding="async"></button>`).join('')}</div>` : ''}
      </div>
      <div class="proj__text">
        <span class="proj__idx">${p.index}</span>
        <h3>${esc(p.title)}</h3>
        <p class="proj__sub">${esc(p.subtitle)}</p>
        <p class="proj__sum">${esc(p.summary)}</p>
        ${p.note ? `<p class="proj__note">${esc(p.note)}</p>` : ''}
        <dl class="proj__meta">${p.metrics.map(m => `<div><dt>${esc(m[0])}</dt><dd>${esc(m[1])}</dd></div>`).join('')}</dl>
        <p class="proj__tags">${p.stack.map(esc).join(' · ')}</p>
      </div>`;
    list.appendChild(el);

    const img = $('.proj__main img', el), cap = $('.proj__cap', el), btns = $$('.proj__thumbs button', el);
    let cur = 0, token = 0;
    const show = i => {
      cur = (i + n) % n; const my = ++token, next = new Image(); next.src = p.images[cur][0];
      img.classList.add('out');
      (next.decode ? next.decode() : Promise.resolve()).catch(() => {}).then(() => {
        if (my !== token) return;
        img.src = next.src; img.alt = p.images[cur][1]; cap.textContent = `${p.images[cur][1]} · ${cur + 1}/${n}`; img.classList.remove('out');
      });
      btns.forEach((b, k) => b.classList.toggle('on', k === cur));
    };
    btns.forEach((b, i) => b.addEventListener('click', () => show(i)));
    $('.proj__main', el).addEventListener('click', () => openLB(p.images, cur, show));
  });

  /* ---------- hero: arc of project photos that expands backwards into a deep corridor ---------- */
  const world = $('#world'), copy = $('#heroCopy'), active = $('#active');
  const aIdx = $('#activeIdx'), aTitle = $('#activeTitle'), aTag = $('#activeTag');
  const wcards = P.map(p => {
    const el = document.createElement('div'); el.className = 'wcard';
    el.innerHTML = `<img src="${thumb(p.images[0][0])}" alt="${esc(p.title)}" decoding="async"><span>${p.index}</span>`;
    el.addEventListener('click', () => lenis.scrollTo('#' + p.id, { duration: 1.8 }));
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
      const o = clamp(0, 1, (zw + 5600) / 2200) * clamp(0, 1, (450 - zw) / 500) * (1 - intro.t);
      el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${z.toFixed(1)}px) rotateY(${ry.toFixed(2)}deg)`;
      el.style.opacity = o.toFixed(3); el.style.visibility = o < .01 ? 'hidden' : 'visible';
      const d = Math.abs(zw + 800); if (o > .05 && d < bestD) { bestD = d; best = i; }
    }
    world.style.transform = `translate3d(0,0,${cam.toFixed(1)}px) rotateY(${tilt.x.toFixed(2)}deg) rotateX(${tilt.y.toFixed(2)}deg)`;
    const showCap = clamp(0, 1, (prog - .24) / .06) * clamp(0, 1, (.97 - prog) / .04);
    active.style.opacity = showCap.toFixed(2);
    if (best >= 0 && best !== lastActive) {
      lastActive = best; const p = P[best];
      aIdx.textContent = `${p.index} / 0${N}`; aTitle.textContent = p.title; aTag.textContent = p.tag;
    }
  }
  measure(); place();
  if (fine && !reduce) addEventListener('mousemove', e => gsap.to(tilt, { x: (e.clientX / innerWidth - .5) * 7, y: (e.clientY / innerHeight - .5) * -4, duration: .9, ease: 'power3.out', overwrite: true, onUpdate: place }));

  /* ---------- pixel-mosaic portrait ---------- */
  const pxWrap = $('#pixel'), pxCv = $('#pxCanvas'), pxCtx = pxCv.getContext('2d'), pxImg = new Image(), tmp = document.createElement('canvas'), tctx = tmp.getContext('2d');
  const STEPS = [96, 64, 46, 34, 26, 20, 15, 11, 8, 6];
  let cs = STEPS[0], pxReady = false;
  function pxDraw() {
    if (!pxReady || !pxCv.width) return;
    const W = pxCv.width, H = pxCv.height, cell = Math.max(2, cs * (W / pxWrap.clientWidth));
    const sw = Math.max(2, Math.round(W / cell)), sh = Math.max(2, Math.round(H / cell));
    tmp.width = sw; tmp.height = sh;
    const ar = W / H, sh0 = pxImg.naturalHeight, sw0 = Math.min(pxImg.naturalWidth, sh0 * ar), sx0 = Math.min(pxImg.naturalWidth - sw0, Math.max(0, pxImg.naturalWidth * .43 - sw0 / 2));
    tctx.drawImage(pxImg, sx0, 0, sw0, sh0, 0, 0, sw, sh);
    pxCtx.imageSmoothingEnabled = false; pxCtx.drawImage(tmp, 0, 0, sw, sh, 0, 0, W, H);
  }
  function pxResize() { const dpr = Math.min(devicePixelRatio || 1, 1.5); pxCv.width = pxWrap.clientWidth * dpr; pxCv.height = pxWrap.clientHeight * dpr; pxDraw(); }
  pxImg.onload = () => { pxReady = true; pxResize(); }; pxImg.src = 'assets/web/portrait.webp';
  const lens = { r: 0 }, setLens = () => pxWrap.style.setProperty('--r', lens.r + 'px');
  if (fine) {
    pxWrap.addEventListener('mousemove', e => { const r = pxWrap.getBoundingClientRect(); pxWrap.style.setProperty('--mx', (e.clientX - r.left) + 'px'); pxWrap.style.setProperty('--my', (e.clientY - r.top) + 'px'); });
    pxWrap.addEventListener('mouseenter', () => gsap.to(lens, { r: Math.max(110, pxWrap.clientWidth * .32), duration: .5, ease: 'power3.out', onUpdate: setLens }));
    pxWrap.addEventListener('mouseleave', () => gsap.to(lens, { r: 0, duration: .6, ease: 'power3.out', onUpdate: setLens }));
  } else {
    pxWrap.addEventListener('click', () => gsap.to(lens, { r: lens.r ? 0 : pxWrap.clientWidth, duration: .8, ease: 'power3.out', onUpdate: setLens }));
  }

  /* ---------- scroll ---------- */
  const nav = $('#nav');
  let heroEnd = 1e9;
  function buildScroll() {
    const hero = ScrollTrigger.create({ trigger: '#hero', start: 'top top', end: '+=420%', pin: true, anticipatePin: 1,
      onUpdate: s => { progNow = s.progress; place(); const o = 1 - clamp(0, 1, progNow / .1); copy.style.opacity = o; copy.style.visibility = o < .02 ? 'hidden' : 'visible'; } });
    heroEnd = hero.end;
    lenis.on('scroll', ({ scroll, direction }) => {
      nav.classList.toggle('is-hidden', direction === 1 && scroll > heroEnd + 200 && !lb.classList.contains('on'));
      if (direction === -1) nav.classList.remove('is-hidden');
    });

    // portrait resolves from big pixels to detail as it scrolls in
    ScrollTrigger.create({ trigger: '#pixel', start: 'top 85%', end: 'top 20%', onUpdate: s => {
      const i = Math.min(STEPS.length - 1, Math.floor(s.progress * STEPS.length));
      if (STEPS[i] !== cs) { cs = STEPS[i]; pxDraw(); }
    } });

    // simple reveals, batched
    const sel = '.about__text > *, .focus li, .stats > div, .projects__head > *, .proj__text > *, .contact > *';
    gsap.set(sel, { opacity: 0, y: 32 });
    ScrollTrigger.batch(sel, { start: 'top 92%', once: true, onEnter: b => gsap.to(b, { opacity: 1, y: 0, duration: .8, stagger: .07, ease: 'power3.out', overwrite: true }) });

    // projects arrive in 3D: tilted back, then swing up to face you
    $$('.proj__media').forEach(m => gsap.fromTo(m, { rotateX: 22, y: 90, opacity: 0, clipPath: 'inset(14% 14% 14% 14% round 18px)', transformPerspective: 1400, transformOrigin: '50% 100%' },
      { rotateX: 0, y: 0, opacity: 1, clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 1.4, ease: 'power3.out', clearProps: 'transform,opacity,clipPath', scrollTrigger: { trigger: m.parentElement, start: 'top 82%', once: true } }));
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
      m.to(t, { x: r.left + r.width / 2 - innerWidth / 2, y: r.top + r.height / 2 - innerHeight * .62, rotation: 0,
        scaleX: Math.max(.01, r.width / t.offsetWidth), scaleY: Math.max(.01, r.height / t.offsetHeight),
        duration: 1.25, ease: 'expo.inOut' }, .12 + i * .05);
    });
    m.add(() => { intro.t = 0; place(); }, '>-.02')
     .to('#loader', { opacity: 0, duration: .2, onComplete: () => { $('#loader').remove(); document.body.classList.remove('is-loading'); lenis.start(); } })
     .to(['.hero__eyebrow', '.hero__h1', '.hero__tag', '.hero__sub', '.hero__btns', '.nav'], { opacity: 1, y: 0, stagger: .07, duration: .9, ease: 'power3.out', clearProps: 'transform' }, '-=1.1');
    return m;
  }
  tl.add(morph());

  buildScroll();
  addEventListener('resize', () => { measure(); place(); pxResize(); });
  addEventListener('load', () => ScrollTrigger.refresh());
  if (document.fonts) document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
