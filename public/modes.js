/* Modi: osu!taiko, osu!catch, osu!mania – Parser, Auswertung (aus Replay-Eingaben geschätzt) und Darstellung */
(() => {
  'use strict';
  const NAMES = ['osu!standard', 'osu!taiko', 'osu!catch', 'osu!mania'], API = ['osu', 'taiko', 'fruits', 'mania'];
  const dr = (d, a, b, c) => (d > 5 ? b + (c - b) * (d - 5) / 5 : d < 5 ? b - (b - a) * (5 - d) / 5 : b);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const fAt = (F, t) => { let l = 0, r = F.length - 1; while (l < r) { const m = (l + r + 1) >> 1; F[m].t <= t ? l = m : r = m - 1; } return F[l]; };
  const raw = txt => { const o = []; let sec = ''; for (let l of txt.split('\n')) { l = l.trim(); if (!l || l.startsWith('//')) continue; if (l[0] === '[') { sec = l; continue; } if (sec === '[HitObjects]') { const a = l.split(','); o.push({ x: +a[0], y: +a[1], t: +a[2], ty: +a[3], hs: +a[4] | 0, a }); } } return o; };

  /* ---------- Taiko ---------- */
  const taikoObjs = (rw, base) => rw.map((r, i) => { const b = base.ho[i] || {}, big = !!(r.hs & 4); if (r.ty & 8) return { t: r.t, end: +r.a[5] || r.t, k: 'swell', type: 0 }; if (r.ty & 2) return { t: r.t, end: b.end || r.t, k: 'roll', big, type: 0 }; return { t: r.t, end: r.t, k: r.hs & 10 ? 'kat' : 'don', big, type: 0, hs: r.hs }; });
  function taikoPresses(F) { const P = []; let pk = 0; for (const f of F) { const nb = f.k & ~pk; if (nb & 5) P.push({ t: f.t, kind: 'don' }); if (nb & 10) P.push({ t: f.t, kind: 'kat' }); pk = f.k; } return P; }
  function judgeTaiko(O, F, od, bits) {
    if (bits & 16) od = Math.min(10, od * 1.4); if (bits & 2) od /= 2;
    const gw = dr(od, 50, 35, 20), ow = dr(od, 120, 80, 50), mw = dr(od, 135, 95, 70), C = O.filter(o => o.k === 'don' || o.k === 'kat'), P = taikoPresses(F), J = [], E = [];
    const done = (o, res, ht) => { o.res = res; o.hitT = ht; J.push({ jt: ht ?? o.t + mw, res, pts: res === 3 ? 1 : res === 2 ? .5 : 0, mx: 1, brk: res === 0, txt: ['MISS', '', 'OK', 'GREAT'][res] }); if (ht != null && res > 0) E.push(ht - o.t); };
    let p = 0, skip = null;
    for (const pr of P) {
      if (skip && pr.kind === skip.kind && pr.t - skip.t <= 35) { skip = null; continue; } skip = null;
      while (p < C.length && C[p].t + mw < pr.t) done(C[p++], 0, null);
      if (p >= C.length) break;
      const o = C[p], d = pr.t - o.t; if (d < -mw) continue;
      if (pr.kind === o.k && Math.abs(d) <= ow) done(o, Math.abs(d) <= gw ? 3 : 2, pr.t); else done(o, 0, null);
      if (o.big) skip = { kind: pr.kind, t: pr.t }; p++;
    }
    while (p < C.length) done(C[p++], 0, null);
    for (const o of O) if (o.k === 'roll' || o.k === 'swell') o.hits = P.filter(x => x.t >= o.t && x.t <= o.end).length;
    return { J, E };
  }

  /* ---------- Mania ---------- */
  function maniaObjs(rw, keys) { return rw.map(r => { const col = clamp(Math.floor(r.x * keys / 512), 0, keys - 1); return r.ty & 128 ? { t: r.t, end: Math.max(r.t, parseInt(r.a[5], 10) || r.t), k: 'hold', col, type: 0, hs: r.hs } : { t: r.t, end: r.t, k: 'note', col, type: 0, hs: r.hs }; }); }
  function judgeMania(O, F, keys, od) {
    const w = [16.5, 64 - 3 * od, 97 - 3 * od, 127 - 3 * od, 151 - 3 * od, 188 - 3 * od], J = [], E = [], cols = Array.from({ length: keys }, () => ({ pr: [], rl: [] }));
    let pm = 0; for (const f of F) { const m = f.x | 0, nb = m & ~pm, rb = pm & ~m; for (let c = 0; c < keys; c++) { if (nb >> c & 1) cols[c].pr.push(f.t); if (rb >> c & 1) cols[c].rl.push(f.t); } pm = m; }
    const lv = ad => (ad <= w[0] ? [3, 305, 'MAX'] : ad <= w[1] ? [3, 300, '300'] : ad <= w[2] ? [2, 200, '200'] : ad <= w[3] ? [2, 100, '100'] : [1, 50, '50']);
    const add = (jt, r, pts, txt) => J.push({ jt, res: r, pts, mx: 305, brk: r === 0, txt });
    const tail = (o, from) => { const rl = cols[o.col].rl.find(x => x >= from), tw = w[3] * 1.5; if (rl == null) { o.tres = 0; o.relT = null; add(o.end, 0, 0, 'MISS'); return; } o.relT = rl; const ad = Math.abs(rl - o.end); const r = rl < o.end - tw ? 0 : ad <= w[1] * 1.5 ? 3 : 2; o.tres = r; add(Math.max(rl, o.end), r, r === 3 ? 300 : r === 2 ? 100 : 0, r ? (r === 3 ? '300' : '100') : 'MISS'); };
    for (let c = 0; c < keys; c++) {
      const N = O.filter(o => o.col === c).sort((a, b) => a.t - b.t); let p = 0;
      const miss = o => { o.res = 0; o.hitT = null; add(o.t + w[5], 0, 0, 'MISS'); if (o.k === 'hold') { o.tres = 0; add(o.end + w[5], 0, 0, 'MISS'); } };
      for (const pt of cols[c].pr) {
        while (p < N.length && N[p].t + w[5] < pt) miss(N[p++]);
        if (p >= N.length) break;
        const o = N[p], d = pt - o.t; if (d < -w[5]) continue;
        const [r, pts, tx] = lv(Math.abs(d)); o.res = r; o.hitT = pt; E.push(d); add(pt, r, pts, tx); if (o.k === 'hold') tail(o, pt); p++;
      }
      while (p < N.length) miss(N[p++]);
    }
    return { J, E };
  }

  /* ---------- Catch ---------- */
  function catchObjs(rw, base, H) {
    const out = [], d = base.d, TR = d.SliderTickRate || 1, SM = d.SliderMultiplier || 1.4;
    let ci = -1; const n0 = out.length;
    rw.forEach((r, i) => {
      const b = base.ho[i]; if (r.ty & 8) return; if ((r.ty & 4) || ci < 0) ci++; const from = out.length;
      if ((r.ty & 2) && b && b.pts) {
        H.buildPath(b); out.push({ t: b.t, end: b.t, k: 'fruit', x: r.x, type: 0, hs: r.hs | 0 });
        if (!b.path || !b.d) return;
        const span = (b.end - b.t) / b.slides, tp = SM * 100 / TR, n = Math.min(200, Math.floor(b.len / tp));
        for (let s = 0; s < b.slides; s++) {
          for (let j = 1; j <= n; j++) { const f = j * tp / b.len; if (f >= 1) break; out.push({ t: b.t + s * span + (s % 2 ? 1 - f : f) * span, end: 0, k: 'drop', x: H.posAt(b, f)[0], type: 0 }); }
          out.push({ t: b.t + (s + 1) * span, end: 0, k: 'fruit', x: H.posAt(b, s % 2 ? 0 : 1)[0], type: 0, hs: r.hs | 0 });
        }
      } else out.push({ t: r.t, end: r.t, k: 'fruit', x: r.x, type: 0, hs: r.hs | 0 });
      for (let j = from; j < out.length; j++) { out[j].ci = ci; out[j].fi = i; }
    });
    for (const o of out) { o.end = o.t; o.x = clamp(o.x, 0, 512); }
    return out.sort((a, b) => a.t - b.t);
  }
  const catchW = cs => 106.75 * ((1 - .7 * (cs - 5) / 5) / 2);
  function judgeCatch(O, F, cs) {
    const half = catchW(cs) * .8 / 2, J = [], cx = t => { let l = 0, r = F.length - 1; while (l < r) { const m = (l + r + 1) >> 1; F[m].t <= t ? l = m : r = m - 1; } const a = F[l], b = F[Math.min(F.length - 1, l + 1)]; return b.t > a.t && t > a.t ? a.x + (b.x - a.x) * Math.min(1, (t - a.t) / (b.t - a.t)) : a.x; };
    for (const o of O) { const ok = Math.abs(cx(o.t) - o.x) <= half; o.res = ok ? (o.k === 'fruit' ? 3 : 2) : 0; o.hitT = ok ? o.t : null; J.push({ jt: o.t, res: o.res, pts: ok ? 1 : 0, mx: 1, brk: !ok && o.k === 'fruit', txt: ok ? '' : 'MISS' }); }
    return { J, E: [] };
  }

  /* ---------- Gemeinsamer Abschluss ---------- */
  function finish(base, mode, O, r, rate) {
    const J = r.J.sort((a, b) => a.jt - b.jt), ev = []; let c = 0, mx = 0, got = 0, tot = 0, h = 1; const st = { n3: 0, n1: 0, n5: 0, miss: 0 };
    for (const j of J) { j.brk ? c = 0 : j.res > 0 && c++; mx = Math.max(mx, c); got += j.pts; tot += j.mx; h = clamp(h + (j.res ? .02 : -.1), 0, 1); st[j.res === 3 ? 'n3' : j.res === 2 ? 'n1' : j.res === 1 ? 'n5' : 'miss']++; j.c = c; ev.push({ t: j.jt, a: tot ? got / tot : 1, c, h }); }
    const E = r.E, avg = E.length ? E.reduce((a, b) => a + b, 0) / E.length : 0, sd = E.length ? Math.sqrt(E.reduce((a, b) => a + (b - avg) ** 2, 0) / E.length) : 0;
    const snd = []; for (const o of O) if (o.hitT != null && o.res > 0 && (mode !== 2 || o.k === 'fruit')) snd.push({ t: o.hitT, hs: o.hs | 0 }); snd.sort((a, b) => a.t - b.t); base.snd = snd;
    base.mode = mode; base.ho = O; base.ev = ev; base.jl = J; base.r = 0; base.stats = { ...st, mx, cb: 0, sb: 0, mh: 1, ur: sd * 10 / (rate || 1), avg: avg / (rate || 1) };
    return base;
  }
  function build(mode, txt, F, mi, H) {
    const base = H.parseMap(txt, 0), rw = raw(txt), d = base.d, bits = mi.bits | 0; base.speed = mi.speed; base.tc = mi.tc;
    if (!rw.length) throw new Error('map');
    if (mode === 1) { base.sm = d.SliderMultiplier || 1.4; const O = taikoObjs(rw, base); return finish(base, 1, O, judgeTaiko(O, F, d.OverallDifficulty ?? 5, bits), mi.speed); }
    if (mode === 3) { const keys = clamp(Math.round(d.CircleSize || 4), 1, 18); base.keys = keys; const O = maniaObjs(rw, keys); return finish(base, 3, O, judgeMania(O, F, keys, d.OverallDifficulty ?? 5), mi.speed); }
    let cs = d.CircleSize ?? 5, ar = d.ApproachRate ?? d.OverallDifficulty ?? 5; if (bits & 16) { cs = Math.min(10, cs * 1.3); ar = Math.min(10, ar * 1.4); } if (bits & 2) { cs /= 2; ar /= 2; }
    base.cs = cs; base.pre = ar < 5 ? 1200 + 600 * (5 - ar) / 5 : 1200 - 750 * (ar - 5) / 5; const O = catchObjs(rw, base, H); return finish(base, 2, O, judgeCatch(O, F, cs), mi.speed);
  }
  const core = { build, NAMES, API, judgeTaiko, judgeMania, judgeCatch, taikoPresses, raw };
  if (typeof module !== 'undefined' && module.exports) module.exports = core;
  if (typeof document === 'undefined') return;

  /* ---------- Modus-Umschalter (Scores) ---------- */
  const q = s => document.querySelector(s), SPD = [.35, .5, .7, .9, 1.2, 1.6];
  const L = () => { try { return localStorage.getItem('osuLang') === 'de' ? 'de' : 'en'; } catch { return 'en'; } };
  const T = (d, e) => (L() === 'en' ? e : d);
  const get = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : +v; } catch { return d; } };
  const put = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
  window.xMode = clamp(get('osuMode', 0) | 0, 0, 3); window.xmApi = () => API[window.xMode | 0];
  const sw = document.createElement('div'); sw.id = 'xMode'; sw.setAttribute('role', 'group'); sw.setAttribute('aria-label', 'Modus / Mode');
  sw.innerHTML = ['osu!', 'taiko', 'catch', 'mania'].map((n, i) => `<button type="button" data-m="${i}" aria-pressed="${i === window.xMode}" title="${NAMES[i]}">${n}</button>`).join('');
  const tabs = q('#app .tabs'); if (tabs) tabs.before(sw);
  sw.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; window.xMode = +b.dataset.m; put('osuMode', window.xMode); sw.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); if (typeof load === 'function') load(true); });

  /* ---------- Darstellung ---------- */
  let si = clamp(get('osuScroll', 2) | 0, 0, SPD.length - 1);
  const spd = () => SPD[si];
  const bg = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 960, 720); g.globalAlpha = 1; if (S.bg && bgImg && bgImg.naturalWidth && !vidOn()) { const k = Math.max(960 / bgImg.naturalWidth, 720 / bgImg.naturalHeight), w = bgImg.naturalWidth * k, hh = bgImg.naturalHeight * k; g.globalAlpha = 1 - S.dim / 100; g.drawImage(bgImg, (960 - w) / 2, (720 - hh) / 2, w, hh); g.globalAlpha = 1; } g.fillStyle = 'rgba(8,6,20,.35)'; g.fillRect(0, 0, 960, 720); g.textAlign = 'center'; g.textBaseline = 'middle'; };
  const evAt = (m, t) => { const ev = m.ev; if (!ev.length || ev[0].t > t) return null; let l = 0, r = ev.length - 1; while (l < r) { const k = (l + r + 1) >> 1; ev[k].t <= t ? l = k : r = k - 1; } return ev[l]; };
  const lastJ = (m, t) => { const J = m.jl; let l = 0, r = J.length - 1; if (!J.length || J[0].jt > t) return null; while (l < r) { const k = (l + r + 1) >> 1; J[k].jt <= t ? l = k : r = k - 1; } return J[l]; };
  const JC = ['#ff4d6d', '#ffd166', '#7de3d0', '#6ea8ff'];
  const chip = (x, y, w, h) => { g.fillStyle = 'rgba(20,16,40,.55)'; g.strokeStyle = 'rgba(255,255,255,.14)'; g.lineWidth = 1; g.beginPath(); g.roundRect(x, y, w, h, h / 2); g.fill(); g.stroke(); };
  const JIMG = { 1: { GREAT: 'taiko-hit300', OK: 'taiko-hit100', MISS: 'taiko-hit0' }, 3: { MAX: 'mania-hit300g', 300: 'mania-hit300', 200: 'mania-hit200', 100: 'mania-hit100', 50: 'mania-hit50', MISS: 'mania-hit0' } };
  function hud(m, t) {
    const e = evAt(m, t), a = e ? e.a : 1, c = e ? e.c : 0, nm = NAMES[m.mode];
    g.textBaseline = 'middle'; chip(790, 12, 160, 36); g.font = '700 20px system-ui'; g.textAlign = 'right'; g.fillStyle = '#fff'; g.fillText((a * 100).toFixed(2) + '%', 934, 31);
    g.font = '600 15px system-ui'; chip(14, 12, g.measureText(nm).width + 28, 36); g.textAlign = 'left'; g.fillStyle = '#ffffffdd'; g.fillText(nm, 28, 31);
    if (c > 0) { const dt = e && e.t != null ? t - e.t : 999, s = 1 + .32 * clamp(1 - dt / 140, 0, 1); g.save(); g.translate(24, 680); g.scale(s, s); g.font = '800 44px system-ui'; g.shadowColor = ca(acc(), .7); g.shadowBlur = 16; g.fillStyle = '#fff'; g.fillText(c + 'x', 0, 0); g.restore(); }
    const j = lastJ(m, t);
    if (j && j.txt && t >= j.jt && t - j.jt < 520) {
      const dt = t - j.jt, p = dt / 520, pop = 1 + .4 * clamp(1 - dt / 110, 0, 1), im = JIMG[m.mode] && jimg(m, JIMG[m.mode][j.txt]);
      g.save(); g.globalAlpha = p < .6 ? 1 : 1 - (p - .6) / .4; g.translate(m.mode === 1 ? 200 : 480, (m.mode === 1 ? 290 : 400) - 18 * p); g.scale(pop, pop);
      if (im) { const w = m.mode === 3 ? 150 : 110, h = w * im.naturalHeight / im.naturalWidth; g.drawImage(im, -w / 2, -h / 2, w, h); }
      else { g.textAlign = 'center'; g.font = '800 30px system-ui'; g.fillStyle = JC[j.res]; g.shadowColor = JC[j.res]; g.shadowBlur = 14; g.fillText(j.txt, 0, 0); }
      g.restore();
    }
  }
  /* ---------- Skin-Unterstützung ---------- */
  const si_ = (m, n) => (m.sk && m.sk.img[n]) || null;
  /* Skin-Farben / Ersatz-Grafiken: Hat ein Skin keine eigenen Taiko-/Mania-/Catch-Grafiken, übernimmt die Ansicht trotzdem seinen Stil (wie lazer) */
  const rgb_ = v => { const a = String(v || '').split(',').map(x => parseInt(x, 10)); return a.length >= 3 && a.slice(0, 3).every(n => n >= 0 && n <= 255) ? `rgb(${a[0]},${a[1]},${a[2]})` : null; };
  const ca = (c, a) => (c[0] === '#' ? c + Math.round(a * 255).toString(16).padStart(2, '0') : c.replace('rgb(', 'rgba(').replace(')', ',' + a + ')'));
  const acc = () => (SK && SK.col && SK.col[0]) || '#ff5fa2';
  const sstd = n => (SK && SK.img && SK.img[n]) || null;
  const STD = { 'taiko-hit300': 'hit300', 'taiko-hit100': 'hit100', 'taiko-hit0': 'hit0', 'mania-hit300g': 'hit300', 'mania-hit300': 'hit300', 'mania-hit200': 'hit100', 'mania-hit100': 'hit100', 'mania-hit50': 'hit50', 'mania-hit0': 'hit0' };
  const jimg = (m, n) => si_(m, n) || sstd(STD[n]);
  const dimg = (im, x, y, w, h, al = 1) => { g.globalAlpha = al; g.drawImage(im, x - w / 2, y - h / 2, w, h); g.globalAlpha = 1; };
  const base_ = v => String(v || '').replace(/\\/g, '/').split('/').pop().replace(/\.(png|jpg)$/i, '').toLowerCase();
  function maniaIni(K) { return (SK && SK.mania && SK.mania.find(o => +o.keys === K)) || {}; }
  function maniaNames(K) {
    const ini = maniaIni(K), n = [];
    for (let c = 0; c < K; c++) { const d = (K % 2 && c === (K - 1) / 2) ? 'S' : Math.min(c, K - 1 - c) % 2 ? '2' : '1', nb = base_(ini['noteimage' + c]) || 'mania-note' + d; n.push(nb, base_(ini['noteimage' + c + 'h']) || nb + 'h', base_(ini['noteimage' + c + 'l']) || nb + 'l', base_(ini['noteimage' + c + 't']) || nb + 't', base_(ini['keyimage' + c]) || 'mania-key' + d.toLowerCase(), base_(ini['keyimage' + c + 'd']) || 'mania-key' + d.toLowerCase() + 'd'); }
    return [...new Set([...n, 'mania-stage-hint', 'mania-stage-left', 'mania-stage-right', 'mania-stage-light', 'mania-hit0', 'mania-hit50', 'mania-hit100', 'mania-hit200', 'mania-hit300', 'mania-hit300g'])];
  }
  const SKN = { 1: ['taikohitcircle', 'taikohitcircleoverlay', 'taikobigcircle', 'taikobigcircleoverlay', 'taiko-roll-middle', 'taiko-roll-end', 'taiko-bar-left', 'taiko-bar-right', 'taiko-drum-inner', 'taiko-drum-outer', 'taiko-slider', 'taiko-glow', 'taiko-hit300', 'taiko-hit100', 'taiko-hit0'], 2: ['fruit-apple', 'fruit-apple-overlay', 'fruit-grapes', 'fruit-grapes-overlay', 'fruit-orange', 'fruit-orange-overlay', 'fruit-pear', 'fruit-pear-overlay', 'fruit-drop', 'fruit-drop-overlay', 'fruit-catcher-idle', 'fruit-catcher-idle-0', 'fruit-catcher-idle-1', 'fruit-catcher-idle-2', 'fruit-catcher-idle-3', 'fruit-catcher-fail'] };
  async function ensureSkin(m) {
    if (m.skFor === SK) return; m.skFor = SK; m.sk = null; const my = SK; if (!my || !my.load) return;
    const names = m.mode === 3 ? maniaNames(m.keys) : SKN[m.mode], img = {};
    await Promise.all(names.map(async n => { img[n] = await my.load(n); }));
    if (SK === my && M === m) m.sk = { img, ini: m.mode === 3 ? maniaIni(m.keys) : {} };
  }
  const TCOL = { don: '#eb452c', kat: '#438eac' };

  const tcirc = (m, o, x, y, al, sc) => {
    const ci0 = si_(m, o.big ? 'taikobigcircle' : 'taikohitcircle'), fb = !ci0 && sstd('hitcircle'), ci = ci0 || fb; g.save(); g.globalAlpha = al; g.translate(x, y); g.scale(sc, sc);
    if (ci) { const d = o.big ? 92 : 66, ov = ci0 ? si_(m, o.big ? 'taikobigcircleoverlay' : 'taikohitcircleoverlay') : sstd('hitcircleoverlay'); g.drawImage(tinted(ci, TCOL[o.k]), -d / 2, -d / 2, d, d); if (ov) g.drawImage(ov, -d / 2, -d / 2, d, d); }
    else { g.fillStyle = o.k === 'don' ? '#ec4b4b' : '#4b9bec'; g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, o.big ? 42 : 30, 0, 7); g.fill(); g.stroke(); }
    g.restore();
  };
  function taiko(m, t) {
    const y = 380, hx = 200, sp = m.sm * .22 * spd() / .7, f = fAt(F, t), bl = si_(m, 'taiko-bar-left'), br = si_(m, 'taiko-bar-right'), pr = f.k & 15;
    if (br) g.drawImage(br, 130, y - 70, 830, 140); else { const lg = g.createLinearGradient(0, y - 70, 0, y + 70); lg.addColorStop(0, ca(acc(), .3)); lg.addColorStop(.5, 'rgba(8,6,20,.72)'); lg.addColorStop(1, ca(acc(), .3)); g.fillStyle = lg; g.fillRect(0, y - 70, 960, 140); g.fillStyle = ca(acc(), .75); g.fillRect(0, y - 70, 960, 2); g.fillRect(0, y + 68, 960, 2); }
    if (bl) g.drawImage(bl, 0, y - 70, 130, 140); else { g.fillStyle = SK ? ca(acc(), .22) : 'rgba(20,16,40,.92)'; g.fillRect(0, y - 70, 130, 140); if (SK) { g.fillStyle = 'rgba(14,10,30,.78)'; g.fillRect(0, y - 70, 130, 140); g.fillStyle = ca(acc(), .22); g.fillRect(0, y - 70, 130, 140); } }
    { const ac = !si_(m, 'taikohitcircle') && sstd('approachcircle'); if (ac) { g.save(); g.globalAlpha = pr ? 1 : .8; g.drawImage(ac, hx - 44, y - 44, 88, 88); g.restore(); } else { g.save(); g.strokeStyle = SK ? (pr ? '#fff' : ca(acc(), .95)) : (pr ? '#ffffffee' : '#ffffffaa'); g.lineWidth = 4; if (pr) { g.shadowColor = SK ? acc() : '#fff'; g.shadowBlur = 18; } g.beginPath(); g.arc(hx, y, 40, 0, 7); g.stroke(); g.restore(); } }
    for (const o of m.ho) {
      const x = hx + (o.t - t) * sp, xe = hx + (o.end - t) * sp; if (x > 1040) break; if (xe < 100) continue;
      if (o.k === 'roll') {
        const hh = o.big ? 64 : 44, x1 = Math.max(x, 130), rm = si_(m, 'taiko-roll-middle') || si_(m, 'taiko-slider'), re = si_(m, 'taiko-roll-end');
        if (rm) { g.drawImage(rm, x1, y - hh / 2, Math.max(10, xe - x1), hh); if (re) dimg(re, xe, y, hh, hh); continue; }
        g.fillStyle = SK ? ca(acc(), .45) : '#ffd16688'; g.strokeStyle = SK ? acc() : '#ffd166'; g.lineWidth = 3; g.beginPath(); g.roundRect(x1, y - hh / 2, Math.max(10, xe - x1), hh, hh / 2); g.fill(); g.stroke(); continue;
      }
      if (o.k === 'swell') { const sx = Math.max(x, hx), pl = 1 + .05 * Math.sin(t / 90); g.save(); g.translate(sx, y); g.scale(pl, pl); g.fillStyle = '#ff9f4a'; g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 48, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.font = '800 22px system-ui'; g.fillText(o.hits || 0, 0, 0); g.restore(); continue; }
      if (o.res > 0 && t >= o.hitT) {
        const dt = t - o.hitT;
        if (dt < 320) {
          const p = dt / 320, c = TCOL[o.k], gl = si_(m, 'taiko-glow');
          if (gl) dimg(tinted(gl, c), hx, y, 100 + p * 70, 100 + p * 70, (1 - p) * .85);
          else { const R = 40 + p * 50, rg = g.createRadialGradient(hx, y, 4, hx, y, R); rg.addColorStop(0, c); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = (1 - p) * .8; g.fillStyle = rg; g.beginPath(); g.arc(hx, y, R, 0, 7); g.fill(); g.globalAlpha = 1; }
          g.strokeStyle = '#fff'; g.globalAlpha = 1 - p; g.lineWidth = 4; g.beginPath(); g.arc(hx, y, 40 + dt / 5, 0, 7); g.stroke(); g.globalAlpha = 1;
          tcirc(m, o, hx + dt * .12, y - dt * .45, 1 - p, 1 - p * .35);
        }
        continue;
      }
      if (x < 120) continue;
      tcirc(m, o, x, y, o.res === 0 && t > o.t ? .35 : 1, 1);
    }
    const k = f.k, P = Math.PI, di = si_(m, 'taiko-drum-inner'), dout = si_(m, 'taiko-drum-outer');
    if (di || dout) { const so = k & 10 ? 1.06 : 1, sn = k & 5 ? 1.06 : 1; if (dout) dimg(dout, 66, y, 112 * so, 112 * so, k & 10 ? 1 : .6); if (di) dimg(di, 66, y, 72 * sn, 72 * sn, k & 5 ? 1 : .6); return; }
    g.fillStyle = '#2a2442'; g.beginPath(); g.arc(66, y, 54, 0, 7); g.fill(); if (SK) { g.strokeStyle = ca(acc(), .9); g.lineWidth = 3; g.beginPath(); g.arc(66, y, 56, 0, 7); g.stroke(); }
    g.lineWidth = 14; for (const [bit, a0, a1] of [[2, P / 2, P * 1.5], [8, -P / 2, P / 2]]) { g.strokeStyle = k & bit ? '#4b9bec' : '#4b9bec44'; g.beginPath(); g.arc(66, y, 47, a0, a1); g.stroke(); }
    for (const [bit, a0, a1] of [[1, P / 2, P * 1.5], [4, -P / 2, P / 2]]) { g.fillStyle = k & bit ? '#ec4b4b' : '#ec4b4b44'; g.beginPath(); g.arc(66, y, 34, a0, a1); g.fill(); }
  }
  function mania(m, t) {
    const K = m.keys, sp = spd(), msk = fAt(F, t).x | 0, ini = (m.sk && m.sk.ini) || {}, tot = Math.min(78, 700 / K) * K, JL = clamp(+ini.hitposition || 402, 240, 480) * 1.5;
    let cw = String(ini.columnwidth || '').split(',').map(Number).filter(v => v > 0); if (cw.length < K) cw = Array(K).fill(1); cw = cw.slice(0, K); const sum = cw.reduce((a, b) => a + b, 0), W = cw.map(v => tot * v / sum), X = []; let ax = (960 - tot) / 2; for (const w of W) { X.push(ax); ax += w; }
    const x0 = X[0], lt = si_(m, 'mania-stage-light'), sl = si_(m, 'mania-stage-left'), sr = si_(m, 'mania-stage-right'), AC = acc(), mcol = n => rgb_(ini[n]), role = c => ((K % 2 && c === (K - 1) / 2) ? 2 : Math.min(c, K - 1 - c) % 2 ? 1 : 0), LC = mcol('colourjudgementline') || AC, CL = mcol('colourcolumnline'), pcol = c => (SK && SK.col.length ? SK.col[role(c) % SK.col.length] : AC);
    const sg = g.createLinearGradient(0, 0, 0, 720); sg.addColorStop(0, 'rgba(8,6,20,.7)'); sg.addColorStop(1, SK ? ca(AC, .3) : 'rgba(30,18,52,.8)'); g.fillStyle = sg; g.fillRect(x0, 0, tot, 720); for (let c = 0; c < K; c++) { const bc = mcol('colour' + (c + 1)); if (bc) { g.fillStyle = bc; g.globalAlpha = .55; g.fillRect(X[c], 0, W[c], 720); g.globalAlpha = 1; } }
    if (sl) g.drawImage(sl, x0 - sl.naturalWidth * 720 / sl.naturalHeight, 0, sl.naturalWidth * 720 / sl.naturalHeight, 720); else { g.fillStyle = SK ? ca(AC, .8) : '#ffffff30'; g.fillRect(x0 - 2, 0, 2, 720); }
    if (sr) g.drawImage(sr, x0 + tot, 0, sr.naturalWidth * 720 / sr.naturalHeight, 720); else { g.fillStyle = SK ? ca(AC, .8) : '#ffffff30'; g.fillRect(x0 + tot, 0, 2, 720); }
    const nm = (c, suf = '') => { const d = (K % 2 && c === (K - 1) / 2) ? 'S' : Math.min(c, K - 1 - c) % 2 ? '2' : '1'; return base_(ini['noteimage' + c + suf.toLowerCase()]) || (base_(ini['noteimage' + c]) || 'mania-note' + d) + suf.toLowerCase(); };
    const kn = (c, dn) => { const d = (K % 2 && c === (K - 1) / 2) ? 's' : Math.min(c, K - 1 - c) % 2 ? '2' : '1'; return base_(ini['keyimage' + c + (dn ? 'd' : '')]) || 'mania-key' + d + (dn ? 'd' : ''); };
    for (let c = 0; c < K; c++) { if (msk >> c & 1) { if (lt) { g.globalAlpha = .85; g.drawImage(lt, X[c], JL - 260, W[c], 260); g.globalAlpha = 1; } else { const lc = SK ? (mcol('colourlight' + (c + 1)) || pcol(c)) : '#7de3d0', gr = g.createLinearGradient(0, JL - 260, 0, JL); gr.addColorStop(0, ca(lc, 0)); gr.addColorStop(1, ca(lc, .42)); g.fillStyle = gr; g.fillRect(X[c], JL - 260, W[c], 260); } } g.fillStyle = CL || (SK ? ca(AC, .3) : '#ffffff14'); g.fillRect(X[c], 0, 1, 720); }
    g.fillRect(x0 + tot, 0, 1, 720); const hint = si_(m, 'mania-stage-hint'); if (hint) g.drawImage(hint, x0, JL - 8, tot, 24); else { g.fillStyle = SK ? LC : '#ff5fa2'; g.fillRect(x0, JL, tot, 5); }
    for (let c = 0; c < K; c++) { const kim = si_(m, kn(c, msk >> c & 1)) || si_(m, kn(c, 0)); if (kim) g.drawImage(kim, X[c], JL + 6, W[c], Math.min(120, W[c] * kim.naturalHeight / kim.naturalWidth)); else if (SK) { const on = msk >> c & 1, kc = mcol('colourlight' + (c + 1)) || pcol(c); g.fillStyle = ca(kc, on ? .85 : .28); g.strokeStyle = ca(kc, .9); g.lineWidth = 2; g.beginPath(); g.roundRect(X[c] + 3, JL + 12, W[c] - 6, 54, 8); g.fill(); g.stroke(); } }
    const col = c => (SK && SK.col.length ? SK.col[role(c) % SK.col.length] : K % 2 && c === (K - 1) / 2 ? '#ffd166' : Math.min(c, K - 1 - c) % 2 ? '#6ea8ff' : '#e8e8ff');
    const burst = (c, dt) => { if (dt > 280) return; const p = dt / 280, cxx = X[c] + W[c] / 2, r = W[c] * (.55 + p * .6), rg = g.createRadialGradient(cxx, JL, 2, cxx, JL, r); rg.addColorStop(0, '#fff'); rg.addColorStop(.45, col(c)); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = (1 - p) * .9; g.fillStyle = rg; g.beginPath(); g.arc(cxx, JL, r, 0, 7); g.fill(); g.globalAlpha = 1; };
    const note = (c, y, w, al, suf = '') => { const im = si_(m, nm(c, suf)) || (suf ? si_(m, nm(c)) : null); if (im) { g.globalAlpha = al; g.drawImage(im, X[c], y - Math.min(60, w * im.naturalHeight / im.naturalWidth), w, Math.min(60, w * im.naturalHeight / im.naturalWidth)); g.globalAlpha = 1; return; } g.globalAlpha = al; g.fillStyle = col(c); g.beginPath(); g.roundRect(X[c] + 3, y - 13, w - 6, 26, 6); g.fill(); if (SK) { g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 2; g.stroke(); g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(X[c] + 6, y - 11, w - 12, 8); } g.globalAlpha = 1; };
    for (const o of m.ho) {
      const yh = JL - (o.t - t) * sp; if (yh < -90) break; const yt = JL - (o.end - t) * sp, c = o.col, w = W[c], dim = o.res === 0 && t > o.t;
      if (o.k === 'hold') {
        if (o.tres != null && t >= (o.relT ?? o.end)) continue; const held = o.res > 0 && t >= o.hitT, hy = held ? Math.min(JL, yh) : yh; if (hy < -90 && yt < -90) continue;
        const body = si_(m, nm(c, 'L'));
        if (body) { g.globalAlpha = dim ? .3 : 1; g.drawImage(body, X[c], yt, w, Math.max(1, hy - yt)); g.globalAlpha = 1; } else { g.globalAlpha = dim ? .3 : .55; g.fillStyle = col(c); g.fillRect(X[c] + w * .2, yt, w * .6, hy - yt); g.globalAlpha = 1; }
        if (si_(m, nm(c, 'T'))) note(c, yt, w, dim ? .3 : 1, 'T'); note(c, hy, w, dim ? .3 : 1, 'H'); if (held && t < o.end) burst(c, 40); continue;
      }
      if (o.res > 0 && t >= o.hitT) { burst(c, t - o.hitT); continue; } if (yh > 760) continue; note(c, yh, w, dim ? .3 : 1);
    }
  }
  const FRN = ['fruit-catcher-idle-0', 'fruit-catcher-idle-1', 'fruit-catcher-idle-2', 'fruit-catcher-idle-3'];
  function catcher(m, t) {
    const sx = x => 96 + x * 1.5, CY = 620, pre = m.pre, rr = (54.4 - 4.48 * m.cs) * .55, f = fAt(F, t), nx = F[Math.min(F.length - 1, F.indexOf(f) + 1)], cx = nx.t > f.t && t > f.t ? f.x + (nx.x - f.x) * Math.min(1, (t - f.t) / (nx.t - f.t)) : f.x;
    const lg = g.createLinearGradient(0, 0, 0, 720); lg.addColorStop(0, 'rgba(10,8,26,.3)'); lg.addColorStop(1, 'rgba(40,24,70,.62)'); g.fillStyle = lg; g.fillRect(96, 0, 768, 720); if (SK) { const ag = g.createLinearGradient(0, 0, 0, 720); ag.addColorStop(0, ca(acc(), 0)); ag.addColorStop(1, ca(acc(), .3)); g.fillStyle = ag; g.fillRect(96, 0, 768, 720); } g.fillStyle = SK ? ca(acc(), .85) : '#ffffff22'; g.fillRect(94, 0, 2, 720); g.fillRect(864, 0, 2, 720);
    const pal = ['#ff5fa2', '#7de3d0', '#ffd166', '#a78bfa'], FR = ['apple', 'grapes', 'orange', 'pear'], ccol = o => (SK && SK.col.length ? SK.col[(o.ci || 0) % SK.col.length] : pal[(o.ci || 0) % 4]); let sq = 0;
    for (const o of m.ho) {
      const dt = o.t - t; if (dt > pre) break; if (dt < -400) continue;
      if (o.res > 0 && t >= o.t) {
        const a = -dt; if (a < 160) sq = Math.max(sq, 1 - a / 160);
        if (o.k === 'fruit' && a < 320) { const p = a / 320; g.fillStyle = ccol(o); g.globalAlpha = 1 - p; for (let i = 0; i < 7; i++) { const ang = -Math.PI * (.1 + .8 * i / 6), d = 12 + a * .22 * (1 + (i % 3) * .3); g.beginPath(); g.arc(sx(cx) + Math.cos(ang) * d, CY - 6 + Math.sin(ang) * d, 4.5 * (1 - p) + 1, 0, 7); g.fill(); } g.globalAlpha = 1; }
        continue;
      }
      const y = CY - dt / pre * (CY - 40); if (y > 700) continue; const al = o.res === 0 && dt < 0 ? .35 : 1, cc = ccol(o);
      const nmn = o.k === 'fruit' ? 'fruit-' + FR[(o.fi || 0) % 4] : 'fruit-drop', real = si_(m, nmn), fb = !real && sstd('hitcircle'), im = real || fb;
      if (im) {
        const d = o.k === 'fruit' ? rr * 3 : rr * (fb ? 1.1 : 1.5), ov = real ? si_(m, nmn + '-overlay') : sstd('hitcircleoverlay'), ang = o.k === 'fruit' && !fb ? (t * .0032 * ((o.ci || 0) % 2 ? -1 : 1) + (o.fi || 0)) : 0;
        g.save(); g.globalAlpha = al; g.translate(sx(o.x), y); g.rotate(ang); g.drawImage(tinted(im, cc), -d / 2, -d / 2, d, d); if (ov) g.drawImage(ov, -d / 2, -d / 2, d, d); g.restore(); continue;
      }
      g.globalAlpha = al; g.fillStyle = o.k === 'fruit' ? cc : '#8fd3ff'; g.strokeStyle = '#fff'; g.lineWidth = 3; const R = o.k === 'fruit' ? rr * 1.5 : rr * .7; g.beginPath(); g.arc(sx(o.x), y, R, 0, 7); g.fill(); if (o.k === 'fruit') g.stroke(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(sx(o.x) - R * .3, y - R * .3, R * .28, 0, 7); g.fill(); g.globalAlpha = 1;
    }
    const w = catchW(m.cs) * 1.5, lj = lastJ(m, t), fail = lj && lj.brk && t >= lj.jt && t - lj.jt < 380 ? si_(m, 'fruit-catcher-fail') : null, fr = FRN.map(n => si_(m, n)).filter(Boolean);
    const ci = fail || (fr.length > 1 ? fr[Math.floor(t / 90) % fr.length] : (si_(m, 'fruit-catcher-idle') || fr[0]));
    g.save(); g.translate(sx(cx), CY + 18); g.scale(1 + .08 * sq, 1 - .12 * sq);
    if (ci) { const cw2 = w * 1.25, ch = cw2 * ci.naturalHeight / ci.naturalWidth; g.drawImage(ci, -cw2 / 2, -ch, cw2, ch); g.restore(); return; }
    g.fillStyle = SK ? acc() : (f.k & 1 ? '#ffd166' : '#fff'); g.beginPath(); g.roundRect(-w / 2, -18, w, 16, 8); g.fill(); g.fillStyle = f.k & 1 ? '#ffd166' : '#fff'; g.beginPath(); g.arc(0, -26, 14, 0, 7); g.fill(); g.restore();
  }
  window.xmDraw = t => { const m = M; if (m.skFor !== SK) ensureSkin(m).catch(() => {}); bg(); m.mode === 1 ? taiko(m, t) : m.mode === 3 ? mania(m, t) : catcher(m, t); hud(m, t); };
  window.xmBuild = (mode, txt, F2, mi) => { const m = build(mode, txt, F2, mi, { parseMap, buildPath, posAt, slideFrac }); const ti = q('#title'); if (ti) ti.textContent += ' · ' + NAMES[mode]; const cv = g.canvas; if (cv) { cv.classList.remove('xm-in'); void cv.offsetWidth; cv.classList.add('xm-in'); } return m; };

  /* ---------- Scroll-Geschwindigkeit + Modus-abhängige UI ---------- */
  setInterval(() => {
    const alt = typeof M !== 'undefined' && M && M.mode > 0; document.body.classList.toggle('xm-alt', !!alt);
    const bar = q('#xBar'); if (!bar) return; let b = bar.querySelector('[data-xm=sc]');
    if (!b) { b = document.createElement('button'); b.type = 'button'; b.className = 'xb'; b.dataset.xm = 'sc'; b.addEventListener('click', () => { si = (si + 1) % SPD.length; put('osuScroll', si); b.textContent = '⏩' + SPD[si]; }); bar.append(b); }
    b.hidden = !(alt && M.mode !== 2); b.textContent = '⏩' + SPD[si]; b.title = b.ariaLabel = T('Scroll-Geschwindigkeit', 'Scroll speed');
  }, 400);
})();
