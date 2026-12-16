// soul · status: every source, asked right now
(async () => {
  const S = [["Solana RPC", "pulse", null, r => r.slot ? F.num(r.slot) : null], ["Jupiter · trending", "feed", { k: "trending" }, r => r.coins.length ? r.coins.length + " coins" : null], ["Jupiter · new", "feed", { k: "new" }, r => r.coins.length ? r.coins.length + " coins" : null], ["Soul API", "config", null, () => "up"]];
  async function run(){ const box = $("#svc"); let bad = 0;
    const res = await Promise.all(S.map(async ([n, a, p, ok]) => { const t0 = performance.now(); try { const r = await API(a, p); const v = ok(r); if (!v) throw 0; return { n, v, ms: Math.round(performance.now() - t0), r, a }; } catch (e) { bad++; return { n, v: null }; } }));
    box.innerHTML = ""; res.forEach(x => { const d = document.createElement("div"); d.className = "card svc " + (x.v ? "ok" : "bad"); const i = document.createElement("i"), b = document.createElement("b"), s = document.createElement("span"); b.textContent = x.n; s.textContent = x.v ? x.v + " · " + x.ms + " ms" : "not answering"; d.append(i, b, s); box.appendChild(d); });
    $("#sum").textContent = bad ? bad + " not answering." : "Everything answering."; const p = res[0].r;
    if (p) { glide($("#xs"), p.slot, v => F.num(v)); glide($("#xt"), p.tps, v => F.num(v)); $("#xe").textContent = F.num(p.epoch); $("#xep").textContent = p.epochPct != null ? p.epochPct + "% through" : "—"; $("#xp").textContent = F.usd(p.sol); }
    $("#xu").textContent = "checked " + new Date().toLocaleTimeString() + " · every 15 s"; }
  run(); setInterval(run, 15000);
})();
