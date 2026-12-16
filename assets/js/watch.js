// soul · watch: live coins, the brief, the rules run for real
(async () => {
  let kind = "trending", coins = [], sel = null, SOLUSD = null;
  const list = $("#list"), upd = $("#upd"), tr = $("#ptr");
  const skel = () => { list.innerHTML = Array.from({ length: 8 }, () => '<div class="skel"></div>').join(""); };
  function render(){ list.innerHTML = ""; if (!coins.length) { list.innerHTML = '<div class="empty" style="grid-column:1/-1">Nothing here right now.</div>'; return; }
    coins.forEach(c => { const b = coinEl(c, sel && sel.mint === c.mint); b.onclick = () => pick(c); list.appendChild(b); }); }
  async function load(k){ kind = k; skel(); try { const r = await API("feed", { k }); coins = r.coins; upd.textContent = "Jupiter · " + new Date().toLocaleTimeString(); render(); if (!sel && coins[0]) pick(coins[0]); }
    catch (e) { coins = []; list.innerHTML = '<div class="empty" style="grid-column:1/-1">Jupiter isn\'t answering right now. Try again in a minute.</div>'; } }
  function pick(c){ sel = c; $$("#list .coin").forEach(b => b.classList.toggle("on", b.dataset.m === c.mint)); show();
    const u = new URL(location); u.searchParams.set("m", c.mint); history.replaceState(null, "", u); if (innerWidth < 980) $("#pan").scrollIntoView({ behavior: "smooth", block: "start" }); }
  function show(){ const c = sel; if (!c) return; const T = +tr.value; $("#ptrO").textContent = F.sol(T, 1) + (SOLUSD ? " · " + F.usd(T * SOLUSD) : "");
    const ic = $("#pi"); ic.innerHTML = ""; if (c.icon) { const im = new Image(); im.src = c.icon; im.alt = ""; im.referrerPolicy = "no-referrer"; im.onerror = () => im.remove(); ic.appendChild(im); }
    $("#pn").textContent = "$" + c.sym + (c.name && c.name !== c.sym ? " · " + c.name : ""); $("#pm").textContent = F.short(c.mint) + " · holders " + F.num(c.holders) + " · organic " + (c.organic ?? "—");
    const pj = $("#pj"); pj.href = "https://solscan.io/token/" + encodeURIComponent(c.mint); pj.hidden = false;
    $("#pb").textContent = brief(c, T);
    const R = rulesFor(c, T, SOLUSD);
    const pc = $("#pc"); pc.innerHTML = ""; R.ck.forEach(k => { const d = document.createElement("div"); d.className = "chk" + (k.ok === false ? " no" : k.ok == null ? " na" : ""); const i = document.createElement("i"), b = document.createElement("div"), s = document.createElement("span"); b.textContent = k.k; s.textContent = k.v; d.append(i, b, s); pc.appendChild(d); });
    const cap = F.sol(R.cap, 3) + (R.usd != null ? " · " + F.usd(R.usd) : "");
    const box = (n, ok, why) => `<div class="${ok ? "y" : "n"}"><b>${n}</b><span>${why}</span></div>`;
    $("#pv").innerHTML = box("BURN", R.burn, R.burn ? "≤ " + cap : "blocked") + box("PAY", R.pay, R.pay ? "≤ " + cap : "blocked") + box("HOLD", true, "always"); }
  $$(".tabs .tab").forEach(b => b.onclick = () => { $$(".tabs .tab").forEach(x => x.classList.toggle("on", x === b)); load(b.dataset.k); });
  $("#sf").onsubmit = async e => { e.preventDefault(); const q = $("#sq").value.trim(); if (!q) return; $$(".tabs .tab").forEach(x => x.classList.remove("on")); skel();
    try { const r = await API("find", { q }); coins = r.coins; upd.textContent = coins.length ? "Search · " + q : ""; render(); if (coins[0]) pick(coins[0]); } catch (er) { coins = []; list.innerHTML = `<div class="empty" style="grid-column:1/-1">${er.message === "enter a symbol or a mint address" ? "Enter a symbol or a mint address." : "Couldn't search right now."}</div>`; } };
  tr.addEventListener("input", show);
  const m = new URLSearchParams(location.search).get("m");
  API("pulse").then(p => { SOLUSD = p.sol; show(); }).catch(() => {});
  if (m) { skel(); try { const r = await API("find", { q: m }); const c = r.coins.find(x => x.mint === m) || r.coins[0]; if (c) { sel = c; show(); } } catch (e) {} }
  load("trending"); setInterval(() => { if ($$(".tabs .tab.on").length) API("feed", { k: kind }).then(r => { coins = r.coins; const s = sel && coins.find(c => c.mint === sel.mint); if (s) sel = s; render(); show(); upd.textContent = "Jupiter · " + new Date().toLocaleTimeString(); }).catch(() => {}); }, 30000);
})();
