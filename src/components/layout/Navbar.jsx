import { useEffect, useRef } from 'react';

export default function Navbar({ light, onToggleTheme }) {
  const snowRef = useRef(null);
  const capRef = useRef(null);
  const frostRef = useRef(null);
  const navRef = useRef(null);

  useEffect(() => {
    const fc = frostRef.current, navEl = navRef.current;
    if (!fc || !navEl) return;
    const fctx = fc.getContext('2d');
    if (!fctx) return;
    if (light) { fctx.clearRect(0, 0, fc.width, fc.height); return; }

    function drawFrost() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = navEl.clientWidth || 980, h = navEl.clientHeight || 48;
      fc.width = Math.round(w * dpr);
      fc.height = Math.round(h * dpr);
      fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      fctx.clearRect(0, 0, w, h);

      const isLight = document.documentElement.getAttribute('data-theme') === 'light';
      const rgb = isLight ? '95, 140, 200' : '225, 240, 255';
      let s = 4219;
      const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };

      const drawCrystal = (x, y, ang, len, depth, alpha) => {
        if (depth <= 0 || len < 3) return;
        const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
        fctx.beginPath();
        fctx.moveTo(x, y);
        fctx.lineTo(x2, y2);
        fctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
        fctx.lineWidth = depth === 3 ? 0.95 : depth === 2 ? 0.65 : 0.45;
        fctx.stroke();

        const spurs = depth === 3 ? 4 : 3;
        for (let i = 1; i <= spurs; i++) {
          const t = i / (spurs + 0.5);
          const sx = x + (x2 - x) * t, sy = y + (y2 - y) * t;
          const slen = len * (0.42 - t * 0.14) * (0.8 + rnd() * 0.4);
          const spread = 0.58 + rnd() * 0.22;
          drawCrystal(sx, sy, ang + spread, slen, depth - 1, alpha * 0.78);
          drawCrystal(sx, sy, ang - spread, slen, depth - 1, alpha * 0.78);
        }
      };

      const span = Math.min(240, w * 0.25);
      // Shoot feathery ice crystals from both left and right edges/corners
      for (const side of [-1, 1]) {
        const edgeX = side === -1 ? 0 : w;
        const baseAng = side === -1 ? 0 : Math.PI;
        for (let i = 0; i < 16; i++) {
          const y = rnd() * h;
          const ang = baseAng + (rnd() - 0.5) * 1.15;
          const len = 18 + rnd() * 34;
          drawCrystal(edgeX, y, ang, len, 3, (isLight ? 0.2 : 0.24) * (0.7 + rnd() * 0.5));
        }
        for (let i = 0; i < 14; i++) {
          const x = side === -1 ? rnd() * span * 0.75 : w - rnd() * span * 0.75;
          const fromTop = rnd() < 0.5;
          const y = fromTop ? 0 : h;
          const ang = (fromTop ? Math.PI / 2 : -Math.PI / 2) + side * -0.45 + (rnd() - 0.5) * 0.7;
          drawCrystal(x, y, ang, 12 + rnd() * 22, 2, isLight ? 0.16 : 0.2);
        }
        // Fine frosted glass grain speckles
        for (let i = 0; i < 360; i++) {
          const d = Math.pow(rnd(), 1.8) * span;
          const x = side === -1 ? d : w - d;
          const y = rnd() * h;
          const fade = 1 - d / span;
          fctx.fillStyle = `rgba(${rgb}, ${(fade * (0.08 + rnd() * 0.22)).toFixed(3)})`;
          fctx.fillRect(x, y, 0.7 + rnd() * 0.9, 0.7 + rnd() * 0.9);
        }
      }
    }

    drawFrost();
    const ro = new ResizeObserver(drawFrost);
    ro.observe(navEl);
    return () => ro.disconnect();
  }, [light]);

  useEffect(() => {
    const cv = snowRef.current;
    const cap = capRef.current;
    const navEl = navRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const cctx = cap ? cap.getContext('2d') : null;
    if (!ctx) return;
    if (light) {
      ctx.clearRect(0, 0, cv.width, cv.height);
      if (cctx && cap) cctx.clearRect(0, 0, cap.width, cap.height);
      return;
    }
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, dpr = 1, raf = 0, last = 0, elapsed = 0, cw = 0, ch = 36, pillR = 24;
    const GROW_SECONDS = 15, TOP_PAD = 12;
    const BINS = 160;
    const drift = new Float32Array(BINS);
    const maxH = new Float32Array(BINS);
    // Build an organic uneven max profile matching the reference snow drift
    for (let i = 0; i < BINS; i++) {
      const u = i / (BINS - 1);
      const edge = Math.pow(Math.max(0, Math.sin(u * Math.PI)), 0.55);
      const bump =
        0.72 +
        0.13 * Math.sin(u * 23.1 + 0.7) +
        0.09 * Math.sin(u * 57.3 + 2.1) +
        0.06 * Math.cos(u * 113.7 + 0.4);
      maxH[i] = 9.5 * edge * bump;
      drift[i] = reduced ? maxH[i] : 0;
    }
    if (navEl) navEl.style.setProperty('--snow-pile', reduced ? '1' : '0');

    function pillBaseY(x) {
      const r = Math.min(pillR, cw * 0.5);
      if (x < r) {
        const dx = r - x;
        return TOP_PAD + (r - Math.sqrt(Math.max(0, r * r - dx * dx)));
      }
      if (x > cw - r) {
        const dx = x - (cw - r);
        return TOP_PAD + (r - Math.sqrt(Math.max(0, r * r - dx * dx)));
      }
      return TOP_PAD;
    }

    function drawCap() {
      if (!cctx || !cap) return;
      if (navEl && (Math.abs((cap.clientWidth || 0) - cw) > 1 || Math.abs((navEl.clientHeight || 48) * 0.5 - pillR) > 1)) {
        resize();
        return;
      }
      if (!cw) return;
      cctx.clearRect(0, 0, cw, ch);
      let hasSnow = false;
      for (let i = 0; i < BINS; i++) { if (drift[i] > 0.05) { hasSnow = true; break; } }
      if (!hasSnow) return;
      const grad = cctx.createLinearGradient(0, 2, 0, ch * 0.65);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.55, '#e4effd');
      grad.addColorStop(1, '#bdd4f4');
      cctx.beginPath();
      for (let i = 0; i < BINS; i++) {
        const x = (i / (BINS - 1)) * cw;
        const y = pillBaseY(x) - drift[i];
        if (i === 0) cctx.moveTo(x, y);
        else cctx.lineTo(x, y);
      }
      for (let i = BINS - 1; i >= 0; i--) {
        const x = (i / (BINS - 1)) * cw;
        cctx.lineTo(x, pillBaseY(x));
      }
      cctx.closePath();
      cctx.fillStyle = grad;
      cctx.fill();
    }

    function depositAt(normX, amount, pile) {
      const center = Math.max(0, Math.min(BINS - 1, Math.round(normX * (BINS - 1))));
      for (let k = -3; k <= 3; k++) {
        const idx = center + k;
        if (idx < 0 || idx >= BINS) continue;
        const u = idx / (BINS - 1);
        const dist = Math.abs(u - 0.5) * 2;
        const delay = dist > 0.65 ? ((dist - 0.65) / 0.35) * 0.6 : 0;
        const localScale = Math.max(0, Math.min(1, (pile - delay) / (1 - delay)));
        const wgt = Math.exp(-(k * k) / 3.2);
        drift[idx] = Math.min(maxH[idx] * localScale, drift[idx] + amount * wgt);
      }
    }

    const flakes = [];

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = cv.clientWidth || Math.min(1020, window.innerWidth);
      h = cv.clientHeight || 72;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (cap && cctx) {
        cw = cap.clientWidth || Math.min(980, w);
        pillR = (navEl ? navEl.clientHeight : 48) * 0.5;
        ch = TOP_PAD + pillR;
        cap.width = Math.round(cw * dpr);
        cap.height = Math.round(ch * dpr);
        cctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        drawCap();
      }
      const target = Math.max(18, Math.min(34, Math.round(w / 28)));
      while (flakes.length < target) {
        flakes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 0.85 + Math.random() * 1.6,
          vy: 10 + Math.random() * 16,
          vx: (Math.random() - 0.5) * 6,
          ph: Math.random() * Math.PI * 2,
          sway: 4 + Math.random() * 8,
          a: 0.3 + Math.random() * 0.55,
        });
      }
      if (flakes.length > target) flakes.length = target;
    }

    function draw(dt, t, pile) {
      ctx.clearRect(0, 0, w, h);
      let capDirty = false;
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        if (!reduced) {
          const prevY = f.y;
          f.y += f.vy * dt;
          f.x += (f.vx + Math.sin(t * 0.7 + f.ph) * f.sway) * dt;
          if (prevY < 13 && f.y >= 13) {
            const nx = f.x / Math.max(1, w);
            if (nx > 0.02 && nx < 0.98) {
              depositAt((nx - 0.02) / 0.96, 0.13 + f.r * 0.08, pile);
              capDirty = true;
            }
          }
          if (f.y > h + 6) { f.y = -6; f.x = Math.random() * w; }
          if (f.x < -8) f.x = w + 8;
          if (f.x > w + 8) f.x = -8;
        }
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(235, 244, 255, ${f.a.toFixed(2)})`;
        ctx.fill();
      }
      if (capDirty) drawCap();
    }

    resize();
    window.addEventListener('resize', resize);
    const navRo = navEl ? new ResizeObserver(resize) : null;
    if (navRo) navRo.observe(navEl);
    if (reduced) {
      draw(0, 0, 1);
      drawCap();
    } else {
      const loop = (now) => {
        const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
        last = now;
        if (elapsed < GROW_SECONDS) elapsed = Math.min(GROW_SECONDS, elapsed + dt);
        const pile = elapsed / GROW_SECONDS;
        if (navEl) navEl.style.setProperty('--snow-pile', pile.toFixed(4));
        draw(dt, now / 1000, pile);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    }

    return () => {
      window.removeEventListener('resize', resize);
      if (navRo) navRo.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, [light]);

  return (
<>
<canvas ref={snowRef} className="snowfall-canvas" aria-hidden="true" />
<nav id="nav" ref={navRef}><canvas ref={frostRef} className="nav-frost" aria-hidden="true" /><canvas ref={capRef} className="nav-snow-cap" aria-hidden="true" /><a href="#/" className="brand"><svg className="nav-logo" viewBox="1360 -70 830 860" width="38" height="38" aria-hidden="true"><g fill="#fff"><path d="m 1922.4124,163.25877 c 24.2942,-1.61939 82.3473,3.47837 36.0026,-22.73683 -56.2954,-45.485299 -125.5499,-70.734315 -197.1241,-78.34159 -93.1869,-13.057328 -189.2167,-2.531449 -278.8785,24.977512 28.2069,38.761338 81.4028,44.404218 124.9101,55.724778 103.61,20.36357 209.8286,23.15185 315.0899,20.37613 z" /><path d="m 2060.3301,560.67418 c 41.1021,-75.97175 37.3844,-168.65903 14.4905,-249.98168 -14.5656,-35.60292 -28.9783,-96.68308 -64.9738,-108.65395 -28.3391,9.35862 -76.1965,9.45387 -96.468,16.23664 91.7451,57.62008 139.9083,169.39163 133.205,275.73318 6.0804,16.49494 -11.9763,70.90864 13.7463,66.66581 z" /><path d="m 1417.2999,560.41638 c 9.7739,-58.94901 -2.7445,-121.91073 18.7644,-179.61697 28.2547,-98.68748 110.0849,-179.51545 210.7451,-202.30296 -39.5384,-16.37008 -79.6208,-32.29525 -116.4734,-54.45719 -124.0019,84.1538 -186.7529,249.87465 -141.5682,393.9915 5.7246,12.61344 8.541,51.34964 28.5321,42.38562 z" /><path d="m 2054.5027,153.37236 c 29.6641,-7.39877 46.8822,-35.68506 79.5957,-30.96879 26.1064,-13.29506 26.7316,-51.102696 11.5151,-72.026108 -40.6702,-29.338933 -92.0794,-3.051607 -135.6959,5.517102 -27.9358,1.383121 -95.0697,30.997634 -39.7014,49.657616 30.7931,-0.41171 42.3436,8.92739 44.2369,39.35022 8.9261,14.66494 26.2579,10.02562 40.0496,8.46996 z" /><path className="rb-eye" d="m 2129.6292,98.697641 c -22.3037,-18.648048 15.6132,-59.830157 14.4952,-18.424779 -0.1791,6.423678 -3.6043,24.965618 -14.4952,18.424779 z" /><path className="rb-eye" d="m 2087.5917,99.600221 c -34.4499,-20.942928 13.5793,-72.338618 15.5011,-22.761749 0.9364,9.080038 -1.6364,28.774188 -15.5011,22.761749 z" /><g className="rb-belt"><path d="m 1914.8455,608.87715 c 22.2746,-45.24789 -63.4495,-34.34082 -89.6491,-50.25543 -63.7242,-14.63628 -126.4348,-35.00411 -190.8514,-45.76121 -53.4072,0.46269 -23.7614,68.70232 18.5949,57.8208 84.2991,13.2498 168.3287,29.23491 252.7448,41.09299 l 5.2295,-0.90892 z" /></g><g className="rb-wl"><path d="m 1636.7774,715.16803 c 55.2955,-8.64964 107.6213,-42.90919 133.5304,-92.94292 -26.8326,-25.36942 -83.8197,-14.91397 -122.1239,-25.97043 -45.1845,-8.43845 -119.481,0.0815 -122.624,-63.94413 -6.5908,-68.81186 70.1674,-73.80378 115.3203,-48.76649 50.0587,12.8387 99.0457,32.11204 149.899,40.39619 15.6927,-51.27823 -22.5808,-112.49162 -61.8033,-147.44281 -74.4,-66.95701 -201.2471,-54.72569 -261.5834,25.03062 -68.7444,80.34886 -53.9728,214.61305 31.6182,277.19281 38.6579,30.28467 89.2333,43.36797 137.7667,36.44716 z" /></g><g className="rb-wr"><path d="m 1950.0085,713.40534 c 77.8634,-15.02511 120.0787,-111.11264 83.4246,-179.77051 -32.3074,-70.00446 -133.0017,-92.09485 -190.4872,-39.77679 -38.9988,21.75308 -22.7328,52.27216 16.4912,52.65781 37.2283,13.06508 122.8588,17.52766 89.5339,77.11426 -38.0603,22.3145 -88.2325,-6.84326 -131.2269,-4.10666 -32.9048,13.13614 16.3702,62.91382 36.5767,76.39246 27.8995,19.13273 62.8745,24.11053 95.6877,17.48943 z" /></g><path d="m 1711.4124,775.251 c 102.463,-6.70275 205.1203,-18.29948 305.2101,-41.62999 29.7354,-16.97169 -95.8371,5.65987 -61.5974,-1.23624 -153.442,14.0465 -310.0165,20.30722 -462.1148,-8.82369 -31.3154,1.67783 -93.1169,-41.46382 -104.3769,-28.73137 36.7538,58.7142 108.2479,74.96048 172.6419,79.4599 49.9184,4.34994 100.2206,2.29036 150.2371,0.96139 z" /></g><g className="santa-hat"><path d="M 1995,46 C 1992,-22 2042,-58 2096,-34 C 2124,-21 2142,4 2146,30 Z" fill="#e60a14" stroke="#0e1421" strokeWidth="7" strokeLinejoin="round" /><path d="M 2008,-10 C 1978,-22 1952,-8 1940,18 C 1958,10 1978,12 1998,28 Z" fill="#d40812" stroke="#0e1421" strokeWidth="7" strokeLinejoin="round" /><path d="M 1996,18 Q 2002,-4 2012,-14" fill="none" stroke="#0e1421" strokeWidth="7" strokeLinecap="round" /><circle cx="1936" cy="22" r="20" fill="#ffffff" stroke="#0e1421" strokeWidth="8" /><path d="M 1982,48 Q 2065,18 2150,24 Q 2160,25 2160,36 Q 2160,48 2148,48 Q 2065,44 1992,70 Q 1980,73 1976,62 Q 1973,52 1982,48 Z" fill="#ffffff" stroke="#0e1421" strokeWidth="8" strokeLinejoin="round" /></g></svg><span>UGV-DTU</span></a>
<div className="l"><a href="#/about">About</a><a href="#/fleet">Projects</a><a href="#/council">Team</a>
<div className="dd"><button type="button" className="dd-b" aria-haspopup="true" aria-expanded="false">Competitions<i aria-hidden="true"></i></button><div className="dd-m"><a href="#/ugvc">UGVC<small>Cairo · ICMTC</small></a><div className="nav-isdc"><a href="#/isdc">ISDC<small>SPROS category</small></a><div className="nav-isdc-years" role="group" aria-label="ISDC years"><a href="#/isdc/2026">2026</a><a href="#/isdc/2027">2027</a></div></div><a href="#/igvc">IGVC<small>Oakland University</small></a></div></div>
<a href="#/achievements">Achievements</a><a href="#/papers">Research</a><a href="#/sponsors">Sponsors</a>
<div className="dd"><button type="button" className="dd-b" aria-haspopup="true" aria-expanded="false">More<i aria-hidden="true"></i></button><div className="dd-m"><a href="#/visuals">Visuals<small>Photo archive</small></a><a href="#/blogs">Blog<small>Build logs and stories</small></a></div></div>
<a className="mobile-contact" href="#/contact">Contact ↗</a>
</div>
<a className="nav-cta" href="#/contact">Contact <i>↗</i></a><button className="theme-btn" id="themeBtn" onClick={onToggleTheme} type="button" aria-label={light?"Switch to dark mode":"Switch to light mode"} aria-pressed={light} title="Light / dark"><svg className="ico-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" /></svg><svg className="ico-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" /></svg></button><button className="mobile-menu" id="mobileMenu" aria-label="Open navigation">☰</button></nav>
</>
  );
}
