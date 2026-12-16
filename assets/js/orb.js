// soul · the orb: a lit glass soul with light rising off it, a floor, dust. One renderer for every scene.
const Orb = (() => {
  const glow = (x, cx, cy, r, st) => { if (r <= 0) return; const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); st.forEach(([o, c]) => g.addColorStop(o, c)); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); };
  // the glass body, drawn once per size
  function body(R, dpr){ const s = Math.ceil(R * 2.2 * dpr), c = document.createElement("canvas"); c.width = c.height = s; const x = c.getContext("2d"); x.scale(dpr, dpr); const cx = R * 1.1, cy = R * 1.1;
    x.save(); x.beginPath(); x.arc(cx, cy, R, 0, 7); x.clip();
    const b = x.createRadialGradient(cx - R * .25, cy - R * .3, R * .05, cx, cy, R * 1.02);
    b.addColorStop(0, "rgba(255,248,236,.98)"); b.addColorStop(.28, "rgba(255,226,186,.86)"); b.addColorStop(.62, "rgba(214,156,104,.55)"); b.addColorStop(.88, "rgba(92,62,44,.5)"); b.addColorStop(1, "rgba(60,44,36,.55)");
    x.fillStyle = b; x.fillRect(0, 0, R * 2.2, R * 2.2);
    x.globalCompositeOperation = "lighter";
    const n = Math.round(Math.min(1800, R * 18)), ga = Math.PI * (3 - Math.sqrt(5)), ry = .6, rx = -.4, d = Math.max(.35, R / 110);
    for (let i = 0; i < n; i++) { const y = 1 - (i / (n - 1)) * 2, rr = Math.sqrt(1 - y * y), th = ga * i; const X = Math.cos(th) * rr, Z = Math.sin(th) * rr;
      const x1 = X * Math.cos(ry) + Z * Math.sin(ry), z1 = -X * Math.sin(ry) + Z * Math.cos(ry), y2 = y * Math.cos(rx) - z1 * Math.sin(rx), z2 = y * Math.sin(rx) + z1 * Math.cos(rx);
      if (z2 < 0) continue; x.fillStyle = `rgba(255,246,232,${.1 + .3 * z2})`; x.beginPath(); x.arc(cx + x1 * R, cy + y2 * R, d * (.35 + .5 * z2), 0, 7); x.fill(); }
    const f = x.createRadialGradient(cx, cy, R * .78, cx, cy, R); f.addColorStop(0, "rgba(170,192,222,0)"); f.addColorStop(.85, "rgba(190,206,230,.16)"); f.addColorStop(1, "rgba(220,230,245,.42)"); x.fillStyle = f; x.fillRect(0, 0, R * 2.2, R * 2.2);
    x.save(); x.translate(cx - R * .42, cy - R * .5); x.rotate(-.6); x.scale(1, .5); glow(x, 0, 0, R * .26, [[0, "rgba(255,255,255,.55)"], [1, "rgba(255,255,255,0)"]]); x.restore();
    x.restore(); return c; }
  // the room: dark, a beam from above, a floor line, vignette, grain
  function room(W, H, dpr, o){ const c = document.createElement("canvas"); c.width = W * dpr; c.height = H * dpr; const x = c.getContext("2d"); x.scale(dpr, dpr);
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#050404"); g.addColorStop(1, "#080706"); x.fillStyle = g; x.fillRect(0, 0, W, H);
    if (o.beam) { x.save(); x.globalCompositeOperation = "lighter"; x.filter = `blur(${o.R * 1.6}px)`; const fy = o.fy ?? H; const bg = x.createLinearGradient(0, -40, 0, fy); bg.addColorStop(0, "rgba(255,236,210,.05)"); bg.addColorStop(1, "rgba(255,236,210,0)");
      x.fillStyle = bg; x.beginPath(); x.moveTo(o.cx - o.R * .8, -40); x.lineTo(o.cx + o.R * .8, -40); x.lineTo(o.cx + o.R * 2.6, fy); x.lineTo(o.cx - o.R * 2.6, fy); x.fill(); x.restore(); }
    if (o.fy != null) { const fy = o.fy, f = x.createLinearGradient(0, fy, 0, H); f.addColorStop(0, "rgba(34,28,23,.38)"); f.addColorStop(1, "rgba(10,8,7,0)"); x.fillStyle = f; x.fillRect(0, fy, W, H - fy);
      const h = x.createLinearGradient(o.cx - W * .5, 0, o.cx + W * .5, 0); h.addColorStop(0, "rgba(255,230,200,0)"); h.addColorStop(.5, "rgba(255,230,200,.15)"); h.addColorStop(1, "rgba(255,230,200,0)"); x.fillStyle = h; x.fillRect(0, fy - .5, W, 1); }
    const v = x.createRadialGradient(W / 2, H * .45, Math.min(W, H) * .25, W / 2, H / 2, Math.max(W, H) * .75); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.5)"); x.fillStyle = v; x.fillRect(0, 0, W, H);
    x.setTransform(1, 0, 0, 1, 0, 0); const d = x.getImageData(0, 0, c.width, c.height), p = d.data; for (let i = 0; i < p.length; i += 4) { const n = (Math.random() - .5) * 7; p[i] += n; p[i + 1] += n; p[i + 2] += n; } x.putImageData(d, 0, 0);
    return c; }
  function mount(cv, o){ o = Object.assign({ x: .5, y: .5, r: .09, floor: .74, beam: true, dust: 120, wisp: 1, bright: 1 }, o);
    const x = cv.getContext("2d"); let W, H, dpr, R, cx, cy, fy, bodyC, roomC, parts = [], dust = [], t0 = performance.now(), last = t0, vis = true, raf = 0;
    const st = { x: null, y: null, r: null, bright: null, wisp: null };
    function size(){ dpr = Math.min(2, devicePixelRatio || 1); const b = cv.getBoundingClientRect(); W = b.width; H = b.height; if (!W || !H) return; cv.width = W * dpr; cv.height = H * dpr;
      const P = typeof o.pos === "function" ? o.pos(W, H) : o; R = Math.max(14, Math.min(W, H) * (P.r ?? o.r)); cx = W * (P.x ?? o.x); cy = H * (P.y ?? o.y); fy = o.floor == null ? null : H * (P.floor ?? o.floor);
      bodyC = body(R, dpr); roomC = room(W, H, dpr, { beam: o.beam, fy, cx, R });
      dust = Array.from({ length: Math.round(o.dust * Math.min(1.4, W / 1200 + .4)) }, () => ({ x: Math.random() * W, y: Math.random() * H, s: .4 + Math.random() * 1.3, v: 4 + Math.random() * 10, a: .15 + Math.random() * .5, ph: Math.random() * 6 })); parts = []; }
    function spawn(n, X, Y, RR){ for (let i = 0; i < n; i++) { const g = (Math.random() + Math.random() + Math.random() - 1.5) / 1.5; parts.push({ x: X + g * RR * .55, y: Y - RR * (.35 + .4 * Math.random()), vy: -(RR * (.35 + Math.random() * .55)), sw: Math.random() * 6.28, life: 0, max: 2.6 + Math.random() * 2.6, s: (.5 + Math.random() * .8) * Math.max(.6, RR / 80), a: .35 + Math.random() * .6 }); } }
    function frame(now){ raf = 0; if (!W) return; const dt = Math.min(.05, (now - last) / 1000); last = now; const t = (now - t0) / 1000;
      const X = st.x ?? cx, Y = st.y ?? cy, RR = st.r ?? R, br = (st.bright ?? o.bright), wi = st.wisp ?? o.wisp;
      x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(roomC, 0, 0); x.setTransform(dpr, 0, 0, dpr, 0, 0);
      const breath = 1 + Math.sin(t * 1.1) * .05;
      x.save(); x.globalCompositeOperation = "lighter";
      for (const d of dust) { d.y -= d.v * dt; d.x += Math.sin(t * .3 + d.ph) * 3 * dt; if (d.y < -4) { d.y = H + 4; d.x = Math.random() * W; } const k = Math.max(0, 1 - Math.hypot(d.x - X, (d.y - Y) * 1.3) / (Math.max(W, H) * .65)); if (k <= 0) continue; x.fillStyle = `rgba(255,238,214,${d.a * k * (.6 + .4 * Math.sin(t + d.ph))})`; x.beginPath(); x.arc(d.x, d.y, d.s, 0, 7); x.fill(); }
      if (fy != null) { x.save(); x.translate(X, fy); x.scale(1, .22); glow(x, 0, 0, RR * 3.6 * breath, [[0, `rgba(255,226,190,${.3 * br})`], [.35, `rgba(255,214,170,${.1 * br})`], [1, "rgba(255,210,160,0)"]]); x.restore(); }
      glow(x, X, Y, RR * 5.5 * breath, [[0, `rgba(255,214,168,${.2 * br})`], [.25, `rgba(255,206,160,${.07 * br})`], [1, "rgba(255,200,150,0)"]]);
      glow(x, X, Y, RR * 2.1, [[0, `rgba(255,232,200,${.33 * br})`], [.5, `rgba(255,220,180,${.1 * br})`], [1, "rgba(255,220,180,0)"]]);
      if (wi > 0 && !RM) { const want = 90 * wi * Math.max(.5, RR / 80); let acc = (frame.acc || 0) + want * dt; const n = Math.floor(acc); frame.acc = acc - n; spawn(n, X, Y, RR); }
      for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.life += dt; if (p.life > p.max) { parts.splice(i, 1); continue; } const k = p.life / p.max;
        p.y += p.vy * dt * (1 - k * .3); p.x += Math.sin(t * 1.4 + p.sw + k * 3) * RR * .18 * dt; const al = Math.pow(1 - k, 1.5) * p.a * (k < .08 ? k / .08 : 1); x.fillStyle = `rgba(255,${238 + 10 * k | 0},${214 + 30 * k | 0},${al})`; x.beginPath(); x.arc(p.x, p.y, p.s * (1 - k * .55), 0, 7); x.fill(); }
      x.restore();
      if (o.under) o.under(x, { X, Y, R: RR, W, H, t, dt, glow });
      const s = RR / R; x.drawImage(bodyC, X - R * 1.1 * s, Y - R * 1.1 * s, R * 2.2 * s, R * 2.2 * s);
      x.save(); x.globalCompositeOperation = "lighter"; x.filter = `blur(${RR * .12}px)`;
      glow(x, X - RR * .08, Y - RR * .02, RR * .42 * (1 + Math.sin(t * 2.3) * .04), [[0, `rgba(255,250,240,${.8 * Math.min(1.2, br)})`], [.5, `rgba(255,232,200,${.28 * br})`], [1, "rgba(255,230,200,0)"]]); x.restore();
      if (o.over) o.over(x, { X, Y, R: RR, W, H, t, dt, glow });
      if (vis && !RM) raf = requestAnimationFrame(frame); }
    const go = () => { if (!raf) raf = requestAnimationFrame(frame); };
    size(); new ResizeObserver(() => { size(); go(); }).observe(cv);
    new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis) { last = performance.now(); go(); } }).observe(cv);
    if (RM) { for (let i = 0; i < 40; i++) spawn(4, cx, cy, R); parts.forEach(p => { p.life = Math.random() * p.max; p.y += p.vy * p.life; }); }
    go();
    return { st, go, get geo(){ return { W, H, R, cx, cy, fy }; } }; }
  return { mount, glow };
})();
