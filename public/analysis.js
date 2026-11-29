/* Analyse & Extras: Over-/Underaim, PP-Verlauf, A/B-Replay-Vergleich, Embed-Code, Community-Skins, Einstellungs-Code */
(() => {
  'use strict';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const fAt = (F, t) => { let l = 0, r = F.length - 1; while (l < r) { const m = (l + r + 1) >> 1; F[m].t <= t ? l = m : r = m - 1; } return F[l]; };
  const interp = (F, t) => { const a = fAt(F, t), i = F.indexOf(a), b = F[Math.min(F.length - 1, i + 1)]; return b.t > a.t && t > a.t ? { x: a.x + (b.x - a.x) * Math.min(1, (t - a.t) / (b.t - a.t)), y: a.y + (b.y - a.y) * Math.min(1, (t - a.t) / (b.t - a.t)) } : { x: a.x, y: a.y }; };

  /* ---------- reine Rechenfunktionen ---------- */
  function aim(ho, F, R, hr) {
    let n = 0, over = 0, under = 0, se = 0, lat = 0;
    for (let i = 1; i < ho.length; i++) {
      const o = ho[i], p = ho[i - 1]; if (!(o.type & 1) || !(o.res > 0) || o.hitT == null) continue;
      const oy = hr ? 384 - o.y : o.y, py = hr ? 384 - p.y : p.y; let dx = o.x - p.x, dy = oy - py; const len = Math.hypot(dx, dy); if (len < R * 1.2) continue; dx /= len; dy /= len;
      const f = fAt(F, o.hitT), ex = f.x - o.x, ey = f.y - oy, e = ex * dx + ey * dy, l = -ex * dy + ey * dx;
      n++; se += e; lat += Math.abs(l); if (e > R * .2) over++; else if (e < -R * .2) under++;
    }
    return { n, over, under, avg: n ? se / n : 0, lat: n ? lat / n : 0 };
  }
  function livePP(ev, ppF) {
    if (!ev || !ev.length) return []; const N = ev.length, R = (a, p) => Math.pow(p, .6) * Math.pow(Math.max(a, .01), 10), rF = R(ev[N - 1].a, 1) || 1;
    return ev.map((e, i) => ({ t: e.t, v: (ppF != null ? ppF : 100) * R(e.a, (i + 1) / N) / rF }));
  }
  function osrHead(buf) {
    const u = new Uint8Array(buf), dv = new DataView(buf); let p = 0; const b = () => u[p++], sh = () => { const v = dv.getUint16(p, true); p += 2; return v; }, i = () => { const v = dv.getInt32(p, true); p += 4; return v; };
    const str = () => { if (b() !== 11) return ''; let n = 0, s = 0, c; do { c = b(); n |= (c & 127) << s; s += 7; } while (c & 128); const t = new TextDecoder().decode(u.subarray(p, p + n)); p += n; return t; };
    const mode = b(); i(); const md5 = str(), player = str(); str(); const n300 = sh(), n100 = sh(), n50 = sh(); sh(); sh(); const miss = sh(), score = i(), combo = sh(); b(); const mods = i();
    const tot = n300 + n100 + n50 + miss; return { mode, md5, player, n300, n100, n50, miss, score, combo, mods, acc: tot ? (300 * n300 + 100 * n100 + 50 * n50) / (300 * tot) : 1 };
  }
  const settingsCode = S => btoa(unescape(encodeURIComponent(JSON.stringify(S))));
  function applySettings(code, S) {
    const o = JSON.parse(decodeURIComponent(escape(atob(String(code).trim())))); let n = 0;
    for (const k of Object.keys(S)) if (k !== 'liveSkin' && k in o && typeof o[k] === typeof S[k]) { S[k] = o[k]; n++; } return n;
  }
  const core = { aim, livePP, osrHead, settingsCode, applySettings, interp };
  if (typeof module !== 'undefined' && module.exports) module.exports = core;
  if (typeof document === 'undefined') return;

  /* ---------- UI ---------- */
  const q = s => document.querySelector(s);
  const L = () => { try { return localStorage.getItem('osuLang') === 'de' ? 'de' : 'en'; } catch { return 'en'; } };
  const T = (d, e) => (L() === 'en' ? e : d);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const toast = (m, e) => (window.xExtras ? window.xExtras.toast(m, e) : 0);
  let AB = null;

  function renderAna() {
    const sp = q('#xStats'); if (!sp || typeof M === 'undefined' || !M || !M.ev) return;
    let d = sp.querySelector('#xAna'); if (!d) { d = document.createElement('div'); d.id = 'xAna'; sp.append(d); }
    const pp = typeof curScore !== 'undefined' && curScore && typeof curScore.pp === 'number' ? curScore.pp : null;
    let h = `<h4>${T('PP-Verlauf (geschätzt)', 'PP over time (estimated)')}</h4><canvas id="xsP" width="280" height="80"></canvas><small class="dim">${T(pp != null ? 'Skaliert auf den Score-PP; zeigt, wie sich Genauigkeit und Fortschritt auswirken.' : 'Relativ zum Endergebnis (%).', pp != null ? 'Scaled to the score PP; shows how accuracy and progress add up.' : 'Relative to the final result (%).')}</small>`;
    if (M.mode === 0 && typeof F !== 'undefined') { const a = aim(M.ho, F, M.r > 0 ? M.r : 40, (window.curMods | 0) & 16); h += `<h4>${T('Over-/Underaim', 'Over-/underaim')}</h4>` + (a.n ? `<ul><li><span>Overaim</span><b>${Math.round(a.over / a.n * 100)}%</b></li><li><span>Underaim</span><b>${Math.round(a.under / a.n * 100)}%</b></li><li><span>${T('Ø Abweichung entlang der Bewegung', 'Avg. offset along movement')}</span><b>${a.avg > 0 ? '+' : ''}${a.avg.toFixed(1)} px</b></li><li><span>${T('Ø seitlich', 'Avg. sideways')}</span><b>${a.lat.toFixed(1)} px</b></li></ul><small class="dim">${T('Plus = Cursor schießt über das Ziel hinaus, Minus = bleibt davor. Näherung aus den Kreisen.', 'Plus = cursor overshoots, minus = stops short. Approximated from circles.')}</small>` : `<p class="dim">–</p>`); }
    if (AB) { const A = osrBuf ? osrHead(osrBuf) : null, B = AB.h; const row = (k, a, b) => `<tr><td>${k}</td><td>${a}</td><td>${b}</td></tr>`;
      h += `<h4>A/B ${T('Vergleich', 'compare')}</h4><table class="xab"><tr><th></th><th>A</th><th>B</th></tr>${row(T('Spieler', 'Player'), esc(A ? A.player : '–'), esc(B.player))}${row('Acc', A ? (A.acc * 100).toFixed(2) + '%' : '–', (B.acc * 100).toFixed(2) + '%')}${row('Combo', A ? A.combo + 'x' : '–', B.combo + 'x')}${row('300/100/50/✗', A ? `${A.n300}/${A.n100}/${A.n50}/${A.miss}` : '–', `${B.n300}/${B.n100}/${B.n50}/${B.miss}`)}${row('Score', A ? A.score.toLocaleString() : '–', B.score.toLocaleString())}</table><p>${T('Ø Cursor-Abstand', 'Avg. cursor distance')}: <b>${AB.dist.toFixed(0)} px</b> · <button class="lk" data-ab="off">${T('B entfernen', 'Remove B')}</button></p>`; }
    d.innerHTML = h;
    const c = d.querySelector('#xsP'); if (c) { const g2 = c.getContext('2d'), pts = livePP(M.ev, pp), mx = Math.max(1, ...pts.map(p => p.v)), tE = pts.length ? pts[pts.length - 1].t || 1 : 1; g2.strokeStyle = '#7de3d0'; g2.lineWidth = 2; g2.beginPath(); pts.forEach((p, i) => { const x = p.t / tE * 278, y = 78 - p.v / mx * 70; i ? g2.lineTo(x, y) : g2.moveTo(x, y); }); g2.stroke(); g2.fillStyle = '#fff'; g2.font = '11px system-ui'; g2.fillText((pp != null ? mx.toFixed(0) + ' pp' : '100%'), 4, 12); }
  }
  const spEl = () => q('#xStats');
  new MutationObserver(() => { const sp = spEl(); if (sp && !sp.querySelector('#xAna') && sp.children.length) renderAna(); }).observe(document.body, { childList: true, subtree: true });
  document.addEventListener('click', e => { if (e.target.closest('[data-ab=off]')) { AB = null; ghostOff(); renderAna(); } });

  /* ---------- A/B: Geister-Cursor ---------- */
  const gc = document.createElement('canvas'); gc.id = 'xGhost'; gc.width = 960; gc.height = 720; gc.hidden = true;
  let raf = 0; const gctx = gc.getContext('2d');
  function place() { const cv = q('#cv'), st = q('#stage'); if (!cv || !st) return; if (gc.parentNode !== st) st.append(gc); const r = cv.getBoundingClientRect(), s = st.getBoundingClientRect(); Object.assign(gc.style, { left: r.left - s.left + 'px', top: r.top - s.top + 'px', width: r.width + 'px', height: r.height + 'px' }); }
  function ghostOff() { cancelAnimationFrame(raf); raf = 0; gc.hidden = true; gctx.clearRect(0, 0, 960, 720); }
  function ghostLoop() {
    if (!AB || typeof M === 'undefined' || !M || M.mode !== 0) { gctx.clearRect(0, 0, 960, 720); gc.hidden = !AB; raf = requestAnimationFrame(ghostLoop); return; }
    place(); gc.hidden = false; gctx.clearRect(0, 0, 960, 720); const hr = (window.curMods | 0) & 16;
    for (let i = 6; i >= 0; i--) { const p = interp(AB.F, t - i * 20); gctx.globalAlpha = (7 - i) / 9; gctx.fillStyle = '#7de3d0'; gctx.beginPath(); gctx.arc(96 + p.x * 1.5, 72 + (hr ? 384 - p.y : p.y) * 1.5, i ? 5 : 9, 0, 7); gctx.fill(); }
    gctx.globalAlpha = 1; raf = requestAnimationFrame(ghostLoop);
  }
  async function loadB(file) {
    try {
      const buf = await file.arrayBuffer(), h = osrHead(buf), o = await parseOsr(buf.slice(0)), A = osrBuf ? osrHead(osrBuf) : null;
      if (A && A.md5 !== h.md5) return toast(T('Das zweite Replay gehört zu einer anderen Beatmap.', 'The second replay is for a different beatmap.'), 1);
      let sum = 0, n = 0; const t1 = M.ho[0].t, t2 = M.ho[M.ho.length - 1].end; for (let tt = t1; tt < t2; tt += 100) { const a = interp(F, tt), b = interp(o.F, tt); sum += Math.hypot(a.x - b.x, a.y - b.y); n++; }
      AB = { F: o.F, h, dist: n ? sum / n : 0 }; cancelAnimationFrame(raf); ghostLoop(); renderAna(); toast(T('Vergleich mit ' + h.player + ' aktiv (B = türkiser Cursor)', 'Comparing with ' + h.player + ' (B = teal cursor)'));
    } catch { toast(T('Zweites Replay konnte nicht gelesen werden.', 'Second replay could not be read.'), 1); }
  }
  const fi = document.createElement('input'); fi.type = 'file'; fi.accept = '.osr'; fi.hidden = true; fi.addEventListener('change', () => { if (fi.files[0]) loadB(fi.files[0]); fi.value = ''; }); document.body.append(fi);

  /* ---------- Knöpfe in der Player-Leiste: A/B + Embed ---------- */
  function copy(txt) { return (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => true, () => { const a = document.createElement('textarea'); a.value = txt; document.body.append(a); a.select(); const ok = document.execCommand && document.execCommand('copy'); a.remove(); return !!ok; }); }
  function embed() {
    const src = window.xExtras && window.xExtras.src && window.xExtras.src();
    if (!src) return toast(T('Embed geht nur für Replays aus einem Link (.osr-URL oder Score-URL).', 'Embedding needs a replay opened from a link (.osr URL or score URL).'), 1);
    const code = `<iframe src="${location.origin}/embed?u=${encodeURIComponent(src)}" width="800" height="600" style="border:0;max-width:100%" allow="autoplay; fullscreen" loading="lazy" title="Osu Replay"></iframe>`;
    copy(code).then(ok => toast(ok ? T('Embed-Code kopiert', 'Embed code copied') : T('Kopieren nicht möglich', 'Copy failed'), !ok));
  }
  setInterval(() => {
    const bar = q('#xBar'); if (!bar) return;
    for (const [k, txt, tt, fn] of [['ab', '🆚', ['A/B-Vergleich mit zweitem Replay', 'A/B compare with a second replay'], () => fi.click()], ['em', '</>', ['Embed-Code kopieren', 'Copy embed code'], embed]]) {
      let b = bar.querySelector(`[data-xm=${k}]`); if (!b) { b = document.createElement('button'); b.type = 'button'; b.className = 'xb'; b.dataset.xm = k; b.textContent = txt; b.addEventListener('click', fn); bar.append(b); }
      b.title = b.ariaLabel = T(tt[0], tt[1]);
    }
  }, 500);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && AB) { /* B bleibt */ } });

  /* ---------- Einstellungen: Community-Skins + Einstellungs-Code ---------- */
  let CS = null;
  async function communityBlock() {
    const box = q('#xS_tools'); if (!box || box.querySelector('#xCS')) return;
    if (!CS) { try { CS = await (await fetch('/skins/skins.json')).json(); } catch { CS = []; } }
    if (box.querySelector('#xCS')) return; const d = document.createElement('div'); d.id = 'xCS';
    d.innerHTML = `<h3>${T('Community-Skins', 'Community skins')}</h3><p>${T('Ein Tipp: Skin wird sofort aktiv (Replay-Ansicht, alle 4 Modi und Spiel), wie in osu! lazer.', 'One tap: the skin is applied right away (replay view, all 4 modes and the game), like in osu! lazer.')}</p><div class="xcs">${CS.map(s => `<button type="button" class="xcsb" data-cs="${esc(s.file)}" data-n="${esc(s.name)}"><img loading="lazy" alt="" src="/skins/${esc(s.img)}"><b>${esc(s.name)}</b></button>`).join('') || '–'}</div>` +
      `<h3>${T('Einstellungs-Code', 'Settings code')}</h3><p>${T('Sichern oder auf ein anderes Gerät übertragen.', 'Back up or move to another device.')}</p><div class="row"><button class="ghost" data-sc="exp">${T('Code kopieren', 'Copy code')}</button><button class="ghost" data-sc="imp">${T('Code einfügen', 'Paste code')}</button></div>`;
    box.append(d);
  }
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-cs]'); if (b) {
      b.disabled = true; toast(T('Lade Skin …', 'Loading skin …'));
      try { const r = await fetch('/skins/' + b.dataset.cs); if (!r.ok) throw 0; await lsAdd(new File([await r.blob()], b.dataset.n + '.osk')); toast(T('Skin aktiv: ', 'Skin active: ') + b.dataset.n); } catch { toast(T('Skin konnte nicht geladen werden.', 'Skin could not be loaded.'), 1); }
      b.disabled = false; return;
    }
    const c = e.target.closest('[data-sc]'); if (!c) return;
    if (c.dataset.sc === 'exp') copy(settingsCode(S)).then(ok => toast(ok ? T('Einstellungs-Code kopiert', 'Settings code copied') : T('Kopieren nicht möglich', 'Copy failed'), !ok));
    else { const code = prompt(T('Einstellungs-Code einfügen:', 'Paste settings code:')); if (!code) return; try { const n = applySettings(code, S); saveS(); toast(T(n + ' Einstellungen übernommen', n + ' settings applied')); setTimeout(() => location.reload(), 700); } catch { toast(T('Ungültiger Code', 'Invalid code'), 1); } }
  });
  setInterval(communityBlock, 700);
})();
