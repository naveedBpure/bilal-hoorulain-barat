/* =========================================================
   Barat invitation, all edits in CONFIG
   ========================================================= */
const CONFIG = {
  groom:  'Bilal',            // ← groom's name
  bride:  'Hoor-ul-Ain',            // ← bride's name
  family: 'Mr. & Mrs. Muhammad Akram & Family',     // ← e.g. "Mr & Mrs ... and Family"
  photo:  '',                 // ← optional: put a photo in this folder, e.g. 'photo.jpg'
  music:  'music.mp3',        // ← optional: put a song named music.mp3 here; otherwise a soft melody plays
  event: {
    title: 'Barat Ceremony',
    start: '2026-12-27T13:00:00+05:00',   // Saturday 27 December 2026, 1:00 PM (PKT)
    end:   '2026-12-27T17:00:00+05:00',
    venue: 'Royal Garden Marquee, Layyah',
  },
};

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const params = new URLSearchParams(location.search);

/* ---------- apply config ---------- */
(function applyConfig() {
  $('#nameGroom').textContent = CONFIG.groom;
  $('#nameBride').textContent = CONFIG.bride;
  $('#family').textContent = CONFIG.family;
  const gi = CONFIG.groom.trim()[0] || 'G', bi = CONFIG.bride.trim()[0] || 'B';
  $('#sealMono').textContent = gi + bi;
  if (gi + bi === 'GB') $('#sealMono').textContent = '♡';
  $('#archMono').textContent = `${gi} & ${bi}`;
  document.title = `${CONFIG.groom} & ${CONFIG.bride} · Barat · 27 December 2026`;
  if (CONFIG.photo) {
    const img = $('#archPhoto');
    img.onload = () => { img.hidden = false; $('.arch-art').style.display = 'none'; };
    img.src = CONFIG.photo;
    img.alt = `${CONFIG.groom} & ${CONFIG.bride}`;
  }
})();

/* ---------- split text into animated letters / words ---------- */
function splitChars(el, base = 0) {
  let i = 0;
  const walk = node => {
    [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(word => {
          if (!word) return;
          if (/^\s+$/.test(word)) { frag.appendChild(document.createTextNode(' ')); return; }
          const w = document.createElement('span'); w.className = 'w';
          [...word].forEach(c => { const s = document.createElement('span'); s.className = 'ch'; s.textContent = c; s.style.setProperty('--i', i++); w.appendChild(s); });
          frag.appendChild(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
  };
  walk(el); el.style.setProperty('--b', base + 's');
}
function splitWords(el) {
  const words = el.textContent.trim().split(/\s+/);
  el.innerHTML = words.map((w, i) => `<span class="w" style="--i:${i}">${w}</span>`).join(' ');
}
splitChars($('.names'), .55);
splitChars($('.venue-title'), .1);
splitWords($('.ayah'));
$$('.cd').forEach((el, i) => el.style.setProperty('--i', i));
$$('.cd-num').forEach((el, i) => el.style.setProperty('--i', i));

/* =========================================================
   ROSES: procedurally drawn SVG roses, seeded so they never jump
   ========================================================= */
const NS = 'http://www.w3.org/2000/svg';
function rng(seed) { return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646; }

const PALETTES = [
  ['#3e020c', '#8e0c22', '#d23a52'],
  ['#4a0510', '#a5142c', '#e2546a'],
  ['#33020a', '#760a1c', '#bd2a42'],
  ['#52061a', '#b01c38', '#ef6b80'],
];

function buildDefs() {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('width', 0); svg.setAttribute('height', 0);
  svg.style.position = 'absolute';
  let html = '<defs>';
  PALETTES.forEach((p, i) => {
    html += `<radialGradient id="rg${i}" cx="0" cy="0" r="50" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="${p[0]}"/><stop offset=".55" stop-color="${p[1]}"/><stop offset="1" stop-color="${p[2]}"/></radialGradient>`;
    html += `<radialGradient id="rgm${i}" cx="0" cy="0" r="30" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#22000a"/><stop offset=".6" stop-color="${p[0]}"/><stop offset="1" stop-color="${p[2]}"/></radialGradient>`;
    html += `<radialGradient id="rgi${i}" cx="0" cy="0" r="22" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#1e0006"/><stop offset=".7" stop-color="${p[0]}"/><stop offset="1" stop-color="${p[1]}"/></radialGradient>`;
    const petal = (r, rot) =>
      `<path transform="rotate(${rot})" d="M0,0 C${-.62 * r},${-.22 * r} ${-.74 * r},${-.96 * r} 0,${-r} C${.74 * r},${-.96 * r} ${.62 * r},${-.22 * r} 0,0Z"/>`;
    let g = `<symbol id="rose${i}" viewBox="-50 -50 100 100">`;
    const layers = [[7, 49, 0, `url(#rg${i})`], [6, 42, 26, `url(#rg${i})`], [6, 35, 8, `url(#rg${i})`], [5, 28, 40, `url(#rgm${i})`], [5, 21, 14, `url(#rgi${i})`], [4, 14, 60, `url(#rgi${i})`]];
    layers.forEach(([n, r, off, fill]) => {
      g += `<g fill="${fill}" stroke="rgba(40,0,8,.45)" stroke-width=".7">`;
      for (let k = 0; k < n; k++) g += petal(r, off + k * 360 / n + (k % 2) * 7);
      g += '</g>';
    });
    g += `<path d="M-5,2 C-6,-6 5,-7 6,0 C6,5 -1,7 -3,2 C-4,-1 1,-3 2,0" fill="none" stroke="#1e0006" stroke-width="1.8" stroke-linecap="round"/>`;
    g += `<path d="M-30,-24 C-14,-40 16,-40 32,-22" fill="none" stroke="${p[2]}" stroke-opacity=".45" stroke-width="1.6" stroke-linecap="round"/>`;
    g += '</symbol>';
    html += g;
  });
  html += `<symbol id="leaf" viewBox="-10 -30 20 60"><path d="M0,-30 C12,-14 10,14 0,30 C-10,14 -12,-14 0,-30Z" fill="#2c0710"/><path d="M0,-26 V26" stroke="#4d0d1a" stroke-width="1"/></symbol>`;
  html += `<symbol id="bud" viewBox="-12 -12 24 24"><circle r="11" fill="url(#rg2)"/><path d="M-6,2 C-4,-8 6,-8 6,2" fill="none" stroke="#2a0108" stroke-width="1.2"/></symbol>`;
  html += `<symbol id="petal" viewBox="-10 -12 20 24"><path d="M0,-11 C9,-7 7,8 0,11 C-7,8 -9,-7 0,-11Z" fill="#a3142b"/></symbol>`;
  html += '</defs>';
  svg.innerHTML = html;
  document.body.prepend(svg);
}

function place(svg, items) {
  // draw back-to-front: leaves first, then roses by size
  const frag = document.createDocumentFragment();
  items.sort((a, b) => a.z - b.z).forEach(it => {
    const u = document.createElementNS(NS, 'use');
    u.setAttribute('href', '#' + it.id);
    u.setAttribute('x', -it.r); u.setAttribute('y', -it.r);
    u.setAttribute('width', it.r * 2); u.setAttribute('height', it.r * 2);
    u.setAttribute('transform', `translate(${it.x.toFixed(1)} ${it.y.toFixed(1)}) rotate(${it.rot.toFixed(0)})`);
    frag.appendChild(u);
  });
  svg.appendChild(frag);
}

function cluster(svg, kind, seed) {
  const R = rng(seed);
  const items = [];
  const add = (x, y, r, type = 'rose') => {
    if (type === 'rose') items.push({ id: 'rose' + Math.floor(R() * PALETTES.length), x, y, r, rot: R() * 360, z: 10 + r + R() * 6 });
    else if (type === 'leaf') items.push({ id: 'leaf', x, y, r, rot: R() * 360, z: R() * 2 });
    else if (type === 'bud') items.push({ id: 'bud', x, y, r, rot: R() * 360, z: 5 });
    else items.push({ id: 'petal', x, y, r, rot: R() * 360, z: 60 });
  };
  let vb, par;
  if (kind === 'top' || kind === 'bottom') {
    vb = [0, 0, 520, 180]; par = kind === 'top' ? 'xMidYMin slice' : 'xMidYMax slice';
    for (let i = 0; i < 140; i++) {
      const x = R() * 540 - 10;
      const depth = Math.pow(R(), 2.2);
      const sag = 26 * Math.sin((x / 520) * Math.PI);   // garland dips slightly in the middle
      const y = depth * (110 + sag * 1.2) - 10;
      const r = 16 + (1 - depth) * 16 + R() * 6;
      add(x, y, r);
      if (R() < .35) add(x + (R() - .5) * 40, y + (R() - .5) * 30, 12 + R() * 8, 'leaf');
    }
    for (let i = 0; i < 18; i++) add(R() * 520, 100 + R() * 70, 4 + R() * 4, R() < .5 ? 'bud' : 'petal');
    if (kind === 'bottom') items.forEach(it => { it.y = 180 - it.y; });
  } else if (kind === 'corner') {
    vb = [0, 0, 220, 200]; par = 'xMinYMax meet';
    for (let i = 0; i < 46; i++) {
      const a = R() * Math.PI / 2, d = Math.pow(R(), .8) * 190;
      const x = Math.cos(a) * d, y = 200 - Math.sin(a) * d;
      const r = 26 - d / 10 + R() * 6;
      add(x, y, Math.max(9, r));
      if (R() < .4) add(x + 14, y - 10, 12, 'leaf');
    }
    for (let i = 0; i < 6; i++) add(60 + R() * 140, 60 + R() * 120, 4 + R() * 3, 'petal');
  } else if (kind === 'wall') {
    vb = [0, 0, 300, 1000]; par = 'xMaxYMid slice';
    for (let i = 0; i < 150; i++) {
      const y = R() * 1040 - 20;
      const edge = 250 + Math.sin(y / 70) * 26 + Math.sin(y / 23) * 10; // ragged inner edge
      const x = R() * edge;
      const r = 24 + R() * 18;
      add(x, y, r);
      if (R() < .3) add(x + 20, y + 10, 16, 'leaf');
    }
    for (let i = 0; i < 22; i++) {
      const y = R() * 1000;
      add(270 + R() * 30, y, 5 + R() * 4, R() < .5 ? 'bud' : 'petal');
    }
    svg.setAttribute('preserveAspectRatio', par);
  }
  svg.setAttribute('viewBox', vb.join(' '));
  svg.setAttribute('preserveAspectRatio', par);
  place(svg, items);
}

buildDefs();
$$('[data-cluster]').forEach((svg, i) => cluster(svg, svg.dataset.cluster, 1234 + i * 977));

/* =========================================================
   FALLING PETALS (canvas, pre-rendered sprites)
   ========================================================= */
const Petals = (() => {
  const cv = $('#petals'), ctx = cv.getContext('2d');
  let W, H, dpr, list = [], sparks = [], running = false, last = 0, wind = 0;
  const sprites = ['#9e0f27', '#b8213a', '#7d0d20', '#cf3e55', '#e7a2ad'].map(c => {
    const s = document.createElement('canvas'); s.width = 44; s.height = 52;
    const g = s.getContext('2d');
    const grd = g.createLinearGradient(0, 0, 44, 52);
    grd.addColorStop(0, c); grd.addColorStop(1, '#3e020c');
    g.translate(22, 26);
    g.beginPath(); g.moveTo(0, -24);
    g.bezierCurveTo(20, -16, 18, 16, 0, 24);
    g.bezierCurveTo(-18, 16, -20, -16, 0, -24);
    g.fillStyle = grd; g.globalAlpha = .92; g.fill();
    g.globalAlpha = .25; g.strokeStyle = '#fff'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(0, -18); g.quadraticCurveTo(4, 0, 0, 18); g.stroke();
    return s;
  });
  const glint = (() => {
    const s = document.createElement('canvas'); s.width = s.height = 32;
    const g = s.getContext('2d'), r = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    r.addColorStop(0, 'rgba(255,248,225,1)'); r.addColorStop(.25, 'rgba(240,206,140,.8)'); r.addColorStop(1, 'rgba(217,181,108,0)');
    g.fillStyle = r; g.fillRect(0, 0, 32, 32);
    g.strokeStyle = 'rgba(255,245,215,.9)'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(16, 2); g.lineTo(16, 30); g.moveTo(2, 16); g.lineTo(30, 16); g.stroke();
    return s;
  })();
  function resize() {
    dpr = Math.min(2, devicePixelRatio || 1);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function spawn(top) {
    return {
      x: Math.random() * W, y: top ? -30 - Math.random() * H * .8 : Math.random() * H,
      s: 7 + Math.random() * 9, vy: 22 + Math.random() * 38, vx: -8 + Math.random() * 16,
      sw: .6 + Math.random() * 1.4, ph: Math.random() * 6.28, rot: Math.random() * 6.28,
      vr: (Math.random() - .5) * 1.6, flip: Math.random() * 6.28, vf: 1 + Math.random() * 2.2,
      img: sprites[(Math.random() * sprites.length) | 0], a: .55 + Math.random() * .45, kx: 0, ky: 0,
    };
  }
  function spark() {
    return { x: Math.random() * W, y: Math.random() * H, s: 4 + Math.random() * 7, ph: Math.random() * 6.28, sp: .8 + Math.random() * 1.6, dy: -4 - Math.random() * 8 };
  }
  function frame(t) {
    if (!running) return;
    const dt = Math.min(.05, (t - last) / 1000 || .016); last = t;
    wind *= Math.pow(.04, dt);
    ctx.clearRect(0, 0, W, H);
    // gold glints
    ctx.globalCompositeOperation = 'lighter';
    for (const s of sparks) {
      s.ph += dt * s.sp; s.y += s.dy * dt - wind * .15 * dt;
      if (s.y < -20) { s.y = H + 10; s.x = Math.random() * W; }
      const a = Math.pow(Math.max(0, Math.sin(s.ph)), 6);
      if (a < .02) continue;
      ctx.globalAlpha = a * .9;
      const z = s.s * (.6 + a * .6);
      ctx.drawImage(glint, s.x - z, s.y - z, z * 2, z * 2);
    }
    ctx.globalCompositeOperation = 'source-over';
    for (const p of list) {
      p.ph += dt * p.sw; p.flip += dt * (p.vf + Math.abs(wind) * .004); p.rot += dt * p.vr;
      p.kx *= Math.pow(.25, dt); p.ky *= Math.pow(.25, dt);
      p.y += (p.vy + p.ky - wind * .5) * dt;
      p.x += (p.vx + p.kx + Math.sin(p.ph) * 22 + wind * .12) * dt;
      if (p.y > H + 40 || p.y < -H || p.x < -80 || p.x > W + 80) Object.assign(p, spawn(true), { y: -30 });
      ctx.save();
      ctx.globalAlpha = p.a;
      ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(Math.cos(p.flip) * .9 + .1 * Math.sign(Math.cos(p.flip) || 1), 1);
      ctx.drawImage(p.img, -p.s, -p.s * 1.18, p.s * 2, p.s * 2.36);
      ctx.restore();
    }
    requestAnimationFrame(frame);
  }
  function start(burst) {
    resize();
    const n = reduced ? 8 : Math.round(clamp(W * H / 26000, 14, 34));
    list = Array.from({ length: n }, (_, i) => spawn(burst ? true : i % 2));
    sparks = reduced ? [] : Array.from({ length: Math.round(clamp(W * H / 40000, 8, 22)) }, spark);
    running = true; last = performance.now(); requestAnimationFrame(frame);
  }
  // petals explode out of the seal
  function burst(x, y, n = 46) {
    if (reduced) return;
    for (let i = 0; i < n; i++) {
      const p = spawn(false), a = Math.random() * Math.PI * 2, v = 260 + Math.random() * 520;
      Object.assign(p, { x, y, kx: Math.cos(a) * v, ky: Math.sin(a) * v - 120, s: 8 + Math.random() * 10, vr: (Math.random() - .5) * 8 });
      list.push(p);
    }
    setTimeout(() => { list.splice(0, Math.max(0, list.length - Math.round(clamp(W * H / 26000, 14, 34)))); }, 9000);
  }
  addEventListener('resize', () => running && resize());
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) running = false;
    else if (list.length && !running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
  });
  return { start, burst, gust: v => { wind = clamp(wind + v, -900, 900); } };
})();

/* =========================================================
   MUSIC: music.mp3 if present, otherwise a gentle generated melody
   ========================================================= */
const Music = (() => {
  const btn = $('#music');
  let mode = null, audio = null, ctx = null, master = null, timer = null, playing = false;

  // try a real song file first
  const probe = new Audio();
  probe.preload = 'auto'; probe.loop = true; probe.src = CONFIG.music;
  probe.addEventListener('canplay', () => { if (!mode) { mode = 'file'; audio = probe; } }, { once: true });
  probe.addEventListener('error', () => { if (!mode) mode = 'synth'; }, { once: true });

  /* --- soft generated piece: I–vi–IV–V in D, arpeggiated bells over a warm pad --- */
  const midi = n => 440 * Math.pow(2, (n - 69) / 12);
  const CHORDS = [[62, 66, 69, 74], [59, 62, 66, 71], [55, 59, 62, 67], [57, 61, 64, 69]];
  const MELODY = [78, 76, 74, 76, 74, 71, 69, 71, 74, 71, 67, 69, 73, 76, 74, null];
  let step = 0, nextT = 0;
  const SPB = 60 / 64 / 2; // eighth-note seconds

  function initSynth() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0;
    // reverb from generated impulse
    const conv = ctx.createConvolver(), len = ctx.sampleRate * 3.2, ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
    conv.buffer = ir;
    const wet = ctx.createGain(); wet.gain.value = .55;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3800;
    master.connect(lp); lp.connect(ctx.destination); lp.connect(conv); conv.connect(wet); wet.connect(ctx.destination);
  }
  function bell(freq, t, vel = .2, dur = 2.6) {
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vel, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    [[1, 'sine', 1], [2, 'sine', .22], [3.01, 'sine', .06]].forEach(([m, type, amp]) => {
      const o = ctx.createOscillator(), og = ctx.createGain();
      o.type = type; o.frequency.value = freq * m; og.gain.value = amp;
      o.connect(og); og.connect(g); o.start(t); o.stop(t + dur + .1);
    });
    g.connect(master);
  }
  function pad(notes, t, dur) {
    notes.forEach(n => {
      [-4, 4].forEach(det => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'triangle'; o.frequency.value = midi(n - 12); o.detune.value = det;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.018, t + 1.4);
        g.gain.setValueAtTime(.018, t + dur - .8); g.gain.linearRampToValueAtTime(0, t + dur + .6);
        o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .7);
      });
    });
  }
  function schedule() {
    while (nextT < ctx.currentTime + .4) {
      const bar = Math.floor(step / 16) % 4, chord = CHORDS[bar], i = step % 16;
      if (i === 0) { pad(chord, nextT, 16 * SPB); bell(midi(chord[0] - 12), nextT, .14, 4); }
      const pattern = [0, 1, 2, 3, 2, 1, 2, 3];
      bell(midi(chord[pattern[i % 8]] + (i % 8 === 3 ? 12 : 0)), nextT, .05 + (i % 4 === 0 ? .03 : 0), 1.8);
      if (i % 4 === 0) { const m = MELODY[(Math.floor(step / 4)) % MELODY.length]; if (m) bell(midi(m), nextT + .01, .11, 3.2); }
      nextT += SPB; step++;
    }
  }
  function play() {
    if (mode === 'file' && audio) {
      audio.volume = 0; audio.play().catch(() => {});
      let v = 0; const f = setInterval(() => { v = Math.min(.8, v + .04); audio.volume = v; if (v >= .8) clearInterval(f); }, 90);
    } else {
      if (!ctx) initSynth();
      ctx.resume();
      nextT = ctx.currentTime + .1;
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
      master.gain.linearRampToValueAtTime(.9, ctx.currentTime + 2.5);
      schedule(); timer = setInterval(schedule, 120);
    }
    playing = true; btn.classList.add('playing'); btn.setAttribute('aria-pressed', 'true');
  }
  function pause() {
    if (mode === 'file' && audio) audio.pause();
    else if (ctx) {
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
      master.gain.linearRampToValueAtTime(0, ctx.currentTime + .6);
      clearInterval(timer); setTimeout(() => !playing && ctx.suspend(), 700);
    }
    playing = false; btn.classList.remove('playing'); btn.setAttribute('aria-pressed', 'false');
  }
  btn.addEventListener('click', () => (playing ? pause() : play()));
  document.addEventListener('visibilitychange', () => { if (document.hidden && playing) pause(); });
  return { play: () => { if (!mode) mode = probe.readyState >= 2 ? 'file' : 'synth', audio = mode === 'file' ? probe : null; play(); } };
})();

/* =========================================================
   REVEAL ON SCROLL
   ========================================================= */
const io = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { (e.target.__rev || e.target).classList.add('in'); io.unobserve(e.target); } });
}, { rootMargin: '0px 0px -8% 0px', threshold: .12 });

const ioSplit = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('go'); ioSplit.unobserve(e.target); } });
}, { threshold: .3 });
function startReveals() {
  $$('.hero .reveal').forEach(el => el.classList.add('in'));
  $('.names').classList.add('go');
  $$('.reveal').filter(el => !el.closest('.hero')).forEach(el => {
    // clip-path hides the element from IntersectionObserver, so watch a stand-in
    if (el.classList.contains('arch')) { const s = el.parentElement; s.__rev = el; io.observe(s); }
    else io.observe(el);
  });
  $$('.split').filter(el => !el.closest('.hero')).forEach(el => ioSplit.observe(el));
}

/* =========================================================
   SCROLL EFFECTS: rose curtain parts, garlands drift
   ========================================================= */
const curtain = $('#curtain'), wallL = $('#wallL'), wallR = $('#wallR'), reveal = $('#curtainReveal');
const gTop = $('.garland-top'), couple = $('.couple'), heroBody = $('.hero-body'), progress = $('#progress'), archInner = $('#archInner');
let ticking = false, lastY = scrollY;
function onScroll() {
  if (ticking) return; ticking = true;
  requestAnimationFrame(() => {
    ticking = false;
    const vh = innerHeight;
    const r = curtain.getBoundingClientRect();
    const p = clamp(-r.top / (r.height - vh));
    const e = ease(clamp((p - .04) / .5));
    const sc = 1 + e * .18;
    wallL.style.transform = `translate3d(${-e * 108}%,0,0) scale(${sc})`;
    wallR.style.transform = `translate3d(${e * 108}%,0,0) scale(${-sc},${sc})`;
    const o = clamp((p - .08) / .32);
    reveal.style.opacity = o;
    reveal.style.transform = `translate3d(0,${(1 - o) * 30}px,0) scale(${.9 + o * .1})`;
    const y = scrollY;
    if (y < vh * 1.2) {
      gTop.style.translate = `0 ${-y * .18}px`;
      couple.style.translate = `0 ${y * .12}px`;
      heroBody.style.translate = `0 ${y * .28}px`;
      heroBody.style.opacity = clamp(1 - y / (vh * .75));
    }
    const max = document.documentElement.scrollHeight - vh;
    progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    const ar = archInner.getBoundingClientRect();
    if (ar.bottom > 0 && ar.top < vh) { const tf = `scale(1.08) translate3d(0,${((ar.top + ar.height / 2) / vh - .5) * -22}px,0)`; for (const c of archInner.children) c.style.transform = tf; }
    Petals.gust(y - lastY); lastY = y;
  });
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);

/* =========================================================
   COUNTDOWN
   ========================================================= */
(function countdown() {
  const target = new Date(CONFIG.event.start).getTime();
  const els = Object.fromEntries($$('.cd-num').map(el => [el.dataset.u, el]));
  const cur = {};
  function set(u, val) {
    const v = String(val).padStart(2, '0');
    if (cur[u] === v) return;
    const el = els[u];
    const old = el.querySelector('.v:not(.out)');
    const nu = document.createElement('span'); nu.className = 'v enter'; nu.textContent = v;
    el.appendChild(nu);
    if (old && cur[u] !== undefined && !reduced) {
      old.classList.add('out');
      setTimeout(() => old.remove(), 650);
      requestAnimationFrame(() => requestAnimationFrame(() => nu.classList.remove('enter')));
    } else { if (old) old.remove(); nu.classList.remove('enter'); }
    cur[u] = v;
  }
  els.d.textContent = els.h.textContent = els.m.textContent = els.s.textContent = '';
  function tick() {
    let diff = Math.max(0, target - Date.now());
    if (diff === 0) { $('#countdown').hidden = true; $('#cdDone').hidden = false; return; }
    const d = Math.floor(diff / 864e5); diff -= d * 864e5;
    const h = Math.floor(diff / 36e5); diff -= h * 36e5;
    const m = Math.floor(diff / 6e4); diff -= m * 6e4;
    set('d', d); set('h', h); set('m', m); set('s', Math.floor(diff / 1e3));
    setTimeout(tick, 1000 - (Date.now() % 1000) + 5);
  }
  tick();
})();

/* =========================================================
   SAVE THE DATE (.ics) + SHARE
   ========================================================= */
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2600);
}
$('#addCal').addEventListener('click', () => {
  const f = d => new Date(d).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Barat Invitation//EN', 'BEGIN:VEVENT',
    'UID:barat-20261227@invite', `DTSTAMP:${f(Date.now())}`,
    `DTSTART:${f(CONFIG.event.start)}`, `DTEND:${f(CONFIG.event.end)}`,
    `SUMMARY:${CONFIG.event.title} · ${CONFIG.groom} & ${CONFIG.bride}`,
    `LOCATION:${CONFIG.event.venue}`,
    'DESCRIPTION:You are warmly invited to the Barat ceremony.',
    'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', 'DESCRIPTION:Barat tomorrow', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  a.download = 'Barat-27-Dec-2026.ics';
  document.body.appendChild(a); a.click(); a.remove();
  toast('Date saved to your calendar ✨');
});
$('#share').addEventListener('click', async () => {
  const text = `You're invited to the Barat of ${CONFIG.groom} & ${CONFIG.bride}\nSaturday, 27 December 2026 · 1:00 PM\n${CONFIG.event.venue}`;
  const url = location.protocol.startsWith('http') ? location.href : '';
  if (navigator.share) { try { await navigator.share({ title: document.title, text, url }); } catch (_) {} return; }
  open('https://wa.me/?text=' + encodeURIComponent(text + (url ? '\n' + url : '')), '_blank');
});

/* =========================================================
   OPEN THE INVITATION
   ========================================================= */
const cover = $('#cover');
function openInvite(withMusic) {
  if (cover.classList.contains('opening')) return;
  cover.classList.add('opening');
  document.body.classList.add('opened');
  if (withMusic) Music.play();
  Petals.start(true);
  const sb = $('#seal').getBoundingClientRect();
  setTimeout(() => Petals.burst(sb.left + sb.width / 2, sb.top + sb.height / 2), 120);
  setTimeout(startReveals, 450);
  setTimeout(() => { cover.classList.add('gone'); document.body.classList.remove('locked'); onScroll(); }, reduced ? 300 : 1700);
}
$('#seal').addEventListener('click', () => openInvite(true));

// preview helpers: ?open skips the cover, ?y=1200 jumps to a scroll position
if (params.has('open') || params.has('y')) {
  cover.classList.add('gone'); document.body.classList.remove('locked'); document.body.classList.add('opened');
  Petals.start(false); startReveals();
  if (params.has('y')) {
    document.documentElement.style.scrollBehavior = 'auto';
    requestAnimationFrame(() => { scrollTo(0, +params.get('y')); onScroll(); $$('.reveal').forEach(el => { const b = el.getBoundingClientRect(); if (b.top < innerHeight) el.classList.add('in'); }); });
  }
}
onScroll();

/* =========================================================
   SILKY WHEEL SCROLLING (desktop mice only; touch stays native)
   ========================================================= */
(function smoothWheel() {
  if (reduced || !matchMedia('(pointer:fine)').matches) return;
  let target = scrollY, cur = scrollY, active = false;
  document.documentElement.style.scrollBehavior = 'auto';
  const maxY = () => document.documentElement.scrollHeight - innerHeight;
  function loop() {
    cur += (target - cur) * .085;
    if (Math.abs(target - cur) < .4) { cur = target; active = false; }
    scrollTo(0, cur);
    if (active) requestAnimationFrame(loop);
  }
  addEventListener('wheel', e => {
    if (e.ctrlKey || document.body.classList.contains('locked')) return;
    e.preventDefault();
    const d = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaMode === 2 ? e.deltaY * innerHeight : e.deltaY;
    if (!active) { target = cur = scrollY; }
    target = clamp(target + d, 0, maxY());
    if (!active) { active = true; requestAnimationFrame(loop); }
  }, { passive: false });
  addEventListener('scroll', () => { if (!active) target = cur = scrollY; }, { passive: true });
})();
