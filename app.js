/* =========================================================
   유니스의 크리스마스 카드 — 인터랙션 · 눈 · 별 · 오르골
   자체 작성 코드 (2026)
   ========================================================= */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const TAU = Math.PI * 2;
  const rand = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const body = document.body;
  const treeWrap = $('#treeWrap');
  const starBtn = $('#starBtn');
  const giftBtn = $('#giftBtn');
  const cardLayer = $('#cardLayer');
  const card = $('#card');
  const cardClose = $('#cardClose');
  const reopenBtn = $('#reopenBtn');
  const muteBtn = $('#muteBtn');
  const toastEl = $('#toast');
  const copyBtn = $('#copyBtn');
  const gmailBtn = $('#gmailBtn');
  const mailtoBtn = $('#mailtoBtn');
  const glintBox = $('#treeGlints');

  /* ---------- 답장 링크 (yj6196@gmail.com) ---------- */
  const TO = 'yj6196@gmail.com';
  const SUBJECT = '메리 크리스마스! 유니스에게 답장 (세목골)';
  const MAIL_BODY = '메리 크리스마스! 유니스의 카드 잘 받았어요. 고마워요 :)';
  const GMAIL_URL = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + TO + '&su=' + encodeURIComponent(SUBJECT);
  const MAILTO_URL = 'mailto:' + TO + '?subject=' + encodeURIComponent(SUBJECT) + '&body=' + encodeURIComponent(MAIL_BODY);
  gmailBtn.href = GMAIL_URL;
  mailtoBtn.href = MAILTO_URL;

  /* =======================================================
     오르골 음악 (Web Audio · 직접 만든 잔잔한 멜로디)
     ======================================================= */
  const Music = (() => {
    let ctx = null, master = null, timer = null;
    let muted = false, started = false, nextIdx = 0, loopStart = 0;
    let noteCount = 0;

    const BEAT = 0.72;                 // 3/4 박자, 한 마디 2.16초
    const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

    // 화음: D · Bm · G · A
    const CH = {
      D:  { r: 62, f: 69, t: 66, o: 74 },
      Bm: { r: 59, f: 66, t: 62, o: 71 },
      G:  { r: 55, f: 62, t: 59, o: 67 },
      A:  { r: 57, f: 64, t: 61, o: 69 },
    };
    // 10마디: 멜로디 8마디 + 화음만 있는 2마디 (G → A 로 이어져 처음으로)
    const BARS = [
      { ch: 'D',  mel: [81, 86, 90] },   // A5  D6  F#6
      { ch: 'Bm', mel: [83, 81, 78] },   // B5  A5  F#5
      { ch: 'G',  mel: [79, 83, 86] },   // G5  B5  D6
      { ch: 'A',  mel: [88, 85, 81] },   // E6  C#6 A5
      { ch: 'D',  mel: [86, 90, 93] },   // D6  F#6 A6
      { ch: 'G',  mel: [86, 83, 79] },   // D6  B5  G5
      { ch: 'A',  mel: [81, 85, 88] },   // A5  C#6 E6
      { ch: 'D',  mel: [86, 78, 74] },   // D6  F#5 D5
      { ch: 'G',  mel: [] },
      { ch: 'A',  mel: [] },
    ];
    const TOTAL_BEATS = BARS.length * 3;

    const events = [];
    BARS.forEach((bar, bi) => {
      const c = CH[bar.ch];
      const arp = [c.r, c.f, c.o, c.t, c.o, c.f];
      arp.forEach((m, k) => events.push({ t: bi * 3 + k * 0.5, m, type: 'arp' }));
      bar.mel.forEach((m, k) => events.push({ t: bi * 3 + k, m, type: 'mel' }));
      events.push({ t: bi * 3, m: c.r - 12, type: 'bass' });
    });
    events.sort((a, b) => a.t - b.t);

    function ensureCtx() {
      if (ctx) return true;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      try {
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = muted ? 0 : 0.6;

        const tone = ctx.createBiquadFilter();
        tone.type = 'lowpass';
        tone.frequency.value = 5600;

        const delay = ctx.createDelay(1.0);
        delay.delayTime.value = 0.36;
        const fb = ctx.createGain();
        fb.gain.value = 0.32;
        const wet = ctx.createGain();
        wet.gain.value = 0.24;

        master.connect(tone);
        tone.connect(ctx.destination);
        tone.connect(delay);
        delay.connect(fb);
        fb.connect(delay);
        delay.connect(wet);
        wet.connect(ctx.destination);
        return true;
      } catch (e) {
        ctx = null;
        return false;
      }
    }

    // 오르골 · 차임벨 한 음
    function bell(freq, t, vol, dur) {
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      g.connect(master);

      const partials = [
        { mul: 1, gain: 1, type: 'sine' },
        { mul: 2.0, gain: 0.26, type: 'sine' },
        { mul: 4.02, gain: 0.07, type: 'sine' },
      ];
      partials.forEach((p) => {
        const o = ctx.createOscillator();
        const pg = ctx.createGain();
        o.type = p.type;
        o.frequency.value = freq * p.mul;
        pg.gain.value = p.gain;
        o.connect(pg);
        pg.connect(g);
        o.start(t);
        o.stop(t + dur + 0.05);
      });
    }

    function bassPad(freq, t) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'triangle';
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.035, t + 0.4);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
      o.connect(g);
      g.connect(master);
      o.start(t);
      o.stop(t + 2.5);
    }

    function playEvent(ev, when) {
      const f = mtof(ev.m);
      if (ev.type === 'mel') bell(f, when, 0.15, 2.0);
      else if (ev.type === 'arp') bell(f, when, 0.055, 1.35);
      else bassPad(f, when);
    }

    function schedule() {
      if (!ctx || !started || ctx.state !== 'running') return;
      const now = ctx.currentTime;
      let guard = 0;
      while (guard++ < 64) {
        const ev = events[nextIdx];
        const when = loopStart + ev.t * BEAT;
        if (when > now + 0.45) break;
        if (when >= now - 0.08) playEvent(ev, Math.max(when, now + 0.01));
        nextIdx++;
        if (nextIdx >= events.length) {
          nextIdx = 0;
          loopStart += TOTAL_BEATS * BEAT + 0.7; // 마지막 음의 여운
        }
      }
    }

    function start() {
      if (!ensureCtx()) return;
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      if (started) return;
      started = true;
      loopStart = ctx.currentTime + 0.18;
      nextIdx = 0;
      timer = setInterval(schedule, 80);
      sparkle([86, 90, 93, 98], 0.06, 0.15, 1.8); // 별이 켜질 때의 작은 차임
    }

    function sparkle(notes, step, vol, dur) {
      if (!ensureCtx()) return;
      const t0 = ctx.currentTime + 0.02;
      notes.forEach((m, i) => bell(mtof(m), t0 + i * step, vol, dur));
    }

    function giftOpen() {
      if (!ctx) return;
      const t0 = ctx.currentTime + 0.04;
      [90, 93, 95, 98, 102, 105].forEach((m, i) => bell(mtof(m), t0 + i * 0.055, 0.12, 1.5));
      // 폭죽 같은 작은 노이즈 스파클
      try {
        const len = Math.floor(ctx.sampleRate * 0.5);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.4);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 5200;
        bp.Q.value = 0.9;
        const g = ctx.createGain();
        g.gain.value = 0.11;
        src.connect(bp);
        bp.connect(g);
        g.connect(master);
        src.start(t0 + 0.18);
      } catch (e) { /* 소리 장식은 실패해도 계속 */ }
    }

    function setMuted(m) {
      muted = m;
      if (ctx && master) {
        master.gain.setTargetAtTime(m ? 0 : 0.6, ctx.currentTime, 0.04);
      }
      if (!m && ctx && started && ctx.state === 'suspended') ctx.resume().catch(() => {});
    }

    document.addEventListener('visibilitychange', () => {
      if (!ctx || !started) return;
      if (document.hidden) ctx.suspend().catch(() => {});
      else if (!muted) ctx.resume().catch(() => {});
    });

    return {
      start, sparkle, giftOpen, setMuted,
      isMuted: () => muted,
      isStarted: () => started,
    };
  })();

  /* =======================================================
     잔디 장식: 트리 위 반짝임 (glint)
     ======================================================= */
  (function buildGlints() {
    if (!glintBox) return;
    const spots = [
      [34, 30], [64, 34], [45, 46], [58, 52], [30, 58], [70, 62],
      [42, 68], [56, 74], [36, 78], [66, 80], [50, 86], [28, 40],
    ];
    spots.forEach(([x, y], i) => {
      const s = document.createElement('span');
      s.className = 'glint';
      s.style.left = (x + rand(-2.5, 2.5)) + '%';
      s.style.top = (y + rand(-2.5, 2.5)) + '%';
      const size = rand(7, 14);
      s.style.width = size.toFixed(1) + 'px';
      s.style.animationDuration = rand(2.4, 4.2).toFixed(2) + 's';
      s.style.animationDelay = (-rand(0, 3.4)).toFixed(2) + 's';
      glintBox.appendChild(s);
    });
  })();

  /* =======================================================
     캔버스: 별 · 눈 · 반짝이(폭죽)
     ======================================================= */
  const starsCv = $('#stars');
  const snowCv = $('#snow');
  const fxCv = $('#fx');
  const sctx = starsCv.getContext('2d');
  const nctx = snowCv.getContext('2d');
  const fctx = fxCv.getContext('2d');

  let W = 0, H = 0, DPR = 1;
  let stars = [];
  let flakes = [];
  let particles = [];
  let shoot = null;
  let nextShootAt = 3;
  let lastTs = 0, timeSec = 0;

  function sizeCanvas(c, ctx) {
    c.width = Math.round(W * DPR);
    c.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  function buildStars() {
    stars = [];
    const n = clamp(Math.round((W * H) / 5200), 46, 260);
    for (let i = 0; i < n; i++) {
      const big = Math.random() < 0.07;
      stars.push({
        x: rand(0, W),
        y: Math.pow(Math.random(), 1.3) * H * 0.84,
        r: big ? rand(1.25, 1.9) : rand(0.35, 1.05),
        base: big ? rand(0.75, 1) : rand(0.3, 0.85),
        spd: rand(0.5, 2.1),
        ph: rand(0, TAU),
        warm: Math.random() < 0.28,
        big,
      });
    }
  }

  function buildFlakes() {
    flakes = [];
    const density = reduceMotion ? 16000 : 9000;
    const n = clamp(Math.round((W * H) / density), 22, reduceMotion ? 70 : 150);
    const sc = clamp(W / 420, 0.68, 1.25);
    for (let i = 0; i < n; i++) {
      flakes.push({
        x: rand(0, W),
        y: rand(0, H),
        r: (0.65 + Math.pow(Math.random(), 1.7) * 2.5) * sc,
        sp: (reduceMotion ? 14 : 20 + rand(0, 44)) * sc,
        drift: rand(-9, 9),
        sway: rand(6, 24),
        ph: rand(0, TAU),
        a: rand(0.4, 0.95),
      });
    }
  }

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    sizeCanvas(starsCv, sctx);
    sizeCanvas(snowCv, nctx);
    sizeCanvas(fxCv, fctx);
    buildStars();
    buildFlakes();
  }

  function drawStars(t) {
    sctx.clearRect(0, 0, W, H);
    for (const s of stars) {
      const a = clamp(s.base * (0.58 + 0.42 * Math.sin(t * s.spd + s.ph)), 0, 1);
      if (a <= 0.01) continue;
      sctx.globalAlpha = a;
      sctx.fillStyle = s.warm ? '#ffeac8' : '#e2ecff';
      sctx.beginPath();
      sctx.arc(s.x, s.y, s.r, 0, TAU);
      sctx.fill();
      if (s.big) {
        sctx.globalAlpha = a * 0.55;
        sctx.strokeStyle = sctx.fillStyle;
        sctx.lineWidth = 0.8;
        const l = s.r * 3.2;
        sctx.beginPath();
        sctx.moveTo(s.x - l, s.y); sctx.lineTo(s.x + l, s.y);
        sctx.moveTo(s.x, s.y - l); sctx.lineTo(s.x, s.y + l);
        sctx.stroke();
      }
    }
    sctx.globalAlpha = 1;

    // 가끔 흐르는 별똥별
    if (!reduceMotion) {
      if (!shoot && t > nextShootAt) {
        const x0 = rand(W * 0.15, W * 0.85);
        const y0 = rand(H * 0.04, H * 0.3);
        shoot = { x: x0, y: y0, vx: rand(-1, 1) > 0 ? rand(260, 380) : -rand(260, 380), vy: rand(120, 190), born: t, life: 0.85 };
      }
      if (shoot) {
        const k = (t - shoot.born) / shoot.life;
        if (k >= 1) {
          shoot = null;
          nextShootAt = t + rand(7, 15);
        } else {
          const hx = shoot.x + shoot.vx * (t - shoot.born);
          const hy = shoot.y + shoot.vy * (t - shoot.born);
          const tx = hx - shoot.vx * 0.22;
          const ty = hy - shoot.vy * 0.22;
          const grad = sctx.createLinearGradient(hx, hy, tx, ty);
          grad.addColorStop(0, `rgba(255,246,220,${0.95 * (1 - k)})`);
          grad.addColorStop(1, 'rgba(255,246,220,0)');
          sctx.strokeStyle = grad;
          sctx.lineWidth = 1.7;
          sctx.lineCap = 'round';
          sctx.beginPath();
          sctx.moveTo(hx, hy);
          sctx.lineTo(tx, ty);
          sctx.stroke();
        }
      }
    }
  }

  function drawSnow(dt, t) {
    nctx.clearRect(0, 0, W, H);
    nctx.fillStyle = '#ffffff';
    for (const f of flakes) {
      f.y += f.sp * dt;
      f.x += (f.drift + Math.cos(t * 0.8 + f.ph) * f.sway * 0.55) * dt;
      if (f.y > H + 6) { f.y = -6; f.x = rand(0, W); }
      if (f.x < -6) f.x = W + 6; else if (f.x > W + 6) f.x = -6;
      nctx.globalAlpha = f.a * (0.82 + 0.18 * Math.sin(t * 1.3 + f.ph));
      nctx.beginPath();
      nctx.arc(f.x, f.y, f.r, 0, TAU);
      nctx.fill();
    }
    nctx.globalAlpha = 1;
  }

  /* ---------- 금빛 반짝이 (선물상자 열릴 때) ---------- */
  const FX_COLORS = ['#ffd76a', '#ffe9a8', '#ffb347', '#fff6d8', '#ff9a86', '#ef5a5a', '#8fe8d0', '#bfe2ff', '#f7c8ff'];

  function burst(x, y, opts = {}) {
    const count = opts.count || clamp(Math.round(120 + Math.min(W, 900) / 10), 100, 200);
    const power = opts.power || 1;
    for (let i = 0; i < count; i++) {
      const ang = -Math.PI / 2 + rand(-1.05, 1.05);
      const sp = (opts.inner ? rand(70, 260) : rand(150, 520)) * power * clamp(H / 760, 0.72, 1.15);
      const kindR = Math.random();
      particles.push({
        x: x + rand(-26, 26),
        y: y + rand(-8, 8),
        vx: Math.cos(ang) * sp + rand(-40, 40),
        vy: Math.sin(ang) * sp,
        g: rand(360, 520),
        drag: 0.988,
        r: rand(2, 4.6),
        w: rand(3, 7),
        h: rand(1.6, 3.2),
        color: pick(FX_COLORS),
        kind: kindR < 0.45 ? 'circle' : kindR < 0.78 ? 'strip' : 'star',
        rot: rand(0, TAU),
        vr: rand(-7, 7),
        life: rand(1.5, 3.0),
        age: 0,
        tw: rand(5, 12),
        delay: opts.inner ? 0 : rand(0, 0.08),
      });
    }
    // 아래로 천천히 떨어지는 금빛 가루
    const dust = opts.dust === undefined ? 46 : opts.dust;
    for (let i = 0; i < dust; i++) {
      particles.push({
        x: x + rand(-70, 70),
        y: y + rand(-20, 20),
        vx: rand(-46, 46),
        vy: rand(-180, -40),
        g: rand(70, 130),
        drag: 0.985,
        r: rand(1.2, 2.6),
        color: pick(['#ffe9a8', '#ffd76a', '#fff6d8']),
        kind: 'circle',
        rot: 0,
        vr: 0,
        life: rand(2.4, 4.2),
        age: 0,
        tw: rand(7, 14),
        delay: rand(0, 0.25),
      });
    }
  }

  function drawFx(dt, t) {
    fctx.clearRect(0, 0, W, H);
    if (!particles.length) return;
    const dragFrame = Math.pow(0.988, dt * 60);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      if (p.delay > 0) { p.delay -= dt; continue; }
      p.age += dt;
      if (p.age >= p.life || p.y > H + 30) { particles.splice(i, 1); continue; }
      p.vx *= dragFrame;
      p.vy = p.vy * dragFrame + p.g * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      const fadeIn = clamp(p.age / 0.08, 0, 1);
      const fadeOut = clamp((p.life - p.age) / 0.7, 0, 1);
      const flick = 0.78 + 0.22 * Math.sin(p.age * p.tw + p.rot);
      const alpha = fadeIn * fadeOut * flick * (p.kind === 'circle' ? 0.95 : 1);
      if (alpha <= 0.01) continue;
      fctx.globalAlpha = alpha;
      fctx.fillStyle = p.color;
      if (p.kind === 'circle') {
        fctx.beginPath();
        fctx.arc(p.x, p.y, p.r, 0, TAU);
        fctx.fill();
      } else if (p.kind === 'strip') {
        fctx.save();
        fctx.translate(p.x, p.y);
        fctx.rotate(p.rot);
        fctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * (0.5 + 0.5 * Math.abs(Math.cos(p.age * 6 + p.rot))));
        fctx.restore();
      } else {
        fctx.save();
        fctx.translate(p.x, p.y);
        fctx.rotate(p.rot * 0.6);
        const s = p.r * 2.1;
        fctx.beginPath();
        fctx.moveTo(0, -s);
        fctx.quadraticCurveTo(s * 0.16, -s * 0.16, s, 0);
        fctx.quadraticCurveTo(s * 0.16, s * 0.16, 0, s);
        fctx.quadraticCurveTo(-s * 0.16, s * 0.16, -s, 0);
        fctx.quadraticCurveTo(-s * 0.16, -s * 0.16, 0, -s);
        fctx.fill();
        fctx.restore();
      }
    }
    fctx.globalAlpha = 1;
  }

  /* ---------- 메인 애니메이션 루프 ---------- */
  let rafId = 0;
  function loop(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min((ts - lastTs) / 1000, 0.05);
    lastTs = ts;
    timeSec += dt;
    drawStars(timeSec);
    drawSnow(dt, timeSec);
    drawFx(dt, timeSec);
    rafId = requestAnimationFrame(loop);
  }
  function startLoop() {
    if (!rafId) { lastTs = 0; rafId = requestAnimationFrame(loop); }
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    } else {
      startLoop();
    }
  });

  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('orientationchange', () => setTimeout(resize, 200));
  resize();
  startLoop();

  /* =======================================================
     3단계 인터랙션
     ======================================================= */
  let stage = 1;

  function gapFor(el) {
    const r = el.getBoundingClientRect();
    return { r, x: r.left + r.width * 0.5, y: r.top + r.height * 0.5 };
  }

  function lightTree() {
    if (stage !== 1) return;
    stage = 2;
    body.classList.remove('stage-1');
    body.classList.add('stage-2');
    treeWrap.classList.add('just-lit');
    setTimeout(() => treeWrap.classList.remove('just-lit'), 2400);

    const s = gapFor(starBtn);
    burst(s.x, s.y, { count: 34, power: 0.5, dust: 14, inner: true });

    Music.start();
  }

  function showCard() {
    if (stage === 3) return;
    const wasOpen = body.classList.contains('seen');
    stage = 3;
    body.classList.remove('stage-2');
    body.classList.add('stage-3', 'seen');
    cardLayer.setAttribute('aria-hidden', 'false');
    card.scrollTop = 0;
    if (!wasOpen) {
      const g = giftBtn.getBoundingClientRect();
      const gx = g.left + g.width * 0.5;
      const gy = g.top + g.height * 0.34;
      Music.giftOpen();
      setTimeout(() => { if (stage === 3) burst(gx, gy); }, 230);
      setTimeout(() => { if (stage === 3) burst(gx, gy - 12, { count: 40, power: .62, dust: 14, inner: true, }); }, 480);
    }
    setTimeout(() => { try { card.focus({ preventScroll: true }); } catch (e) {} }, 420);
  }

  function closeCard() {
    if (stage !== 3) return;
    stage = 2;
    body.classList.remove('stage-3');
    body.classList.add('stage-2');
    cardLayer.setAttribute('aria-hidden', 'true');
    try { giftBtn.focus({ preventScroll: true }); } catch (e) {}
  }

  starBtn.addEventListener('click', lightTree);
  giftBtn.addEventListener('click', () => { if (stage === 2) showCard(); });
  cardClose.addEventListener('click', closeCard);
  reopenBtn.addEventListener('click', () => { if (stage === 2) showCard(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && stage === 3) closeCard();
  });

  /* 음소거 */
  muteBtn.addEventListener('click', () => {
    const next = !Music.isMuted();
    Music.setMuted(next);
    muteBtn.classList.toggle('muted', next);
    muteBtn.setAttribute('aria-pressed', String(next));
    muteBtn.setAttribute('aria-label', next ? '음악 켜기' : '음악 끄기');
  });

  /* 카드 링크 복사 + 토스트 */
  let toastTimer = 0;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 1900);
  }

  function legacyCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  copyBtn.addEventListener('click', async () => {
    const url = location.href.split('#')[0];
    let ok = false;
    if (navigator.clipboard && window.isSecureContext) {
      try { await navigator.clipboard.writeText(url); ok = true; } catch (e) { ok = false; }
    }
    if (!ok) ok = legacyCopy(url);
    toast(ok ? '복사했어요!' : '주소를 복사하지 못했어요. 주소창의 링크를 복사해 주세요.');
  });

  /* Gmail 버튼: 새 탭으로 열기 보장 */
  gmailBtn.addEventListener('click', (e) => {
    e.stopPropagation();
  });
})();
