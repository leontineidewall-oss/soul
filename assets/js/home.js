// soul · home
(async () => {
  const mob = () => innerWidth < 760;
  // hero
  Orb.mount($("#hc"), { pos: (W, H) => W < 760 ? { x: .5, y: .27, r: .1, floor: .42 } : { x: .76, y: .45, r: .095, floor: .76 }, dust: 160 });
  let SOLUSD = null;
  const tick = async () => { const p = await pulse({ slot: ["#pSlot", v => F.num(v)], tps: ["#pTps", v => F.num(v)], epoch: ["#pEpoch", v => F.num(v)], sol: ["#pSol", v => F.usd(v)] }); if (p && p.sol) { SOLUSD = p.sol; acts(); born(); } };
  tick(); setInterval(tick, 10000);

  // the default soul, hashed for real
  const D = SOUL.doc(Object.assign({}, SOUL.presets.burner)), canon = SOUL.canon(D), HASH = await SOUL.hash(canon);
  $("#sHash").textContent = "sha256 " + HASH.slice(0, 16) + "…" + HASH.slice(-6);

  // story: soul → mind → hands
  const story = $("#story"), sts = $$(".story .st"), dots = $$(".story .dots i"), lbls = Object.fromEntries($$(".story .lbl").map(l => [l.dataset.l, l]));
  let P = 0; const HX = HASH.toUpperCase();
  const sm = (a, b, v) => { const k = Math.max(0, Math.min(1, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
  const vis = i => sm(.35, .1, Math.abs(P - (i + .5)) - .25);
  const flow = []; let tgt = 0, tgtT = 0;
  const S = Orb.mount($("#sc"), { pos: (W, H) => W < 980 ? { x: .5, y: .3, r: .085, floor: .48 } : { x: .32, y: .5, r: .08, floor: .74 }, dust: 90,
    under(x, g){ const { X, Y, R, t } = g; const v0 = vis(0), v1 = vis(1);
      if (v0 > .01) { x.save(); x.font = `500 ${Math.max(9, R * .17)}px PM, monospace`; x.textAlign = "center"; x.textBaseline = "middle";
        for (let i = 0; i < 64; i++) { const ph = (t * .09 + i / 64) % 1, rr = R * (3.3 - 2.25 * ph), a = i * 2.39996 + t * .25 + ph * 1.6, al = Math.sin(Math.PI * ph) * v0 * (ph > .8 ? (1 - ph) / .2 : 1);
          x.fillStyle = `rgba(255,226,190,${al * .85})`; x.fillText(HX[i], X + Math.cos(a) * rr, Y + Math.sin(a) * rr * .78); }
        x.restore(); }
      if (v1 > .01) { const w = R * 6.4, h = R * 4.8, x0 = X - w / 2, y0 = Y - h / 2 - R * .2; x.save(); x.globalAlpha = v1;
        x.strokeStyle = "rgba(242,237,227,.18)"; x.lineWidth = 1; x.beginPath(); x.roundRect(x0, y0, w, h, R * .3); x.stroke();
        x.beginPath(); x.moveTo(x0, y0 + R * .55); x.lineTo(x0 + w, y0 + R * .55); x.stroke();
        for (let k = 0; k < 3; k++) { x.fillStyle = "rgba(242,237,227,.22)"; x.beginPath(); x.arc(x0 + R * .35 + k * R * .28, y0 + R * .28, R * .07, 0, 7); x.fill(); }
        x.fillStyle = "rgba(242,237,227,.28)"; x.font = `500 ${Math.max(9, R * .15)}px PM, monospace`; x.textAlign = "left"; x.fillText("your browser · wasm", x0 + R * 1.3, y0 + R * .33);
        const sy = Y - R * 1.3 + ((t * .45) % 1) * R * 2.6; const lg = x.createLinearGradient(X - R * 1.8, 0, X + R * 1.8, 0); lg.addColorStop(0, "rgba(170,192,222,0)"); lg.addColorStop(.5, "rgba(190,210,235,.55)"); lg.addColorStop(1, "rgba(170,192,222,0)");
        x.fillStyle = lg; x.fillRect(X - R * 1.8, sy, R * 3.6, 1); x.fillStyle = "rgba(242,237,227,.34)"; x.textAlign = "center";
        ["temperature 0", "seed 1", "{ action, spend_pct, reason }"].forEach((s, k) => x.fillText(s, X, y0 + h - R * (1.05 - k * .32) + R * .1 * 0)); x.restore(); } },
    over(x, g){ const { X, Y, R, t, dt, glow } = g; const v2 = vis(2), mobile = g.W < 980;
      const T = { burn: [X - R * (mobile ? 2.9 : 3.8), Y + R * .5], pay: [X + R * (mobile ? 2.9 : 3.8), Y + R * .5], hold: [X, Y - R * 2.9] };
      for (const [k, [tx, ty]] of Object.entries(T)) { const l = lbls[k]; l.style.left = tx + "px"; l.style.top = (ty + (k === "hold" ? -R * .75 : R * 1.05)) + "px"; l.classList.toggle("on", v2 > .5); }
      if (v2 < .01) { flow.length = 0; return; }
      tgtT += dt; if (tgtT > 2.4) { tgtT = 0; tgt = (tgt + 1) % 3; } const key = ["burn", "pay", "hold"][tgt];
      for (const k of ["burn", "pay", "hold"]) lbls[k].style.color = k === key ? "#ffd9a8" : "";
      x.save(); x.globalCompositeOperation = "lighter"; x.globalAlpha = v2;
      // targets
      const [bx, by] = T.burn; for (let i = 0; i < 18; i++) { const ph = (t * .8 + i / 18) % 1; glow(x, bx + Math.sin(i * 7 + t * 3) * R * .25 * (1 - ph), by - ph * R * 1.1, R * (.22 - .16 * ph), [[0, `rgba(255,${190 - ph * 80 | 0},${120 - ph * 60 | 0},${(key === "burn" ? .7 : .25) * (1 - ph)})`], [1, "rgba(255,140,80,0)"]]); }
      const [px, py] = T.pay; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + .3, dx = px + Math.cos(a) * R * .55, dy = py + Math.sin(a) * R * .42; glow(x, dx, dy, R * .16, [[0, `rgba(159,216,180,${key === "pay" ? .85 : .3})`], [1, "rgba(159,216,180,0)"]]); }
      const [hx, hy] = T.hold; x.strokeStyle = `rgba(242,237,227,${key === "hold" ? .5 : .18})`; x.lineWidth = 1; x.beginPath(); x.arc(hx, hy, R * .32, 0, 7); x.stroke(); x.beginPath(); x.moveTo(hx - R * .12, hy - R * .1); x.lineTo(hx - R * .12, hy + R * .1); x.moveTo(hx + R * .12, hy - R * .1); x.lineTo(hx + R * .12, hy + R * .1); x.stroke();
      // the stream
      if (key !== "hold" && !RM) for (let i = 0; i < 3; i++) flow.push({ k: key, p: 0, o: (Math.random() - .5) * R * .9, v: .35 + Math.random() * .35 });
      for (let i = flow.length - 1; i >= 0; i--) { const f = flow[i]; f.p += f.v * dt; if (f.p >= 1) { flow.splice(i, 1); continue; } const [tx, ty] = T[f.k], cx2 = (X + tx) / 2, cy2 = Math.min(Y, ty) - R * 1.6 + f.o;
        const u = f.p, qx = (1 - u) * (1 - u) * X + 2 * (1 - u) * u * cx2 + u * u * tx, qy = (1 - u) * (1 - u) * Y + 2 * (1 - u) * u * cy2 + u * u * ty;
        x.fillStyle = f.k === "pay" ? `rgba(200,236,212,${Math.sin(Math.PI * u) * .8})` : `rgba(255,214,170,${Math.sin(Math.PI * u) * .8})`; x.beginPath(); x.arc(qx, qy, Math.max(.8, R * .025), 0, 7); x.fill(); }
      x.restore(); } });
  const onStory = () => { const r = story.getBoundingClientRect(), tot = r.height - innerHeight; P = Math.max(0, Math.min(2.999, -r.top / tot * 3)); const i = Math.floor(P);
    sts.forEach((s, k) => s.classList.toggle("on", k === i)); dots.forEach((d, k) => d.classList.toggle("on", k === i));
    S.st.bright = 1 + vis(1) * .45; S.st.wisp = 1 - vis(2) * .6; };
  addEventListener("scroll", onStory, { passive: true }); onStory();

  // the hour: rail + terminal
  let LIVE = null;
  const esc = s => String(s).replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
  const TERM = [
    ["1 · wake", () => `<span class="c">// ${new Date().toISOString().slice(0, 13)}:00Z, the top of the hour</span>
soul    <span class="w">${HASH.slice(0, 24)}…</span>
        <span class="c">read back from the memo, matches</span> <span class="g">✓</span>
model   <span class="b">open weights · sha256 fixed at launch</span>
        <span class="c">hashed while it downloads</span>
runtime llama.cpp → WebAssembly · cpu
state   <span class="g">awake</span>`],
    ["2 · read", () => { const c = LIVE; return `GET lite-api.jup.ag/tokens/v2/search?query=&lt;mint&gt;
<span class="c">// live, the top trending coin right now:</span>
symbol    <span class="w">$${c ? esc(c.sym) : "—"}</span>
price     ${c ? F.usd(c.price) : "—"}
1h        <span class="${c ? F.cls(c.ch1h) === "up" ? "g" : "r" : ""}">${c ? F.pct(c.ch1h) : "—"}</span>
buys      ${c && c.buy1h != null ? Math.round(c.buy1h) + "% of the hour's volume" : "—"}
liquidity ${c ? F.usd(c.liq) : "—"}
holders   ${c ? F.num(c.holders) : "—"}`; }],
    ["3 · count", () => `getBalance(<span class="w">treasury</span>)
<span class="c">// creator fees, claimed into the coin's own treasury</span>
balance   <span class="c">set at launch</span>
reserve   0.1 SOL  <span class="c">never spent</span>
this hour ≤ 10% of the rest
today     ≤ 40%`],
    ["4 · think", () => `<span class="c">// one brief in, one answer out</span>
temperature  0
seed         1
max_tokens   120
answer = {
  action:    <span class="w">"BURN" | "PAY" | "HOLD"</span>,
  spend_pct: <span class="w">0–100</span>,  <span class="c">// of what the rules allow</span>
  reason:    <span class="w">"one sentence"</span>
}`],
    ["5 · clamp", () => `if (treasury &lt;= reserve)        → <span class="w">HOLD</span>
if (action == BURN &amp;&amp; 1h &gt; +25%) → <span class="w">HOLD</span>
if (action == BURN &amp;&amp; liq &lt; $10K)  → <span class="w">HOLD</span>
if (impact &gt; 1%)  spend = <span class="b">max at 1%</span>
if (spent_today + spend &gt; 40%) spend = <span class="b">the rest</span>
sells     <span class="r">never</span>
addresses <span class="r">only the burn or the holder snapshot</span>`],
    ["6 · seal", () => `<span class="c">// the executor re-runs the same brief</span>
answer    matches <span class="g">✓</span>
tx        swap + burn  <span class="c">or</span>  pay holders
memo      <span class="w">soul:1:${HASH.slice(8, 40)}…</span>
<span class="c">// the receipt: brief, answer, rules, tx. anyone can replay it.</span>`],
  ];
  const hs = $$(".hs"), tP = $("#tP"), tT = $("#tT"); let cur = -1;
  const setH = i => { if (i === cur) return; cur = i; hs.forEach((h, k) => h.classList.toggle("on", k === i)); tP.classList.remove("on"); setTimeout(() => { tT.textContent = TERM[i][0]; tP.innerHTML = TERM[i][1](); tP.classList.add("on"); }, 160); };
  setH(0);
  const rail = $("#rail"), rfl = $("#rfl"), rdot = $("#rdot");
  const onHour = () => { const r = rail.getBoundingClientRect(), mid = innerHeight * .5; const p = Math.max(0, Math.min(1, (mid - r.top) / r.height)); rfl.style.height = (p * (r.height - 16)) + "px"; rdot.style.top = (8 + p * (r.height - 16)) + "px";
    let best = 0, bd = 1e9; hs.forEach((h, k) => { const b = h.getBoundingClientRect(), d = Math.abs(b.top + b.height / 2 - mid); if (d < bd) { bd = d; best = k; } }); setH(best); };
  addEventListener("scroll", onHour, { passive: true }); onHour();

  // three moves
  const tre = $("#tre"), treO = $("#treO");
  function acts(){ const T = +tre.value, cap = Math.max(0, Math.min(T - .1, T * .1)); treO.textContent = F.sol(T, 1) + (SOLUSD ? " · " + F.usd(T * SOLUSD) : "");
    const u = v => F.sol(v, 3) + (SOLUSD ? " · " + F.usd(v * SOLUSD) : ""); $("#vB").textContent = u(cap); $("#vP").textContent = u(cap); $("#vH").textContent = u(T); }
  tre.addEventListener("input", acts); acts();
  $$(".act canvas").forEach(cv => { const x = cv.getContext("2d"), a = cv.dataset.a; let W, H, run = false; const fit = () => { const d = Math.min(2, devicePixelRatio || 1), b = cv.getBoundingClientRect(); W = b.width; H = b.height; cv.width = W * d; cv.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); }; fit(); new ResizeObserver(fit).observe(cv);
    const draw = now => { const t = now / 1000; x.clearRect(0, 0, W, H); const X = W * .5, Y = H * .55, R = 15; x.save(); x.globalCompositeOperation = "lighter";
      Orb.glow(x, X, Y, R * 3, [[0, "rgba(255,220,180,.25)"], [1, "rgba(255,220,180,0)"]]);
      if (a === "burn") for (let i = 0; i < 26; i++) { const ph = (t * .5 + i / 26) % 1; Orb.glow(x, X + Math.sin(i * 9.1 + t * 2) * 12 * (1 - ph), Y - R * .6 - ph * 56, 7 * (1 - ph) + 1, [[0, `rgba(255,${200 - ph * 110 | 0},${140 - ph * 90 | 0},${.75 * (1 - ph)})`], [1, "rgba(255,120,60,0)"]]); }
      if (a === "pay") for (let i = 0; i < 7; i++) { const ang = -Math.PI / 2 + (i - 3) * .42, tx = X + Math.cos(ang) * 90, ty = Y + Math.sin(ang) * 50 + 30; Orb.glow(x, tx, ty, 6, [[0, "rgba(159,216,180,.8)"], [1, "rgba(159,216,180,0)"]]); const ph = (t * .6 + i / 7) % 1; Orb.glow(x, X + (tx - X) * ph, Y + (ty - Y) * ph - Math.sin(Math.PI * ph) * 18, 2.6, [[0, `rgba(220,245,228,${Math.sin(Math.PI * ph)})`], [1, "rgba(220,245,228,0)"]]); }
      if (a === "hold") { x.strokeStyle = `rgba(242,237,227,${.18 + .1 * Math.sin(t * 1.5)})`; for (let k = 1; k < 4; k++) { x.beginPath(); x.arc(X, Y, R + k * 11 + Math.sin(t * 1.2 + k) * 2, 0, 7); x.stroke(); } }
      x.restore(); const g = x.createRadialGradient(X - 4, Y - 5, 1, X, Y, R); g.addColorStop(0, "#fffaf2"); g.addColorStop(.4, "#ffdcb4"); g.addColorStop(1, "#6b4a34"); x.fillStyle = g; x.beginPath(); x.arc(X, Y, R, 0, 7); x.fill();
      if (run && !RM) requestAnimationFrame(draw); };
    new IntersectionObserver(es => { const v = es[0].isIntersecting; if (v && !run) { run = true; requestAnimationFrame(draw); } else if (!v) run = false; }).observe(cv); draw(0); });

  // rules
  const RU = [["01", "10%", "Most per hour", "Of the treasury, in any one hour."], ["02", "40%", "Most per day", "All moves in 24 hours, added up."], ["03", "0.1 SOL", "Reserve", "Never spent. It pays the network."], ["04", "+25%", "Spike guard", "No buybacks after a pump this big in an hour."],
    ["05", "1%", "Price impact", "A buyback may move the price this much at most."], ["06", "1%", "Slippage", "Past this, the swap fails instead."], ["07", "$10K", "Minimum liquidity", "Below this, it holds."], ["08", "0.05%", "Holder floor", "PAY reaches wallets holding at least this share."],
    ["09", "0.001 SOL", "Smallest payout", "Dust is not sent."], ["10", "never", "Sells", "A soul never sells its own coin.", 1], ["11", "none", "Outside addresses", "Only the burn, or the holder snapshot.", 1], ["12", "never", "Rewritten", "The hash is on chain. The soul is final.", 1]];
  $("#rgrid").innerHTML = RU.map(([n, v, b, p, lk], i) => `<div class="card rule rv${lk ? " lock" : ""}" style="transition-delay:${(i % 4) * .07}s"><div class="rn">${n}<span>${lk ? "locked" : "can tighten"}</span></div><div class="rv2">${v}</div><b>${b}</b><p>${p}</p></div>`).join("");
  $$("#rgrid .rv").forEach(el => new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { el.classList.add("in"); o.disconnect(); } }).observe(el));

  // live coins
  try { const { coins } = await API("feed", { k: "trending" }); LIVE = coins[0] || null; if (cur === 1) { tP.innerHTML = TERM[1][1](); }
    const box = $("#hcoins"); box.innerHTML = ""; if (!coins.length) box.innerHTML = '<div class="empty">Nothing trending right now.</div>';
    coins.slice(0, 6).forEach(c => { const b = coinEl(c); b.onclick = () => location.href = "/watch?m=" + encodeURIComponent(c.mint); box.appendChild(b); });
  } catch (e) { $("#hcoins").innerHTML = '<div class="empty">Jupiter isn\'t answering right now. Try again in a minute.</div>'; }

  // being born
  function born(){ const b = SOUL.bytes(canon), c = SOUL.cost(b); $("#cB").textContent = F.num(b); $("#cT").textContent = c.txs; $("#cS").textContent = c.sol.toFixed(6); $("#cU").textContent = SOLUSD ? "$" + (c.sol * SOLUSD).toFixed(4) : "—"; $("#cP").textContent = F.usd(SOLUSD); }
  born();

  // the end
  Orb.mount($("#ec"), { pos: (W, H) => ({ x: .5, y: .26, r: W < 760 ? .1 : .07, floor: .8 }), dust: 120 });
})();
