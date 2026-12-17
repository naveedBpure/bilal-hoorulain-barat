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
    dpr = Math.min(1.5, devicePixelRatio || 1);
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
    for (const s of sparks) {
      s.ph += dt * s.sp; s.y += s.dy * dt - wind * .15 * dt;
      if (s.y < -20) { s.y = H + 10; s.x = Math.random() * W; }
      const a = Math.pow(Math.max(0, Math.sin(s.ph)), 6);
      if (a < .02) continue;
      ctx.globalAlpha = a * .9;
      const z = s.s * (.6 + a * .6);
      ctx.drawImage(glint, s.x - z, s.y - z, z * 2, z * 2);
    }
    for (const p of list) {
      p.ph += dt * p.sw; p.flip += dt * (p.vf + Math.abs(wind) * .004); p.rot += dt * p.vr;
      p.kx *= Math.pow(.25, dt); p.ky *= Math.pow(.25, dt);
      p.y += (p.vy + p.ky - wind * .5) * dt;
      p.x += (p.vx + p.kx + Math.sin(p.ph) * 22 + wind * .12) * dt;
      if (p.y > H + 40 || p.y < -H || p.x < -80 || p.x > W + 80) Object.assign(p, spawn(true), { y: -30 });
      ctx.globalAlpha = p.a;
      const c = Math.cos(p.rot), s = Math.sin(p.rot), fx = Math.cos(p.flip) * .9 + .1 * Math.sign(Math.cos(p.flip) || 1);
      ctx.setTransform(dpr * c * fx, dpr * s * fx, -dpr * s, dpr * c, dpr * p.x, dpr * p.y);
      ctx.drawImage(p.img, -p.s, -p.s * 1.18, p.s * 2, p.s * 2.36);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalAlpha = 1;
    requestAnimationFrame(frame);
  }
  function start(burst) {
    resize();
    const n = reduced ? 8 : Math.round(clamp(W * H / 30000, 12, 26));
    list = Array.from({ length: n }, (_, i) => spawn(burst ? true : i % 2));
    sparks = reduced ? [] : Array.from({ length: Math.round(clamp(W * H / 50000, 6, 14)) }, spark);
    running = true; last = performance.now(); requestAnimationFrame(frame);
  }
  // petals explode out of the seal
  function burst(x, y, n = 34) {
    if (reduced) return;
    for (let i = 0; i < n; i++) {
      const p = spawn(false), a = Math.random() * Math.PI * 2, v = 260 + Math.random() * 520;
      Object.assign(p, { x, y, kx: Math.cos(a) * v, ky: Math.sin(a) * v - 120, s: 8 + Math.random() * 10, vr: (Math.random() - .5) * 8 });
      list.push(p);
    }
    setTimeout(() => { list.splice(0, Math.max(0, list.length - Math.round(clamp(W * H / 30000, 12, 26)))); }, 9000);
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
