// soul · write: the studio. Every keystroke rebuilds the real document and its real hash.
(async () => {
  const el = id => $("#" + id), V = { burner: 1, giver: 1, stoic: 1 };
  let SOLUSD = null, CUR = null, seq = 0;
  // a tiny orb for the header
  (() => { const cv = el("wo"), x = cv.getContext("2d"), d = Math.min(2, devicePixelRatio || 1); cv.width = cv.height = 44 * d; x.scale(d, d);
    const f = now => { const t = now / 1000; x.clearRect(0, 0, 44, 44); x.save(); x.globalCompositeOperation = "lighter"; Orb.glow(x, 22, 22, 21 * (1 + Math.sin(t * 1.2) * .05), [[0, "rgba(255,220,180,.4)"], [1, "rgba(255,220,180,0)"]]); x.restore();
      const g = x.createRadialGradient(19, 18, 1, 22, 22, 11); g.addColorStop(0, "#fffaf2"); g.addColorStop(.4, "#ffdcb4"); g.addColorStop(1, "#6b4a34"); x.fillStyle = g; x.beginPath(); x.arc(22, 22, 11, 0, 7); x.fill(); if (!RM) requestAnimationFrame(f); }; requestAnimationFrame(f); })();
  const read = () => ({ name: el("nm").value.trim(), ticker: el("tk").value.replace(/[^a-z0-9]/gi, "").toUpperCase(), character: el("ch").value.trim(), lean: [+el("lb").value, +el("lp").value, +el("lh").value], hr: +el("rh").value, day: +el("rd").value, spike: +el("rs").value });
  const fill = p => { el("nm").value = p.name; el("tk").value = p.ticker; el("ch").value = p.character; [el("lb").value, el("lp").value, el("lh").value] = p.lean; el("rh").value = 10; el("rd").value = 40; el("rs").value = 25; };
  const hl = s => s.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c])).replace(/("(?:[^"\\]|\\.)*")(\s*:)?|\b(-?\d+(?:\.\d+)?)\b|\b(true|false)\b/g, (m, s1, colon, n, b) => s1 ? (colon ? `<span class="ky">${s1}</span>${colon}` : `<span class="st">${s1}</span>`) : n ? `<span class="nu">${n}</span>` : `<span class="nu">${b}</span>`);
  async function draw(){ const o = read(), my = ++seq; const s = o.lean[0] + o.lean[1] + o.lean[2] || 1;
    el("chn").textContent = o.character.length + " / 600"; el("lbO").textContent = Math.round(o.lean[0] / s * 100) + "%"; el("lpO").textContent = Math.round(o.lean[1] / s * 100) + "%"; el("lhO").textContent = Math.round(o.lean[2] / s * 100) + "%";
    el("mB").style.width = o.lean[0] / s * 100 + "%"; el("mP").style.width = o.lean[1] / s * 100 + "%"; el("mH").style.width = o.lean[2] / s * 100 + "%"; el("lnO").textContent = "a leaning, not a rule";
    el("rhO").textContent = o.hr + "% of the treasury"; el("rdO").textContent = o.day + "% of the treasury"; el("rsO").textContent = "no buybacks after +" + o.spike + "% in 1h";
    el("wn").textContent = o.name || "Unnamed"; el("wt").textContent = o.ticker ? "$" + o.ticker : "no ticker yet";
    const d = SOUL.doc(o), c = SOUL.canon(d), h = await SOUL.hash(c); if (my !== seq) return; CUR = { d, c, h, o };
    el("doc").innerHTML = hl(JSON.stringify(d, null, 2)); el("wh").textContent = h;
    const b = SOUL.bytes(c), k = SOUL.cost(b); el("wb").textContent = F.num(b) + " bytes"; el("wx").textContent = k.txs; el("ws").textContent = k.sol.toFixed(6) + " SOL"; el("wu").textContent = SOLUSD ? "$" + (k.sol * SOLUSD).toFixed(4) : "—";
    const ok = o.name && o.ticker && o.character.length >= 20; el("go").dataset.ok = ok ? 1 : ""; }
  $$("#pre .tab").forEach(b => b.onclick = () => { $$("#pre .tab").forEach(x => x.classList.toggle("on", x === b)); const p = b.dataset.p; fill(p === "blank" ? { name: "", ticker: "", character: "", lean: [34, 33, 33] } : SOUL.presets[p]); draw(); });
  ["nm", "tk", "ch", "lb", "lp", "lh", "rh", "rd", "rs"].forEach(id => el(id).addEventListener("input", draw));
  el("dl").onclick = () => { if (!CUR) return; const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(Object.assign({ sha256: CUR.h }, CUR.d), null, 2)], { type: "application/json" })); a.download = (CUR.o.ticker || "soul").toLowerCase() + ".soul.json"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
  fill(SOUL.presets.burner); draw();
  try { const p = await API("pulse"); SOLUSD = p.sol; draw(); } catch (e) {}
})();
