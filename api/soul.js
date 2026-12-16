// one endpoint: /api/soul?a=pulse | feed&k=trending|organic|new | find&q= | config
const L = require("./_lib");
function send(res, code, body, age){ res.statusCode = code; res.setHeader("content-type", "application/json; charset=utf-8"); res.setHeader("access-control-allow-origin", "*"); res.setHeader("cache-control", age ? "public, max-age=0, must-revalidate" : "no-store"); if (age) res.setHeader("vercel-cdn-cache-control", "max-age=" + age + ", stale-while-revalidate=" + age * 2); res.end(JSON.stringify(body)); }
const q = (req, k) => (new URL(req.url, "http://x").searchParams.get(k) || "").trim();
const A = {
  async pulse(){ return [200, await L.pulse(), 5]; },
  async feed(req){ const k = q(req, "k") || "trending"; return [200, { kind: k, coins: await L.feed(k) }, 30]; },
  async find(req){ return [200, { coins: await L.find(q(req, "q")) }, 20]; },
  async config(){ return [200, { launch: !!process.env.SOUL_LAUNCH }, 300]; },
};
module.exports = async (req, res) => { const a = A[q(req, "a")]; if (!a) return send(res, 400, { error: "unknown action" });
  try { const [code, b, age] = await a(req); send(res, code, b, code === 200 ? age : 0); } catch (e) { send(res, e.status === 400 ? 400 : 502, { error: (e && e.message) || "unavailable right now" }); } };
