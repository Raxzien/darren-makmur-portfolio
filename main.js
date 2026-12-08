(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- loader ---------- */
  document.body.classList.add('loading');
  const ld = $('#loader'), num = $('#ldNum'), bar = $('.ld-bar i');
  let p = 0;
  const finish = () => {
    p = 100; num.textContent = 100; bar.style.width = '100%';
    setTimeout(() => { ld.classList.add('done'); document.body.classList.remove('loading'); start(); }, 250);
  };
  const tick = setInterval(() => {
    p = Math.min(p + Math.random() * 18, 92);
    num.textContent = Math.floor(p); bar.style.width = p + '%';
  }, 90);
  let started = false;
  const go = () => { if (started) return; started = true; clearInterval(tick); finish(); };
  window.addEventListener('load', () => setTimeout(go, reduce ? 0 : 350));
  setTimeout(go, 2600); // never hold the page hostage

  /* ---------- scramble text ---------- */
  const glyphs = '!<>-_\\/[]{}=+*^?#01ABCDEFXYZ';
  function scramble(el) {
    const final = el.dataset.text;
    const host = el.closest('h1,h2'); if (host && !host.hasAttribute('aria-label')) host.setAttribute('aria-label', host.textContent.trim() === final ? final : [...host.querySelectorAll('.scramble')].map(x => x.dataset.text).join(' '));
    if (reduce) { el.textContent = final; return; }
    let frame = 0; const total = 26;
    const run = () => {
      let out = '';
      for (let i = 0; i < final.length; i++) {
        const lock = (i / final.length) * total * .75;
        out += frame >= lock + 6 || final[i] === ' ' ? final[i] : glyphs[(Math.random() * glyphs.length) | 0];
      }
      el.textContent = out;
      if (++frame <= total + 8) requestAnimationFrame(run); else el.textContent = final;
    };
    run();
  }

  /* ---------- typewriter ---------- */
  function typer(el) {
    const words = el.dataset.words.split('|'); let w = 0, i = 0, del = false;
    if (reduce) { el.textContent = words[0]; return; }
    const step = () => {
      const word = words[w];
      el.textContent = word.slice(0, i);
      if (!del && i < word.length) i++;
      else if (!del) { del = true; return setTimeout(step, 1500); }
      else if (i > 0) i--;
      else { del = false; w = (w + 1) % words.length; }
      setTimeout(step, del ? 40 : 85);
    };
    step();
  }

  /* ---------- counters ---------- */
  function count(el) {
    const to = parseFloat(el.dataset.to), dec = +(el.dataset.dec || 0);
    if (reduce) { el.textContent = to.toFixed(dec); return; }
    const t0 = performance.now(), dur = 1800;
    const f = t => {
      const k = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - k, 4);
      el.textContent = (to * e).toFixed(dec);
      if (k < 1) requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  }

  /* ---------- reveal on scroll ---------- */
  function observe() {
    $$('.bento .reveal, .reel .reveal, .skills .reveal, .stats .reveal, .collage, .edu .reveal').forEach((el, i, arr) => {
      const sib = [...el.parentElement.children].indexOf(el);
      el.style.setProperty('--d', (sib * 0.08) + 's');
    });
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target; el.classList.add('in');
      $$('.scramble', el).forEach(s => { if (!s.dataset.done) { s.dataset.done = 1; scramble(s); } });
      if (el.matches('.scramble') && !el.dataset.done) { el.dataset.done = 1; scramble(el); }
      $$('.count', el).forEach(c => { if (!c.dataset.done) { c.dataset.done = 1; count(c); } });
      if (el.classList.contains('count') && !el.dataset.done) { el.dataset.done = 1; count(el); }
      io.unobserve(el);
    }), { threshold: .15, rootMargin: '0px 0px -40px 0px' });
    $$('.reveal, .metrics').forEach(el => io.observe(el));
  }

  /* ---------- hero network canvas ---------- */
  function net() {
    const c = $('#net'); if (!c || reduce) return;
    const ctx = c.getContext('2d'); let w, h, dpr, pts = [], mouse = { x: -999, y: -999 };
    const cols = ['139,92,246', '34,211,238', '163,230,53'];
    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 2); w = c.offsetWidth; h = c.offsetHeight;
      c.width = w * dpr; c.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(Math.floor(w * h / 14000), 110);
      pts = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35, c: cols[(Math.random() * 3) | 0], r: Math.random() * 1.6 + .6 }));
    };
    resize(); addEventListener('resize', resize);
    c.parentElement.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    c.parentElement.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; });
    let visible = true;
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(c);
    const loop = () => {
      requestAnimationFrame(loop); if (!visible) return;
      ctx.clearRect(0, 0, w, h);
      for (const p of pts) {
        const dx = mouse.x - p.x, dy = mouse.y - p.y, d = Math.hypot(dx, dy);
        if (d < 180) { p.vx += dx / d * .02; p.vy += dy / d * .02; }
        p.vx *= .985; p.vy *= .985; p.x += p.vx + (Math.random() - .5) * .05; p.y += p.vy + (Math.random() - .5) * .05;
        if (p.x < 0 || p.x > w) p.vx *= -1; if (p.y < 0 || p.y > h) p.vy *= -1;
        p.x = Math.max(0, Math.min(w, p.x)); p.y = Math.max(0, Math.min(h, p.y));
      }
      for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
        const a = pts[i], b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 130) { ctx.strokeStyle = `rgba(${a.c},${(1 - d / 130) * .35})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
      }
      for (const p of pts) {
        const near = Math.hypot(mouse.x - p.x, mouse.y - p.y) < 140;
        ctx.fillStyle = `rgba(${p.c},${near ? 1 : .75})`; ctx.beginPath(); ctx.arc(p.x, p.y, near ? p.r * 2 : p.r, 0, 7); ctx.fill();
      }
      if (mouse.x > 0) { const g = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 160); g.addColorStop(0, 'rgba(139,92,246,.18)'); g.addColorStop(1, 'transparent'); ctx.fillStyle = g; ctx.fillRect(mouse.x - 160, mouse.y - 160, 320, 320); }
    };
    loop();
  }

  /* ---------- cursor, magnetic, tilt, spotlight ---------- */
  function pointerFx() {
    $$('.spot').forEach(el => el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--x', (e.clientX - r.left) + 'px'); el.style.setProperty('--y', (e.clientY - r.top) + 'px');
    }));
    if (!fine || reduce) return;
    document.body.classList.add('has-cursor');
    const dot = $('.cursor-dot'), ring = $('.cursor-ring'); let mx = 0, my = 0, rx = 0, ry = 0;
    addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; dot.style.transform = `translate(${mx}px,${my}px)`; });
    (function follow() { rx += (mx - rx) * .18; ry += (my - ry) * .18; ring.style.transform = `translate(${rx}px,${ry}px)`; requestAnimationFrame(follow); })();
    $$('a, button, .phone, .ph').forEach(el => {
      el.addEventListener('pointerenter', () => ring.classList.add('hover'));
      el.addEventListener('pointerleave', () => ring.classList.remove('hover'));
    });
    $$('.magnetic').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', ((e.clientX - r.left - r.width / 2) * .25) + 'px');
        el.style.setProperty('--my', ((e.clientY - r.top - r.height / 2) * .35) + 'px');
      });
      el.addEventListener('pointerleave', () => { el.style.setProperty('--mx', '0px'); el.style.setProperty('--my', '0px'); });
    });
    $$('.tilt').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        el.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateZ(0)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transition = 'transform .6s cubic-bezier(.2,.8,.2,1)'; el.style.transform = ''; setTimeout(() => el.style.transition = '', 600); });
    });
  }

  /* ---------- nav: hide on scroll, active link, progress, drawer ---------- */
  function navFx() {
    const nav = $('.nav'), prog = $('.progress'); let last = 0;
    const links = $$('.links a');
    const secs = links.map(a => $(a.getAttribute('href')));
    const onScroll = () => {
      const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
      prog.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
      nav.classList.toggle('hide', y > last && y > 300 && !$('.drawer').classList.contains('open'));
      last = y;
      let cur = -1; secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * .4) cur = i; });
      links.forEach((a, i) => a.classList.toggle('active', i === cur));
    };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    const menu = $('.menu'), drawer = $('.drawer');
    const toggle = open => { menu.setAttribute('aria-expanded', open); drawer.classList.toggle('open', open); drawer.setAttribute('aria-hidden', !open); document.body.style.overflow = open ? 'hidden' : ''; };
    menu.addEventListener('click', () => toggle(menu.getAttribute('aria-expanded') !== 'true'));
    $$('.drawer a').forEach(a => a.addEventListener('click', () => toggle(false)));
  }

  /* ---------- shorts player ---------- */
  function shorts() {
    $$('.phone').forEach(ph => ph.addEventListener('click', () => {
      if (ph.classList.contains('playing')) return;
      $$('.phone.playing').forEach(o => { o.classList.remove('playing'); $('iframe', o)?.remove(); });
      const f = document.createElement('iframe');
      f.src = `https://www.youtube-nocookie.com/embed/${ph.dataset.yt}?autoplay=1&playsinline=1&rel=0&loop=1&playlist=${ph.dataset.yt}`;
      f.allow = 'autoplay; encrypted-media; picture-in-picture'; f.allowFullscreen = true; f.title = $('p', ph).textContent;
      ph.appendChild(f); ph.classList.add('playing');
    }));
  }

  /* ---------- lightbox ---------- */
  function lightbox() {
    const lb = $('.lightbox'), img = $('img', lb), cap = $('.lb-cap', lb);
    const close = () => { lb.classList.remove('show'); setTimeout(() => lb.hidden = true, 300); document.body.style.overflow = ''; };
    $$('[data-lightbox]').forEach(b => b.addEventListener('click', () => {
      img.src = b.dataset.lightbox; img.alt = b.dataset.caption || ''; cap.textContent = b.dataset.caption || '';
      lb.hidden = false; requestAnimationFrame(() => lb.classList.add('show')); document.body.style.overflow = 'hidden';
    }));
    lb.addEventListener('click', e => { if (e.target !== img) close(); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && !lb.hidden) close(); });
  }

  /* ---------- parallax on hero visual + aurora drift ---------- */
  function parallax() {
    if (reduce) return;
    const vis = $('.hero-visual'), title = $('.hero-title');
    addEventListener('scroll', () => {
      const y = scrollY; if (y > innerHeight) return;
      vis.style.translate = `0 ${y * .18}px`; title.style.translate = `0 ${y * .08}px`;
    }, { passive: true });
  }

  function start() {
    $$('.hero-title .scramble').forEach((s, i) => { s.dataset.done = 1; setTimeout(() => scramble(s), i * 180); });
    $$('.typer').forEach(typer);
    observe(); net(); pointerFx(); navFx(); shorts(); lightbox(); parallax();
  }
})();
