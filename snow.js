(function () {
  const c = document.getElementById('snow');
  if (!c) return;
  const ctx = c.getContext('2d');
  let w, h, flakes = [];
  function resize() {
    const d = window.devicePixelRatio || 1;
    w = innerWidth; h = innerHeight;
    c.width = w * d; c.height = h * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    const n = Math.min(170, Math.floor(w * h / 11000));
    while (flakes.length < n) flakes.push(make(true));
    flakes.length = n;
  }
  // z — «глубина»: дальние снежинки мелкие, тусклые и очень медленные
  function make(rand) {
    const z = Math.random();
    return { x: Math.random() * w, y: rand ? Math.random() * h : -12,
      r: 0.8 + z * 2.8, v: 12 + z * 26,           // скорость, px в секунду
      ph: Math.random() * 6.283, sw: 0.25 + Math.random() * 0.35, amp: 10 + z * 22,
      a: 0.25 + z * 0.65 };
  }
  let last = performance.now();
  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    ctx.clearRect(0, 0, w, h);
    for (const f of flakes) {
      f.y += f.v * dt;
      f.ph += f.sw * dt;
      const x = f.x + Math.sin(f.ph) * f.amp;       // плавное покачивание
      if (f.y > h + 12) Object.assign(f, make(false));
      ctx.beginPath();
      ctx.fillStyle = 'rgba(255,255,255,' + f.a + ')';
      ctx.shadowColor = 'rgba(180,210,255,.8)';
      ctx.shadowBlur = f.r * 2.5;
      ctx.arc(x, f.y, f.r, 0, 6.283);
      ctx.fill();
    }
    requestAnimationFrame(tick);
  }
  addEventListener('resize', resize);
  resize(); requestAnimationFrame(tick);

  // генератор уникальных сугробов и свисаний для каждого .snowy-элемента
  function rng(seed) {
    let s = seed >>> 0 || 1;
    return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }
  function makeSnowCap(seed, small) {
    const r = rng(seed);
    const W = small ? 190 : 280, H = 42, base = 16;
    const pts = small ? 4 : 6 + Math.floor(r() * 3);
    const step = W / pts;
    let d = `M0 ${base}`;
    for (let i = 0; i < pts; i++) {
      const x1 = (i * step + step * (0.25 + r() * 0.25)).toFixed(1);
      const y1 = (3 + r() * 9).toFixed(1);
      const x2 = ((i + 1) * step).toFixed(1);
      const y2 = (i === pts - 1 ? base : 9 + r() * 7).toFixed(1);
      d += ` Q${x1} ${y1} ${x2} ${y2}`;
    }
    const drips = [];
    const count = small ? 2 + Math.floor(r() * 2) : 3 + Math.floor(r() * 4);
    for (let i = 0; i < count; i++) {
      const x = 26 + r() * (W - 52);
      const rad = 1.6 + Math.pow(r(), 1.2) * (small ? 5.0 : 7.5); // ширина от тонких сосулек до широких языков
      if (drips.some(p => Math.abs(p.x - x) < p.rad + rad + 10)) continue;
      drips.push({ x, rad, len: 3 + r() * (small ? 6 : 12) });
    }
    drips.sort((a, b) => b.x - a.x);
    d += ` L${W} ${base + 1}`;
    for (const p of drips) {
      const xR = (p.x + p.rad).toFixed(1), xL = (p.x - p.rad).toFixed(1);
      const yB = (base + 1 + p.len).toFixed(1), rad = p.rad.toFixed(1);
      d += ` L${xR} ${base + 1} L${xR} ${yB} a${rad} ${rad} 0 0 1 -${(p.rad * 2).toFixed(1)} 0 L${xL} ${base + 1}`;
    }
    d += ` L0 ${base + 1} Z`;
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${W} ${H}' preserveAspectRatio='none'><path fill='white' d='${d}'/></svg>`;
    return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
  }
  window.applySnowCaps = function () {
    document.querySelectorAll('.snowy').forEach((el, idx) => {
      if (el.dataset.snowApplied) return;
      const seed = Number(el.dataset.snowSeed) || (idx + 1) * 9301 + 49297;
      el.style.setProperty('--snow-bg', makeSnowCap(seed, el.classList.contains('small')));
      el.dataset.snowApplied = '1';
    });
  };
  applySnowCaps();
})();
