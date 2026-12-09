(() => {
  gsap.registerPlugin(ScrollTrigger);
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;

  document.body.classList.add('is-loading');

  /* ---------- smooth scroll ---------- */
  const lenis = new Lenis({ duration: 1.25, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: !reduce });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const t = $(a.getAttribute('href'));
    if (t) { e.preventDefault(); lenis.scrollTo(t, { duration: 1.8, offset: 0 }); }
  }));
  $('#toTop').addEventListener('click', () => lenis.scrollTo(0, { duration: 2.4 }));

  /* ---------- helpers ---------- */
  function splitChars(el) {
    const txt = el.textContent; el.textContent = ''; el.setAttribute('aria-label', txt);
    return [...txt].map(c => { const s = document.createElement('span'); s.className = 'ch'; s.setAttribute('aria-hidden', 'true'); s.textContent = c === ' ' ? ' ' : c; el.appendChild(s); return s; });
  }
  function splitWords(el) {
    const words = el.textContent.trim().split(/\s+/); el.textContent = '';
    return words.map(w => { const s = document.createElement('span'); s.className = 'w'; s.textContent = w; el.appendChild(s); return s; });
  }

  /* ---------- build projects ---------- */
  const stack = $('#stack');
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  window.PROJECTS.forEach((p, pi) => {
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

    // gallery logic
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
    // subtle parallax on image with mouse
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

  /* ---------- cursor ---------- */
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
  }

  /* ---------- magnetic ---------- */
  if (fine) $$('.magnetic').forEach(el => {
    const sx = gsap.quickTo(el, 'x', { duration: .6, ease: 'elastic.out(1,.5)' }), sy = gsap.quickTo(el, 'y', { duration: .6, ease: 'elastic.out(1,.5)' });
    el.addEventListener('mousemove', e => { const r = el.getBoundingClientRect(); sx((e.clientX - r.left - r.width / 2) * .3); sy((e.clientY - r.top - r.height / 2) * .4); });
    el.addEventListener('mouseleave', () => { sx(0); sy(0); });
  });

  /* ---------- tilt + spotlight cards ---------- */
  if (fine) $$('.tilt').forEach(el => {
    el.addEventListener('mousemove', e => {
      const r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      el.style.setProperty('--mx', px * 100 + '%'); el.style.setProperty('--my', py * 100 + '%');
      gsap.to(el, { rotateY: (px - .5) * 14, rotateX: (.5 - py) * 14, duration: .5, ease: 'power3.out' });
    });
    el.addEventListener('mouseleave', () => gsap.to(el, { rotateX: 0, rotateY: 0, duration: .8, ease: 'power3.out' }));
  });

  /* ---------- starfield with warp ---------- */
  const cv = $('#stars'), ctx = cv.getContext('2d');
  let W, H, stars = [], mx = 0, my = 0, warp = 0, warpBase = 0, heroVisible = true;
  function sizeCanvas() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    stars = Array.from({ length: Math.round(Math.min(W * H / 5000, 420)) }, () => ({ x: (Math.random() - .5) * W * 2, y: (Math.random() - .5) * H * 2, z: Math.random() * W, c: Math.random() < .12 ? '#ff4d1c' : Math.random() < .2 ? '#5ee7ff' : '#ffffff' }));
  }
  sizeCanvas(); addEventListener('resize', () => { sizeCanvas(); ScrollTrigger.refresh(); });
  addEventListener('mousemove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
  let pmx = 0, pmy = 0;
  function drawStars() {
    if (heroVisible) {
      pmx += (mx - pmx) * .05; pmy += (my - pmy) * .05;
      ctx.clearRect(0, 0, W, H);
      const speed = 1.2 + Math.max(warp, warpBase) * 46;
      for (const s of stars) {
        s.z -= speed; if (s.z < 1) { s.z = W; s.x = (Math.random() - .5) * W * 2; s.y = (Math.random() - .5) * H * 2; }
        const k = 260 / s.z, x = W / 2 + (s.x - pmx * 160) * k, y = H / 2 + (s.y - pmy * 160) * k;
        const px = 260 / (s.z + speed * 2.2 + 2), x0 = W / 2 + (s.x - pmx * 160) * px, y0 = H / 2 + (s.y - pmy * 160) * px;
        const a = Math.min(1, (1 - s.z / W) * 1.6);
        ctx.strokeStyle = s.c; ctx.globalAlpha = a; ctx.lineWidth = Math.max(.5, k * 1.2);
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    requestAnimationFrame(drawStars);
  }
  if (!reduce) drawStars(); else { ctx.fillStyle = '#fff'; stars.forEach(s => ctx.fillRect(W / 2 + s.x * .4, H / 2 + s.y * .4, 1.2, 1.2)); }
  ScrollTrigger.create({ trigger: '#hero', start: 'top top', end: '+=190%', onToggle: s => heroVisible = s.isActive });
  lenis.on('scroll', ({ velocity }) => { warp = gsap.utils.clamp(0, 1, Math.abs(velocity) / 40); });
  gsap.ticker.add(() => { warp *= .93; });

  /* ---------- nav / progress / altitude ---------- */
  const nav = $('#nav'), bar = $('#progressBar'), alt = $('#altNum');
  lenis.on('scroll', ({ scroll, limit, direction }) => {
    const p = limit ? scroll / limit : 0;
    bar.style.transform = `scaleX(${p})`;
    alt.textContent = String(Math.round(p * 12000)).padStart(4, '0');
    nav.classList.toggle('is-hidden', direction === 1 && scroll > 200 && !lb.classList.contains('on'));
    if (direction === -1) nav.classList.remove('is-hidden');
  });

  /* ---------- marquee ---------- */
  const track = $('.marquee__track');
  const mq = gsap.to(track, { xPercent: -50, ease: 'none', duration: 28, repeat: -1 });
  gsap.ticker.add(() => { const t = 1 + Math.min(Math.abs(lenis.velocity || 0), 50) * .35; mq.timeScale(mq.timeScale() + (t - mq.timeScale()) * .08); });
  gsap.set(track, { xPercent: 0 });

  /* ---------- scroll animations ---------- */
  function buildScroll() {
    // hero: pinned "fly through the O" sequence
    const title = $('.hero__title'), chars = $$('.hero__title .ch'), lastCh = chars[chars.length - 1];
    const ox = lastCh.offsetLeft + lastCh.offsetWidth / 2 - title.offsetLeft, oy = lastCh.offsetTop + lastCh.offsetHeight / 2 - title.offsetTop;
    gsap.set(title, { transformOrigin: `${ox}px ${oy}px` });
    const fly = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '#hero', start: 'top top', end: '+=190%', pin: true, scrub: .7, anticipatePin: 1,
      onUpdate: self => { warpBase = Math.sin(Math.min(1, self.progress * 1.15) * Math.PI) * .85; } } });
    fly.to('.hero__meta,.hero__sub,.hero__btns,.hero__scroll,.hero__tag', { opacity: 0, y: -60, duration: .18, stagger: .02 }, 0)
       .to('.hero__title .line:first-child', { xPercent: -30, opacity: 0, duration: .35 }, 0)
       .to(title, { scale: 34, duration: 1, ease: 'power3.in' }, 0)
       .to('.hero__glow', { scale: 2.6, opacity: 1, duration: 1 }, 0)
       .to(title, { opacity: 0, duration: .22 }, .78)
       .to('.hero__glow', { opacity: 0, duration: .25 }, .78);
    $('.hero__title').style.willChange = 'transform';

    // section heads
    $$('.sec-head i').forEach(l => gsap.from(l, { scaleX: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: l, start: 'top 90%' } }));

    // big statement: word-by-word scrub
    const words = splitWords($('#statement p'));
    gsap.to(words, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: '#statement', start: 'top 75%', end: 'bottom 55%', scrub: true } });

    // portrait reveal + parallax
    gsap.from('.portrait__img', { clipPath: 'inset(100% 0 0 0)', duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '#portrait', start: 'top 80%' } });
    gsap.from('.portrait__img img', { scale: 1.4, duration: 2, ease: 'expo.out', scrollTrigger: { trigger: '#portrait', start: 'top 80%' } });
    gsap.to('.portrait__img img', { yPercent: -10, ease: 'none', scrollTrigger: { trigger: '#portrait', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.from('.portrait figcaption', { opacity: 0, y: 20, delay: .5, duration: 1, scrollTrigger: { trigger: '#portrait', start: 'top 70%' } });

    $$('.reveal-title').forEach(t => { const c = splitChars(t); gsap.from(c, { yPercent: 110, stagger: .03, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: t, start: 'top 88%' } }); });
    $$('.fade-up').forEach(p => gsap.from(p, { y: 50, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: p, start: 'top 90%' } }));


    // stats
    $$('.stat').forEach((s, i) => gsap.from(s, { y: 60, opacity: 0, duration: 1, delay: i * .08, ease: 'expo.out', scrollTrigger: { trigger: '.stats', start: 'top 85%' } }));
    $$('[data-count]').forEach(el => {
      const end = parseFloat(el.dataset.count), dec = +el.dataset.dec || 0, o = { v: 0 };
      const fmt = v => (el.dataset.prefix || '') + (el.dataset.comma ? Math.round(v).toLocaleString('en-US') : v.toFixed(dec)) + (el.dataset.suffix || '');
      el.textContent = fmt(0);
      gsap.to(o, { v: end, duration: 2.2, ease: 'power3.out', onUpdate: () => el.textContent = fmt(o.v), scrollTrigger: { trigger: el, start: 'top 90%' } });
    });

    // giant headings: per-letter rise
    ['#projTitle', '.contact__big'].forEach(sel => {
      const el = $(sel);
      $$('.split', el).forEach(sp => { const c = splitChars(sp); gsap.from(c, { yPercent: 120, rotate: 8, stagger: .025, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%' } }); });
      $$('.split', el).forEach(sp => { sp.parentElement.style.overflow = 'hidden'; });
      el.style.overflow = 'hidden';
      gsap.to(el, { x: sel === '#projTitle' ? -60 : 60, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    gsap.from('.projects__intro p, .contact__p', { y: 40, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.projects__intro p', start: 'top 90%' } });
    gsap.from('.contact__mail, .contact__links li', { y: 50, opacity: 0, stagger: .1, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.contact__mail', start: 'top 92%' } });

    // horizontal pinned focus scroll (desktop) / stacked fade-ins (mobile)
    const mm = gsap.matchMedia();
    mm.add('(min-width:1001px)', () => {
      const track = $('#hsTrack'), hsNum = $('#hsNum'), hsBar = $('#hsBar'), cards2 = $$('.focus__card', track);
      const dist = () => track.scrollWidth - innerWidth + 0;
      const tween = gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '.hscroll__pin', start: 'top top', end: () => '+=' + dist() * 1.1, pin: true, scrub: .8, invalidateOnRefresh: true,
        onUpdate: self => { hsBar.style.transform = `scaleX(${self.progress})`; hsNum.textContent = '0' + (1 + Math.round(self.progress * 3)); } } });
      cards2.forEach(c => {
        gsap.fromTo(c, { rotateY: 28, scale: .88 }, { rotateY: -18, scale: .88, ease: 'none', scrollTrigger: { trigger: c, containerAnimation: tween, start: 'left 100%', end: 'right 0%', scrub: true } });
        gsap.to(c, { scale: 1, ease: 'none', scrollTrigger: { trigger: c, containerAnimation: tween, start: 'left 75%', end: 'left 35%', scrub: true } });
        gsap.fromTo($('.focus__num', c), { xPercent: 20 }, { xPercent: -20, ease: 'none', scrollTrigger: { trigger: c, containerAnimation: tween, start: 'left 100%', end: 'right 0%', scrub: true } });
      });
    });
    mm.add('(max-width:1000px)', () => {
      $$('.focus__card').forEach(c => gsap.from(c, { y: 70, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: c, start: 'top 90%' } }));
    });

    // kinetic opposing text rows
    $$('.kinetic__row').forEach(r => {
      const d = +r.dataset.dir, w = () => r.scrollWidth - innerWidth;
      gsap.fromTo(r, { x: () => d < 0 ? 0 : -w() }, { x: () => d < 0 ? -w() : 0, ease: 'none', scrollTrigger: { trigger: '.kinetic', start: 'top bottom', end: 'bottom top', scrub: .6, invalidateOnRefresh: true } });
    });

    // project stack: previous card recedes as next one slides over
    const cards = $$('.card');
    cards.forEach((card, i) => {
      const inner = $('.card__in', card), ghost = $('.card__ghost', card);
      gsap.from(inner, { y: 80, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: card, start: 'top 85%' } });
      gsap.from($('.gal__main', card), { clipPath: 'inset(0 0 100% 0)', duration: 1.5, ease: 'expo.out', scrollTrigger: { trigger: card, start: 'top 75%' } });
      gsap.from($('.gal__main img', card), { scale: 1.5, duration: 1.8, ease: 'expo.out', scrollTrigger: { trigger: card, start: 'top 75%' } });
      gsap.fromTo(ghost, { yPercent: 25 }, { yPercent: -25, ease: 'none', scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true } });
      gsap.from($$('.card__info > *', card), { y: 40, opacity: 0, stagger: .07, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: card, start: 'top 70%' } });
      const next = cards[i + 1];
      if (next && matchMedia('(min-width:901px) and (min-height:701px)').matches) {
        gsap.to(inner, { scale: .9, rotateX: 4, ease: 'none', scrollTrigger: { trigger: next, start: 'top bottom', end: 'top top', scrub: true } });
        gsap.to($('.card__shade', card), { opacity: .65, ease: 'none', scrollTrigger: { trigger: next, start: 'top bottom', end: 'top top', scrub: true } });
      }
    });
  }

  /* ---------- kinetic: velocity skew on big type ---------- */
  const skewEls = $$('#projTitle, .contact__big, .statement p, .kinetic__row, .stat b');
  const skewSetters = skewEls.map(el => gsap.quickTo(el, 'skewY', { duration: .6, ease: 'power3' }));
  if (!reduce) gsap.ticker.add(() => { const k = gsap.utils.clamp(-7, 7, (lenis.velocity || 0) * .35); skewSetters.forEach(f => f(k)); });

  /* ---------- text scramble on hover ---------- */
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

  /* ---------- hero letters react to the cursor ---------- */
  let heroRects = [];
  const calcRects = () => { heroRects = $$('.hero__title .ch').map(c => { const r = c.getBoundingClientRect(); return { c, x: r.left + r.width / 2, y: r.top + r.height / 2 }; }); };
  if (fine && !reduce) {
    addEventListener('resize', calcRects);
    addEventListener('mousemove', e => {
      if (scrollY > 40 || !heroRects.length) return;
      heroRects.forEach(({ c, x, y }) => {
        const f = Math.max(0, 1 - Math.hypot(e.clientX - x, e.clientY - y) / 280);
        gsap.to(c, { y: -f * 46, scaleY: 1 + f * .18, rotate: (e.clientX - x) * f * .02, duration: .5, ease: 'power3.out', overwrite: 'auto' });
      });
    });
  }

  /* ---------- intro ---------- */
  const num = $('#loaderNum'), lbar = $('#loaderBar');
  const heroChars = $$('.hero__title .split').flatMap(splitChars);
  gsap.set(heroChars, { yPercent: 115, rotate: 10 });
  gsap.set(['.hero__meta', '.hero__sub', '.hero__btns', '.hero__scroll', '.hero__tag', '.nav'], { opacity: 0, y: 30 });

  const counter = { v: 0 };
  const loaded = new Promise(res => (document.readyState === 'complete' ? res() : addEventListener('load', res)));
  const tl = gsap.timeline();
  tl.to(counter, { v: 100, duration: reduce ? .2 : 2.2, ease: 'power2.inOut', onUpdate: () => { const v = Math.round(counter.v); num.textContent = String(v).padStart(3, '0'); lbar.style.width = v + '%'; } });
  tl.add(() => { tl.pause(); loaded.then(() => tl.resume()); });
  tl.to('.loader__count,.loader__top', { opacity: 0, y: -30, duration: .5, ease: 'power3.in' })
    .to('#loader', { yPercent: -100, duration: 1.1, ease: 'expo.inOut', onComplete: () => { $('#loader').remove(); document.body.classList.remove('is-loading'); lenis.start(); } }, '-=.1')
    .to(heroChars, { yPercent: 0, rotate: 0, stagger: .035, duration: 1.4, ease: 'expo.out' }, '-=.6')
    .to(['.hero__meta', '.hero__sub', '.hero__btns', '.hero__scroll', '.hero__tag', '.nav'], { opacity: 1, y: 0, stagger: .1, duration: 1.1, ease: 'expo.out', clearProps: 'transform' }, '-=1')
    .add(() => { buildScroll(); ScrollTrigger.refresh(); calcRects(); }, '-=.8');
})();
