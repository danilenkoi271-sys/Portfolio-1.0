(() => {
  gsap.registerPlugin(ScrollTrigger);
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = gsap.utils.clamp;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const P = window.PROJECTS;
  document.body.classList.add('is-loading');

  /* ---------- smooth scroll ---------- */
  const lenis = new Lenis({ duration: 1.25, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: !reduce });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const t = $(a.getAttribute('href'));
    if (t) { e.preventDefault(); lenis.scrollTo(t, { duration: 2.2 }); }
  }));
  $('#toTop').addEventListener('click', () => lenis.scrollTo(0, { duration: 2.8 }));

  /* ---------- helpers ---------- */
  function splitWords(el) {
    const words = el.textContent.trim().split(/\s+/); el.textContent = '';
    return words.map(w => { const s = document.createElement('span'); s.className = 'w'; s.textContent = w; el.appendChild(s); el.appendChild(document.createTextNode(' ')); return s; });
  }
  // split into chars, keeping child elements (e.g. <em>) and allowing normal line wrapping
  function splitDeep(el) {
    const out = [];
    [...el.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(tok => {
          if (!tok) return;
          if (/^\s+$/.test(tok)) { frag.appendChild(document.createTextNode(' ')); return; }
          const w = document.createElement('span'); w.style.cssText = 'display:inline-block;white-space:nowrap';
          [...tok].forEach(c => { const s = document.createElement('span'); s.className = 'ch'; s.textContent = c; w.appendChild(s); out.push(s); });
          frag.appendChild(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) out.push(...splitDeep(n));
    });
    return out;
  }

  /* ---------- project cards (light section) ---------- */
  const stack = $('#stack');
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  P.forEach(p => {
    const card = document.createElement('article');
    card.className = 'card'; card.id = p.id;
    card.innerHTML = `
      <div class="card__in">
        <div class="card__ghost" aria-hidden="true">${p.index}</div>
        <div class="card__info">
          <div class="card__tag mono"><span>${p.index}</span><b>${esc(p.tag)}</b></div>
          <h3 class="card__title">${esc(p.title)}</h3>
          <p class="card__sub">${esc(p.subtitle)}</p>
          <p class="card__sum">${esc(p.summary)}</p>
          ${p.note ? `<p class="card__note">${esc(p.note)}</p>` : ''}
          <dl class="metrics">${p.metrics.map(m => `<div><dt>${esc(m[0])}</dt><dd>${esc(m[1])}</dd></div>`).join('')}</dl>
          <ul class="chips">${p.stack.map(s => `<li>${esc(s)}</li>`).join('')}</ul>
        </div>
        <div class="card__gal">
          <div class="gal__main" data-cursor="view"><img src="${p.images[0][0]}" alt="${esc(p.images[0][1])}" loading="lazy"><span class="gal__cap mono">${esc(p.images[0][1])} · 1/${p.images.length}</span></div>
          ${p.images.length > 1 ? `<div class="gal__thumbs">${p.images.map((im, i) => `<button class="${i ? '' : 'on'}" aria-label="${esc(im[1])}" data-cursor="hover"><img src="${im[0]}" alt="" loading="lazy"></button>`).join('')}</div>` : ''}
        </div>
        <div class="card__shade"></div>
      </div>`;
    stack.appendChild(card);

    let cur = 0;
    const main = $('.gal__main img', card), cap = $('.gal__cap', card), thumbs = $$('.gal__thumbs button', card);
    const show = i => {
      cur = (i + p.images.length) % p.images.length;
      main.classList.add('is-out');
      setTimeout(() => {
        main.src = p.images[cur][0]; main.alt = p.images[cur][1];
        cap.textContent = `${p.images[cur][1]} · ${cur + 1}/${p.images.length}`;
        main.onload = () => main.classList.remove('is-out');
        setTimeout(() => main.classList.remove('is-out'), 250);
      }, 220);
      thumbs.forEach((t, k) => t.classList.toggle('on', k === cur));
    };
    thumbs.forEach((t, i) => t.addEventListener('click', e => { e.stopPropagation(); show(i); }));
    $('.gal__main', card).addEventListener('click', () => openLB(p.images, cur, i => show(i)));
    if (fine) {
      const gm = $('.gal__main', card);
      gm.addEventListener('mousemove', e => {
        const r = gm.getBoundingClientRect();
        gsap.to(main, { x: ((e.clientX - r.left) / r.width - .5) * -18, y: ((e.clientY - r.top) / r.height - .5) * -18, duration: .8, ease: 'power3.out' });
      });
      gm.addEventListener('mouseleave', () => gsap.to(main, { x: 0, y: 0, duration: .8 }));
    }
  });

  /* ---------- lightbox ---------- */
  const lb = $('#lightbox'), lbImg = $('#lbImg'), lbCap = $('#lbCap');
  let lbSet = [], lbI = 0, lbCb = null;
  function lbShow(i) { lbI = (i + lbSet.length) % lbSet.length; lbImg.src = lbSet[lbI][0]; lbCap.textContent = `${lbSet[lbI][1]} · ${lbI + 1}/${lbSet.length}`; lbCb && lbCb(lbI); }
  function openLB(set, i, cb) { lbSet = set; lbCb = cb; lbShow(i); lb.classList.add('on'); lb.setAttribute('aria-hidden', 'false'); lenis.stop(); }
  function closeLB() { lb.classList.remove('on'); lb.setAttribute('aria-hidden', 'true'); lenis.start(); }
  $('#lbClose').onclick = closeLB;
  $('#lbPrev').onclick = () => lbShow(lbI - 1);
  $('#lbNext').onclick = () => lbShow(lbI + 1);
  lb.addEventListener('click', e => { if (e.target === lb) closeLB(); });
  addEventListener('keydown', e => {
    if (!lb.classList.contains('on')) return;
    if (e.key === 'Escape') closeLB(); if (e.key === 'ArrowLeft') lbShow(lbI - 1); if (e.key === 'ArrowRight') lbShow(lbI + 1);
  });

  /* ---------- cursor / magnetic / scramble ---------- */
  if (fine) {
    const cur = $('#cursor'), dot = $('#cursorDot'), lab = $('#cursorLabel');
    const cx = gsap.quickTo(cur, 'x', { duration: .45, ease: 'power3' }), cy = gsap.quickTo(cur, 'y', { duration: .45, ease: 'power3' });
    const dx = gsap.quickTo(dot, 'x', { duration: .08 }), dy = gsap.quickTo(dot, 'y', { duration: .08 });
    addEventListener('mousemove', e => { cx(e.clientX); cy(e.clientY); dx(e.clientX); dy(e.clientY); });
    document.addEventListener('mouseover', e => {
      const t = e.target.closest('[data-cursor]');
      cur.classList.remove('is-hover', 'is-label'); lab.textContent = '';
      if (!t) return;
      if (t.dataset.cursor === 'view') { cur.classList.add('is-label'); lab.textContent = 'Expand'; }
      else cur.classList.add('is-hover');
    });
    $$('.magnetic').forEach(el => {
      const sx = gsap.quickTo(el, 'x', { duration: .6, ease: 'elastic.out(1,.5)' }), sy = gsap.quickTo(el, 'y', { duration: .6, ease: 'elastic.out(1,.5)' });
      el.addEventListener('mousemove', e => { const r = el.getBoundingClientRect(); sx((e.clientX - r.left - r.width / 2) * .3); sy((e.clientY - r.top - r.height / 2) * .4); });
      el.addEventListener('mouseleave', () => { sx(0); sy(0); });
    });
  }
  const GL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>—+*';
  function scramble(el) {
    const orig = el.dataset.orig || (el.dataset.orig = el.textContent); let f = 0;
    clearInterval(el._t);
    el._t = setInterval(() => {
      el.textContent = [...orig].map((c, i) => c === ' ' || i < f / 2 ? c : GL[Math.floor(Math.random() * GL.length)]).join('');
      if (++f > orig.length * 2) { clearInterval(el._t); el.textContent = orig; }
    }, 28);
  }
  if (!reduce) $$('.btn span, .nav__cta, .contact__links a, .contact__foot button').forEach(el => el.addEventListener('mouseenter', () => scramble(el)));

  /* ---------- starfield factory ---------- */
  const starLayers = [];
  function makeStars(cv, withMouse) {
    const ctx = cv.getContext('2d'), L = { cv, ctx, stars: [], visible: true, withMouse, pmx: 0, pmy: 0 };
    L.resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      L.W = cv.clientWidth; L.H = cv.clientHeight; cv.width = L.W * dpr; cv.height = L.H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      L.stars = Array.from({ length: Math.round(Math.min(L.W * L.H / 5000, 420)) }, () => ({ x: (Math.random() - .5) * L.W * 2, y: (Math.random() - .5) * L.H * 2, z: Math.random() * L.W, c: Math.random() < .12 ? '#ff6a3a' : Math.random() < .2 ? '#9ff0ff' : '#ffffff' }));
    };
    L.resize(); starLayers.push(L); return L;
  }
  let mx = 0, my = 0, warp = 0, warpBase = 0;
  addEventListener('mousemove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
  const starsHero = makeStars($('#stars'), true), starsEnd = makeStars($('#stars2'), false);
  function drawStars() {
    for (const L of starLayers) {
      if (!L.visible) continue;
      const { ctx, W, H } = L;
      L.pmx += (mx - L.pmx) * .05; L.pmy += (my - L.pmy) * .05;
      ctx.clearRect(0, 0, W, H);
      const base = L === starsHero ? Math.max(warp, warpBase) : warp * .6;
      const speed = (L === starsHero ? 1.2 : .5) + base * 46;
      for (const s of L.stars) {
        s.z -= speed; if (s.z < 1) { s.z = W; s.x = (Math.random() - .5) * W * 2; s.y = (Math.random() - .5) * H * 2; }
        const ox = L.withMouse ? L.pmx * 160 : 0, oy = L.withMouse ? L.pmy * 160 : 0;
        const k = 260 / s.z, x = W / 2 + (s.x - ox) * k, y = H / 2 + (s.y - oy) * k;
        const px = 260 / (s.z + speed * 2.2 + 2), x0 = W / 2 + (s.x - ox) * px, y0 = H / 2 + (s.y - oy) * px;
        ctx.strokeStyle = s.c; ctx.globalAlpha = Math.min(1, (1 - s.z / W) * 1.6); ctx.lineWidth = Math.max(.5, k * 1.2);
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    requestAnimationFrame(drawStars);
  }
  if (!reduce) drawStars();
  lenis.on('scroll', ({ velocity }) => { warp = clamp(0, 1, Math.abs(velocity) / 40); });
  gsap.ticker.add(() => { warp *= .93; });
  addEventListener('resize', () => { starLayers.forEach(l => l.resize()); });

  /* ---------- procedural sunset clouds ---------- */
  function makeCloud(cv, w, h, seed, o) {
    cv.width = w; cv.height = h; const ctx = cv.getContext('2d'), img = ctx.createImageData(w, h), d = img.data;
    const hash = (x, y) => { let n = (x * 374761393 + y * 668265263 + seed * 1442695041) | 0; n = (n ^ (n >>> 13)) * 1274126177 | 0; return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
    const sm = t => t * t * (3 - 2 * t);
    const vn = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = sm(x - xi), yf = sm(y - yi), a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), e = hash(xi + 1, yi + 1); return a + (b - a) * xf + (c - a) * yf + (a - b - c + e) * xf * yf; };
    const fbm = (x, y) => { let s = 0, a = .5, f = 1; for (let i = 0; i < 5; i++) { s += a * vn(x * f, y * f); f *= 2.03; a *= .5; } return s; };
    const mix = (a, b, t) => a + (b - a) * t;
    const SH = [116, 104, 196], MD = [255, 168, 150], LT = [255, 238, 204];
    for (let y = 0; y < h; y++) {
      const env = Math.pow(y / h, o.pow);
      for (let x = 0; x < w; x++) {
        const nx = x / w * o.sx, ny = y / h * o.sy;
        const dens = fbm(nx, ny) * .9 + env * .7 - o.cut;
        const a = dens <= 0 ? 0 : Math.min(1, dens / .2);
        const i = (y * w + x) * 4;
        if (!a) { d[i + 3] = 0; continue; }
        const dens2 = fbm(nx - .05, ny - .07) * .9 + env * .7 - o.cut;
        const lit = clamp(0, 1, (dens - dens2) * 10 + .55);
        const t = lit < .5 ? lit * 2 : (lit - .5) * 2, A = lit < .5 ? SH : MD, B = lit < .5 ? MD : LT;
        d[i] = mix(A[0], B[0], t); d[i + 1] = mix(A[1], B[1], t); d[i + 2] = mix(A[2], B[2], t); d[i + 3] = a * 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  makeCloud($('#cloudFar'), 640, 260, 7, { sx: 4.2, sy: 2.2, pow: 1.4, cut: .48 });
  makeCloud($('#cloudNear'), 720, 300, 21, { sx: 3.2, sy: 2, pow: 1.1, cut: .46 });

  /* ---------- 3D curved photo wall ---------- */
  const deck = [];
  P.forEach((p, pi) => p.images.slice(0, 2).forEach(im => deck.push({ src: im[0], cap: im[1], pi })));
  const N = deck.length, STEP = 360 / N;
  const ring = $('#ring'), wallEls = deck.map((c, i) => {
    const el = document.createElement('div'); el.className = 'wcard'; el.dataset.cursor = 'view';
    el.innerHTML = `<img src="${c.src}" alt="${esc(c.cap)}"><span>${P[c.pi].index}</span>`;
    el.addEventListener('click', () => lenis.scrollTo('#' + P[c.pi].id, { duration: 2.6 }));
    ring.appendChild(el); return el;
  });
  let R = 800, D = 320;
  function layoutWall() {
    const cw = Math.max(150, Math.min(innerHeight * .34, 340));
    R = Math.max(innerWidth * .46, 600); D = R * .55;
    wallEls.forEach((el, i) => { el.style.setProperty('--cw', cw + 'px'); el.style.transform = `rotateY(${i * STEP}deg) translateZ(${-R}px)`; });
    gsap.set(ring, { z: -D });
  }
  layoutWall(); addEventListener('resize', layoutWall);
  const st = { rot: 0, intro: 0, mx: 0, my: 0 };
  if (fine) addEventListener('mousemove', e => gsap.to(st, { mx: (e.clientX / innerWidth - .5) * 18, my: (e.clientY / innerHeight - .5) * -9, duration: 1.4, ease: 'power3.out', overwrite: 'auto' }));
  const aIdx = $('#activeIdx'), aTitle = $('#activeTitle'), aTag = $('#activeTag');
  let lastActive = -1;
  gsap.ticker.add(() => {
    const total = st.rot + st.intro + st.mx;
    gsap.set(ring, { rotationY: total, rotationX: st.my });
    wallEls.forEach((el, i) => {
      const ang = ((((i * STEP + total) % 360) + 540) % 360) - 180, d = Math.abs(ang);
      el.style.opacity = d > 100 ? 0 : clamp(0, 1, 1 - (d - 45) / 55);
    });
    const idx = ((Math.round(-(st.rot + st.intro) / STEP) % N) + N) % N;
    if (idx !== lastActive) {
      lastActive = idx; const c = deck[idx], p = P[c.pi];
      aIdx.textContent = `${String(idx + 1).padStart(2, '0')} / ${N}`; aTitle.textContent = p.title; aTag.textContent = p.tag;
    }
  });

  /* ---------- pixel-mosaic portrait ---------- */
  const pxWrap = $('#pixel'), pxCv = $('#pxCanvas'), pxCtx = pxCv.getContext('2d'), pxImg = new Image(), tmp = document.createElement('canvas'), tctx = tmp.getContext('2d');
  const px = { cs: 90 };
  let pxReady = false;
  function pxResize() { const dpr = Math.min(devicePixelRatio || 1, 1.5); pxCv.width = pxWrap.clientWidth * dpr; pxCv.height = pxWrap.clientHeight * dpr; pxDraw(); }
  function pxDraw() {
    if (!pxReady || !pxCv.width) return;
    const W = pxCv.width, H = pxCv.height, cell = Math.max(2, px.cs * (W / pxWrap.clientWidth));
    const sw = Math.max(2, Math.round(W / cell)), sh = Math.max(2, Math.round(H / cell));
    tmp.width = sw; tmp.height = sh;
    const ar = W / H, sh0 = pxImg.naturalHeight, sw0 = sh0 * ar, sx0 = Math.min(pxImg.naturalWidth - sw0, Math.max(0, pxImg.naturalWidth * .43 - sw0 / 2));
    tctx.imageSmoothingEnabled = true; tctx.drawImage(pxImg, sx0, 0, sw0, sh0, 0, 0, sw, sh);
    pxCtx.imageSmoothingEnabled = false; pxCtx.clearRect(0, 0, W, H); pxCtx.drawImage(tmp, 0, 0, sw, sh, 0, 0, W, H);
    // cell grid lines
    pxCtx.strokeStyle = 'rgba(0,0,0,.28)'; pxCtx.lineWidth = 1; pxCtx.beginPath();
    for (let x = 0; x <= sw; x++) { const X = x * W / sw; pxCtx.moveTo(X, 0); pxCtx.lineTo(X, H); }
    for (let y = 0; y <= sh; y++) { const Y = y * H / sh; pxCtx.moveTo(0, Y); pxCtx.lineTo(W, Y); }
    pxCtx.stroke();
  }
  pxImg.onload = () => { pxReady = true; pxResize(); }; pxImg.src = 'assets/portrait.jpeg';
  addEventListener('resize', pxResize);
  const lens = { r: 0 };
  function setLens() { pxWrap.style.setProperty('--r', lens.r + 'px'); }
  pxWrap.addEventListener('mousemove', e => { const r = pxWrap.getBoundingClientRect(); pxWrap.style.setProperty('--mx', (e.clientX - r.left) + 'px'); pxWrap.style.setProperty('--my', (e.clientY - r.top) + 'px'); });
  pxWrap.addEventListener('mouseenter', () => gsap.to(lens, { r: Math.max(120, pxWrap.clientWidth * .34), duration: .7, ease: 'expo.out', onUpdate: setLens }));
  pxWrap.addEventListener('mouseleave', () => gsap.to(lens, { r: 0, duration: .9, ease: 'expo.out', onUpdate: setLens }));
  pxWrap.addEventListener('touchstart', () => gsap.to(lens, { r: pxWrap.clientWidth * .8, duration: 1, onUpdate: setLens }), { passive: true });

  /* ---------- warped wireframe grid ---------- */
  const gcv = $('#grid'), gctx = gcv.getContext('2d');
  let gw = 0, gh = 0, gOn = false, gk = .5, gkT = .5, gmx = .5, gmy = .5;
  function gResize() { const s = $('#about'); gw = gcv.width = s.clientWidth; gh = gcv.height = s.clientHeight; }
  gResize(); addEventListener('resize', gResize);
  function drawGrid() {
    if (gOn) {
      gk += (gkT - gk) * .06; gkT += (.55 - gkT) * .04;
      gmx += ((.5 + mx * .35) - gmx) * .05; gmy += ((.35 + my * .2) - gmy) * .05;
      gctx.clearRect(0, 0, gw, gh);
      gctx.strokeStyle = 'rgba(255,255,255,.16)'; gctx.lineWidth = 1; gctx.beginPath();
      const cx = gw * gmx, cy = gh * gmy, sc = Math.max(gw, gh) * .62, cols = 24, rows = 16, seg = 30, x0 = -.35 * gw, x1 = 1.35 * gw, y0 = -.35 * gh, y1 = 1.35 * gh;
      const pt = (x, y) => { const u = (x - cx) / sc, v = (y - cy) / sc, f = 1 / (1 + gk * (u * u + v * v)); return [cx + u * f * sc * 1.25, cy + v * f * sc * 1.25]; };
      for (let i = 0; i <= cols; i++) { const x = x0 + (x1 - x0) * i / cols; for (let j = 0; j <= seg; j++) { const [X, Y] = pt(x, y0 + (y1 - y0) * j / seg); j ? gctx.lineTo(X, Y) : gctx.moveTo(X, Y); } }
      for (let i = 0; i <= rows; i++) { const y = y0 + (y1 - y0) * i / rows; for (let j = 0; j <= seg; j++) { const [X, Y] = pt(x0 + (x1 - x0) * j / seg, y); j ? gctx.lineTo(X, Y) : gctx.moveTo(X, Y); } }
      gctx.stroke();
    }
    requestAnimationFrame(drawGrid);
  }
  if (!reduce) drawGrid();
  lenis.on('scroll', ({ velocity }) => { gkT = Math.max(gkT, .55 + Math.min(Math.abs(velocity), 40) * .06); });

  /* ---------- nav / progress / altitude ---------- */
  const nav = $('#nav'), bar = $('#progressBar'), alt = $('#altNum');
  lenis.on('scroll', ({ scroll, limit, direction }) => {
    const p = limit ? scroll / limit : 0;
    bar.style.transform = `scaleX(${p})`;
    alt.textContent = String(Math.round(p * 12000)).padStart(4, '0');
    nav.classList.toggle('is-hidden', direction === 1 && scroll > innerHeight * 4.6 && !lb.classList.contains('on'));
    if (direction === -1) nav.classList.remove('is-hidden');
  });

  /* ---------- scroll choreography ---------- */
  function buildScroll() {
    // HERO: pinned ascent — wall rotates, sky darkens to space, camera flies through
    const hs = { trigger: '#hero', start: 'top top', end: '+=460%', pin: true, scrub: .8, anticipatePin: 1,
      onUpdate: self => { warpBase = Math.max(0, Math.sin(clamp(0, 1, (self.progress - .55) / .45) * Math.PI)) * .9; },
      onToggle: self => { starsHero.visible = self.isActive || self.progress === 0; } };
    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: hs });
    tl.to(st, { rot: -STEP * (N - 1), duration: 1 }, 0)
      .to('#heroCopy', { opacity: 0, y: -80, duration: .1 }, 0)
      .to('.hero__status,.hero__scroll', { opacity: 0, duration: .08 }, 0)
      .to('#active', { opacity: 1, duration: .08 }, .08)
      .to('.sky__sunset', { opacity: 0, duration: .5 }, .06)
      .to('.cloud--far', { yPercent: 40, opacity: 0, duration: .5 }, 0)
      .to('.cloud--near', { yPercent: 55, opacity: 0, duration: .42 }, 0)
      .to('#ring', { z: 1500, duration: .16, ease: 'power2.in' }, .84)
      .to('#wall', { opacity: 0, duration: .08 }, .92)
      .to('#active', { opacity: 0, duration: .06 }, .85);

    // ABOUT
    $$('.sec-head i').forEach(l => gsap.from(l, { scaleX: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: l, start: 'top 92%' } }));
    ScrollTrigger.create({ trigger: '#about', start: 'top bottom', end: 'bottom top', onToggle: s => gOn = s.isActive });
    $$('.about__name .ln__in').forEach((l, i) => gsap.from(l, { yPercent: 115, duration: 1.4, delay: i * .12, ease: 'expo.out', scrollTrigger: { trigger: '.about__stage', start: 'top 70%' } }));
    gsap.to('.about__name .ln:first-child', { xPercent: -6, ease: 'none', scrollTrigger: { trigger: '.about__stage', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.to('.about__name .ln:last-child', { xPercent: 6, ease: 'none', scrollTrigger: { trigger: '.about__stage', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.from('#pixel', { clipPath: 'inset(100% 0 0 0)', duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '.about__stage', start: 'top 70%' } });
    gsap.fromTo(px, { cs: 110 }, { cs: 7, ease: 'none', onUpdate: pxDraw, scrollTrigger: { trigger: '.about__stage', start: 'top 60%', end: 'center 35%', scrub: .6 } });
    gsap.from('.about__side p', { opacity: 0, y: 30, stagger: .12, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.about__stage', start: 'top 60%' } });
    const words = splitWords($('#statement'));
    gsap.to(words, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: '#statement', start: 'top 80%', end: 'bottom 55%', scrub: true } });
    $$('.fade-up').forEach(p => gsap.from(p, { y: 50, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: p, start: 'top 90%' } }));
    $$('.focus__row').forEach(r => gsap.from(r, { y: 60, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: r, start: 'top 92%' } }));
    $$('.stat').forEach((s, i) => gsap.from(s, { y: 60, opacity: 0, duration: 1, delay: i * .08, ease: 'expo.out', scrollTrigger: { trigger: '.stats', start: 'top 88%' } }));
    $$('[data-count]').forEach(el => {
      const end = parseFloat(el.dataset.count), dec = +el.dataset.dec || 0, o = { v: 0 };
      const fmt = v => (el.dataset.prefix || '') + (el.dataset.comma ? Math.round(v).toLocaleString('en-US') : v.toFixed(dec)) + (el.dataset.suffix || '');
      el.textContent = fmt(0);
      gsap.to(o, { v: end, duration: 2.2, ease: 'power3.out', onUpdate: () => el.textContent = fmt(o.v), scrollTrigger: { trigger: el, start: 'top 92%' } });
    });

    // IRIS: dark -> paper
    gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '#iris', start: 'top top', end: 'bottom bottom', scrub: .5 } })
      .to('#irisDisc', { scale: 6.5, ease: 'power2.in', duration: .85 }, 0)
      .fromTo('.iris__txt', { scale: .8 }, { scale: 1.15, duration: 1 }, 0);

    // PROJECTS
    const pc = splitDeep($('#projTitle'));
    gsap.from(pc, { yPercent: 115, stagger: .02, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '#projTitle', start: 'top 85%' } });
    gsap.from('.projects__intro p', { y: 40, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.projects__intro p', start: 'top 92%' } });
    const cards = $$('.card'), desktop = matchMedia('(min-width:901px) and (min-height:701px)').matches;
    cards.forEach((card, i) => {
      const inner = $('.card__in', card), ghost = $('.card__ghost', card);
      gsap.from(inner, { y: 80, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: card, start: 'top 85%' } });
      gsap.from($('.gal__main', card), { clipPath: 'inset(0 0 100% 0)', duration: 1.5, ease: 'expo.out', scrollTrigger: { trigger: card, start: 'top 75%' } });
      gsap.from($('.gal__main img', card), { scale: 1.5, duration: 1.8, ease: 'expo.out', scrollTrigger: { trigger: card, start: 'top 75%' } });
      gsap.fromTo(ghost, { yPercent: 25 }, { yPercent: -25, ease: 'none', scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true } });
      gsap.from($$('.card__info > *', card), { y: 40, opacity: 0, stagger: .07, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: card, start: 'top 70%' } });
      const next = cards[i + 1];
      if (next && desktop) {
        gsap.to(inner, { scale: .9, rotateX: 4, ease: 'none', scrollTrigger: { trigger: next, start: 'top bottom', end: 'top top', scrub: true } });
        gsap.to($('.card__shade', card), { opacity: .5, ease: 'none', scrollTrigger: { trigger: next, start: 'top bottom', end: 'top top', scrub: true } });
      }
    });

    // CONTACT
    const cc = splitDeep($('#contactBig'));
    gsap.from(cc, { yPercent: 115, rotate: 6, stagger: .03, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: '#contactBig', start: 'top 85%' } });
    gsap.from('.contact__p, .contact__mail, .contact__links li', { y: 50, opacity: 0, stagger: .1, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.contact__p', start: 'top 92%' } });
    ScrollTrigger.create({ trigger: '#contact', start: 'top bottom', end: 'bottom top', onToggle: s => starsEnd.visible = s.isActive });
    starsEnd.visible = false;
  }

  /* ---------- loader: photo arch + counter -> fly through ---------- */
  const arch = $('#arch'), num = $('#loaderNum'), TILES = 28;
  const tw = Math.max(46, Math.min(innerWidth * .07, 90)), AR = Math.min(innerWidth * .3, innerHeight * .5);
  arch.style.setProperty('--tw', tw + 'px');
  const tiles = Array.from({ length: TILES }, (_, k) => {
    const a = 180 + (k / (TILES - 1)) * 180, rad = a * Math.PI / 180, c = deck[k % N];
    const t = document.createElement('div'); t.className = 'loader__tile'; t.innerHTML = `<img src="${c.src}" alt="">`;
    arch.appendChild(t); gsap.set(t, { x: Math.cos(rad) * AR, y: Math.sin(rad) * AR, rotation: a + 90, scale: 0 }); t.dataset.on = '';
    return t;
  });
  const heroIn = () => $$('.hl__in');
  gsap.set(heroIn(), { yPercent: 115 });
  gsap.set(['.hero__meta', '.hero__tag', '.hero__sub', '.hero__btns', '.hero__status', '.hero__scroll', '.nav'], { opacity: 0, y: 24 });
  gsap.set('#wall', { opacity: 0 });
  st.intro = 140;

  const counter = { v: 0 };
  const loaded = new Promise(res => { const done = () => setTimeout(res, 0); document.readyState === 'complete' ? done() : addEventListener('load', done); setTimeout(res, 7000); });
  const tl = gsap.timeline();
  tl.to(counter, { v: 100, duration: reduce ? .2 : 3, ease: 'power2.inOut', onUpdate: () => {
    const v = Math.round(counter.v); num.textContent = String(v).padStart(3, '0');
    tiles.forEach((t, k) => { if (!t.dataset.on && v >= (k + 1) / TILES * 96) { t.dataset.on = 1; gsap.to(t, { scale: 1, duration: .6, ease: 'back.out(2.2)' }); } });
  } });
  tl.add(() => { tl.pause(); loaded.then(() => tl.resume()); });
  tl.to('.loader__count,.loader__logo', { opacity: 0, duration: .35 })
    .to(arch, { scale: 22, duration: 1.5, ease: 'expo.in' }, '<.1')
    .to('#loader', { opacity: 0, duration: .45, onComplete: () => { $('#loader').remove(); document.body.classList.remove('is-loading'); lenis.start(); } }, '-=.35')
    .set('#wall', { opacity: 1 }, '<')
    .to(st, { intro: 0, duration: 2.6, ease: 'expo.out' }, '<')
    .from('#wall', { scale: .55, duration: 2.2, ease: 'expo.out' }, '<')
    .to(heroIn(), { yPercent: 0, stagger: .14, duration: 1.4, ease: 'expo.out' }, '<.2')
    .to(['.hero__meta', '.hero__tag', '.hero__sub', '.hero__btns', '.hero__status', '.hero__scroll', '.nav'], { opacity: 1, y: 0, stagger: .08, duration: 1.1, ease: 'expo.out', clearProps: 'transform' }, '<.3')
    .add(() => { buildScroll(); ScrollTrigger.refresh(); }, '<.5');
  addEventListener('load', () => ScrollTrigger.refresh());
})();
