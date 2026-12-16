// soul · the server: what a soul can see (Jupiter) and the chain's pulse (public Solana RPCs). Nothing here is filled in by hand.
const JUP = "https://lite-api.jup.ag";
const WSOL = "So11111111111111111111111111111111111111112";
const RPC = ["https://solana-rpc.publicnode.com", "https://api.mainnet-beta.solana.com"];
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function http(url, o, ms){ const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), ms || 8000);
  try { const r = await fetch(url, Object.assign({ signal: ctl.signal, headers: { accept: "application/json", "content-type": "application/json" } }, o || {})); const j = await r.json().catch(() => null); if (!r.ok) { const e = new Error((j && (j.error || j.message)) || "http " + r.status); e.status = r.status; throw e; } return j; } finally { clearTimeout(to); } }
let rid = 0;
async function rpc(urls, method, params){ let last; for (const u of urls) for (let i = 0; i < 2; i++) { try { const j = await http(u, { method: "POST", body: JSON.stringify({ jsonrpc: "2.0", id: ++rid, method, params: params || [] }) }, 6000); if (j && j.error) throw new Error(j.error.message || "rpc error"); return j.result; } catch (e) { last = e; await sleep(200 * (i + 1)); } } throw last || new Error("can't reach " + method); }
const memo = new Map();
async function cached(k, ms, fn){ const m = memo.get(k); if (m && Date.now() - m.t < ms) return m.v; if (m && m.p) return m.p; const p = fn(); memo.set(k, Object.assign(m || {}, { p }));
  try { const v = await p; memo.set(k, { t: Date.now(), v }); return v; } catch (e) { if (m && m.v !== undefined) { memo.set(k, m); delete m.p; return m.v; } memo.delete(k); throw e; } }
const pct = (a, b) => (a + b) > 0 ? a / (a + b) * 100 : null;
const st = (t, k) => t[k] || {};
// one coin, as a soul reads it
const coin = t => {
  const h1 = st(t, "stats1h"), d1 = st(t, "stats24h"), m5 = st(t, "stats5m"), a = t.audit || {};
  const born = t.firstPool && t.firstPool.createdAt ? Date.parse(t.firstPool.createdAt) : null;
  return { mint: t.id, sym: t.symbol, name: t.name, icon: /^https:\/\//.test(t.icon || "") ? t.icon : null,
    price: t.usdPrice != null ? +t.usdPrice : null, liq: t.liquidity != null ? +t.liquidity : null, mcap: t.mcap != null ? +t.mcap : null,
    holders: t.holderCount != null ? +t.holderCount : null, organic: t.organicScore != null ? Math.round(+t.organicScore) : null,
    top10: a.topHoldersPercentage != null ? +(+a.topHoldersPercentage).toFixed(1) : null,
    mintOff: a.mintAuthorityDisabled != null ? !!a.mintAuthorityDisabled : null, freezeOff: a.freezeAuthorityDisabled != null ? !!a.freezeAuthorityDisabled : null,
    t22: t.tokenProgram ? t.tokenProgram !== "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA" : null,
    ageH: born ? Math.max(0, (Date.now() - born) / 36e5) : null,
    ch5m: m5.priceChange != null ? +m5.priceChange : null, ch1h: h1.priceChange != null ? +h1.priceChange : null, ch24h: d1.priceChange != null ? +d1.priceChange : null,
    buy1h: pct(+(h1.buyVolume || 0), +(h1.sellVolume || 0)), vol24h: (+(d1.buyVolume || 0) + +(d1.sellVolume || 0)) || null, verified: !!t.isVerified };
};
const FEEDS = { trending: "/tokens/v2/toptrending/1h?limit=24", organic: "/tokens/v2/toporganicscore/1h?limit=24", new: "/tokens/v2/recent" };
async function feed(kind){ const p = FEEDS[kind]; if (!p) throw new Error("unknown feed");
  return cached("feed:" + kind, 45e3, async () => { let l = null, e0;
    for (let i = 0; i < 3 && !l; i++) { try { l = await http(JUP + p); } catch (e) { e0 = e; await sleep(400 * (i + 1)); } }
    if (!Array.isArray(l)) throw new Error("can't read Jupiter right now");
    return l.filter(t => t && t.id && t.id !== WSOL).slice(0, 24).map(coin); }); }
async function find(q){ q = String(q || "").trim().slice(0, 64); if (!/^[A-Za-z0-9$._-]{1,64}$/.test(q)) throw Object.assign(new Error("enter a symbol or a mint address"), { status: 400 });
  return cached("find:" + q.toLowerCase(), 30e3, async () => { const l = await http(JUP + "/tokens/v2/search?query=" + encodeURIComponent(q.replace(/^\$/, "")));
    return (Array.isArray(l) ? l : []).filter(t => t.id !== WSOL).sort((a, b) => (b.liquidity || 0) - (a.liquidity || 0)).slice(0, 8).map(coin); }); }
// the chain's pulse: slot, tps, epoch, SOL price
async function pulse(){ return cached("pulse", 10e3, async () => { const t0 = Date.now();
  const [slot, perf, ep, sol] = await Promise.all([rpc(RPC, "getSlot", [{ commitment: "confirmed" }]), rpc(RPC, "getRecentPerformanceSamples", [6]).catch(() => []), rpc(RPC, "getEpochInfo", []).catch(() => null),
    cached("sol", 30e3, () => http(JUP + "/tokens/v2/search?query=" + WSOL)).then(l => l && l[0] ? +l[0].usdPrice : null).catch(() => null)]);
  const secs = perf.reduce((a, p) => a + p.samplePeriodSecs, 0), txs = perf.reduce((a, p) => a + (p.numNonVoteTransactions != null ? p.numNonVoteTransactions : p.numTransactions), 0);
  return { slot, tps: secs ? Math.round(txs / secs) : null, epoch: ep ? ep.epoch : null, epochPct: ep ? +(ep.slotIndex / ep.slotsInEpoch * 100).toFixed(1) : null, sol, ms: Date.now() - t0, at: Date.now() }; }); }
module.exports = { feed, find, pulse, http, memo, coin };
