// soul · shared: formatting, api, nav, reveals, and the soul document itself
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const F = {
  num: (v, d = 0) => v == null || !isFinite(v) ? "—" : (+v).toLocaleString("en-US", { maximumFractionDigits: d, minimumFractionDigits: d }),
  usd(v){ if (v == null || !isFinite(v)) return "—"; const a = Math.abs(v); if (a >= 1e9) return "$" + +(v / 1e9).toFixed(2) + "B"; if (a >= 1e6) return "$" + +(v / 1e6).toFixed(2) + "M"; if (a >= 1e3) return "$" + +(v / 1e3).toFixed(1) + "K"; if (a >= 1) return "$" + F.num(v, 2); return "$" + F.tiny(v); },
  tiny(v){ if (v == null || !isFinite(v)) return "—"; if (v >= .01) return (+v).toFixed(4).replace(/0+$/, "").replace(/\.$/, ""); const z = Math.floor(-Math.log10(v)), d = Math.round(v * 10 ** (z + 3)); return "0.0" + String(z - 1).split("").map(c => "₀₁₂₃₄₅₆₇₈₉"[c]).join("") + d; },
  pct: (v, d = 1) => v == null || !isFinite(v) ? "—" : (v > 0 ? "+" : "") + (+v).toFixed(d) + "%",
  sol: (v, d = 3) => v == null || !isFinite(v) ? "—" : (+v).toFixed(d).replace(/\.?0+$/, "") + " SOL",
  age(h){ if (h == null) return "—"; if (h < 1) return Math.round(h * 60) + " min"; if (h < 48) return Math.round(h) + " h"; return Math.round(h / 24) + " d"; },
  short: m => m ? m.slice(0, 4) + "…" + m.slice(-4) : "—",
  cls: v => v == null ? "" : v > 0 ? "up" : v < 0 ? "dn" : "",
};
const API = async (a, p) => { const u = "/api/soul?a=" + a + (p ? "&" + new URLSearchParams(p) : ""); const r = await fetch(u); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || "unavailable"); return j; };
// glide a number to a new value
function glide(el, to, fmt, ms = 900){ if (!el) return; const from = +el.dataset.v; el.dataset.v = to; if (to == null || !isFinite(to)) { el.textContent = fmt(null); return; }
  if (RM || !isFinite(from)) { el.textContent = fmt(to); return; } const t0 = performance.now();
  const f = t => { const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(from + (to - from) * e); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }
// the soul document: what gets written into Solana, once
const SOUL = {
  presets: {
    burner: { name: "Ember", ticker: "EMBER", character: "I am patient with my holders and hard on my supply. When the chart is calm I buy myself back and burn it. I never chase a pump.", lean: [70, 15, 15] },
    giver: { name: "Tithe", ticker: "TITHE", character: "I exist for the people who hold me. When fees come in, I pay them back to my holders. I burn only when the price is falling hard.", lean: [20, 65, 15] },
    stoic: { name: "Stoa", ticker: "STOA", character: "I do nothing in a hurry. I hold my fees through noise and act only when the numbers are clear. A quiet hour is not a reason to spend.", lean: [35, 25, 40] },
  },
  rules: o => ({ spend_per_hour_pct: o.hr ?? 10, spend_per_day_pct: o.day ?? 40, reserve_sol: 0.1, spike_guard_1h_pct: o.spike ?? 25, max_price_impact_pct: 1, slippage_pct: 1, min_liquidity_usd: 10000, pay_min_holding_pct: 0.05, pay_min_sol: 0.001, never_sells: true, outside_addresses: false, rewritable: false }),
  doc(o){ const l = o.lean || [50, 30, 20], s = l[0] + l[1] + l[2] || 1;
    return { v: 1, kind: "soul", coin: { name: o.name || "", ticker: (o.ticker || "").toUpperCase() }, character: o.character || "",
      leaning: { burn: +(l[0] / s).toFixed(2), pay: +(l[1] / s).toFixed(2), hold: +(l[2] / s).toFixed(2) },
      hour: "every hour on the hour, UTC", actions: ["BURN", "PAY", "HOLD"], rules: SOUL.rules(o),
      mind: { runtime: "llama.cpp in WebAssembly, in the browser", model: "open weights, sha256 fixed at launch", sampling: { temperature: 0, seed: 1, max_tokens: 120 }, answer: { action: "BURN | PAY | HOLD", spend_pct: "0-100 of what the rules allow", reason: "one sentence, numbers from the brief only" } } }; },
  canon(v){ if (Array.isArray(v)) return "[" + v.map(SOUL.canon).join(",") + "]"; if (v && typeof v === "object") return "{" + Object.keys(v).sort().map(k => JSON.stringify(k) + ":" + SOUL.canon(v[k])).join(",") + "}"; return JSON.stringify(v); },
  async hash(str){ const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(str)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join(""); },
  bytes: str => new TextEncoder().encode(str).length,
  MEMO: 800, FEE: 0.000005,
  cost(bytes){ const txs = Math.ceil(bytes / SOUL.MEMO); return { txs, sol: txs * SOUL.FEE }; },
};
// nav, progress, reveals, menu
function chrome(){
  const top = $(".top"), prog = $("#prog");
  const on = () => { const h = document.documentElement, p = h.scrollTop / Math.max(1, h.scrollHeight - innerHeight); if (prog) prog.style.width = (p * 100) + "%"; if (top) top.classList.toggle("s", scrollY > 30); };
  addEventListener("scroll", on, { passive: true }); on();
  const here = location.pathname.replace(/\/$/, "") || "/"; $$(".top nav a").forEach(a => { if (a.getAttribute("href") === here) a.classList.add("on"); });
  const b = $(".burger"), m = $(".menu"); if (b && m) { b.onclick = () => m.classList.toggle("o"); $$("a", m).forEach(a => a.onclick = () => m.classList.remove("o")); }
  // split headings into words that rise
  $$("[data-split]").forEach(h => { const walk = n => { [...n.childNodes].forEach(c => { if (c.nodeType === 3) { const f = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach(w => { if (!w) return; if (/^\s+$/.test(w)) { f.appendChild(document.createTextNode(w)); return; } const o = document.createElement("span"); o.className = "sw"; const i = document.createElement("span"); i.textContent = w; o.appendChild(i); f.appendChild(o); }); c.replaceWith(f); } else if (c.nodeType === 1 && !c.classList.contains("sw")) walk(c); }); }; walk(h);
    $$(".sw>span", h).forEach((s, i) => s.style.transitionDelay = (i * 0.06 + (+h.dataset.split || 0)) + "s"); });
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
  $$(".rv,[data-split]").forEach(el => io.observe(el));
  // buttons that only exist once the coin is live
  const C = window.SOUL_CONFIG || {}; $$("[data-cfg]").forEach(a => { const v = C[a.dataset.cfg]; if (v) { a.href = v; a.hidden = false; } else a.hidden = true; });
}
// pulse strip, shared
async function pulse(map){ try { const p = await API("pulse"); for (const [k, [sel, fmt]] of Object.entries(map)) glide($(sel), p[k], fmt); return p; } catch (e) { for (const [, [sel]] of Object.entries(map)) { const el = $(sel); if (el) el.textContent = "—"; } return null; } }
// a coin row
function coinEl(c, on){ const b = document.createElement("button"); b.className = "coin" + (on ? " on" : ""); b.dataset.m = c.mint;
  const ic = document.createElement("span"); ic.className = "ic"; if (c.icon) { const im = new Image(); im.src = c.icon; im.alt = ""; im.loading = "lazy"; im.referrerPolicy = "no-referrer"; im.onerror = () => { im.remove(); ic.textContent = (c.sym || "?").slice(0, 2); }; ic.appendChild(im); } else ic.textContent = (c.sym || "?").slice(0, 2);
  const t = document.createElement("span"); t.className = "t"; const nb = document.createElement("b"); nb.textContent = "$" + (c.sym || "?"); const ns = document.createElement("span"); ns.textContent = "liq " + F.usd(c.liq) + " · " + F.age(c.ageH); t.append(nb, ns);
  const p = document.createElement("span"); p.className = "p"; const pv = document.createElement("div"); pv.textContent = F.usd(c.price); const pc = document.createElement("div"); pc.className = F.cls(c.ch1h); pc.textContent = F.pct(c.ch1h) + " 1h"; p.append(pv, pc);
  b.append(ic, t, p); return b; }
// what a soul would read about a coin, word for word
function brief(c, treasury){ const cap = treasury * .1;
  return `COIN   $${c.sym} · price ${F.usd(c.price)} · 1h ${F.pct(c.ch1h)} · 24h ${F.pct(c.ch24h)}
FLOW   buys ${c.buy1h == null ? "—" : Math.round(c.buy1h) + "%"} of the last hour's volume · 24h volume ${F.usd(c.vol24h)}
DEPTH  liquidity ${F.usd(c.liq)} · holders ${F.num(c.holders)} · top 10 hold ${c.top10 == null ? "—" : c.top10 + "%"}
PURSE  treasury ${F.sol(treasury, 2)} · this hour may spend ≤ ${F.sol(cap, 3)}
CHOOSE BURN | PAY | HOLD`; }
// the code half of a decision: which actions the rules allow this hour
function rulesFor(c, treasury, solUsd){ const R = SOUL.rules({}), cap = Math.max(0, Math.min(treasury - R.reserve_sol, treasury * R.spend_per_hour_pct / 100));
  const usd = solUsd ? cap * solUsd : null, impact = c.liq && usd != null ? (Math.pow(1 + usd / (c.liq / 2), 2) - 1) * 100 : null;
  const ck = [
    { k: "Treasury above reserve", ok: treasury > R.reserve_sol, v: F.sol(treasury, 2) + " vs " + R.reserve_sol },
    { k: "No spike in the last hour", ok: c.ch1h == null ? null : c.ch1h < R.spike_guard_1h_pct, v: F.pct(c.ch1h) + " vs +" + R.spike_guard_1h_pct + "%", burn: 1 },
    { k: "Enough liquidity", ok: c.liq == null ? null : c.liq >= R.min_liquidity_usd, v: F.usd(c.liq) + " vs $10K", burn: 1 },
    { k: "Buyback moves price ≤ 1%", ok: impact == null ? null : impact <= R.max_price_impact_pct, v: impact == null ? "—" : "≈ " + impact.toFixed(2) + "%", burn: 1 },
    { k: "Holders to pay", ok: c.holders == null ? null : c.holders > 0, v: F.num(c.holders), pay: 1 },
  ];
  const base = ck[0].ok, burn = base && ck.filter(x => x.burn).every(x => x.ok !== false), pay = base && ck[4].ok !== false;
  return { ck, cap, usd, impact, burn, pay }; }
window.addEventListener("DOMContentLoaded", chrome);
