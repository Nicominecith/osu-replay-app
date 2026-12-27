// Skin-Anzeige im Replay, Video-Schalter, Steuerung
(() => {
  'use strict';
  const q = s => document.querySelector(s);
  // Browser bitten, gespeicherte Skins nicht von selbst zu löschen
  navigator.storage?.persist?.().catch(() => {});

  // HUD aus dem Skin (osu!-Skins rechnen mit 768 px Höhe, die Zeichenfläche hat 720)
  const K = 720 / 768;
  window.skinHud = (g, hp, e, score) => {
    const im = typeof SK !== 'undefined' && SK ? SK.img : null;
    if (!im || !im['scorebar-colour']) return false;
    const w = i => i.naturalWidth / (i.hd || 1) * K, h = i => i.naturalHeight / (i.hd || 1) * K;
    g.globalAlpha = 1;
    const bg = im['scorebar-bg'], bar = im['scorebar-colour'], ki = im['scorebar-ki'];
    if (bg) g.drawImage(bg, 0, 0, w(bg), h(bg));
    const x = 5 * K, y = 16 * K;
    if (hp > 0) g.drawImage(bar, 0, 0, bar.naturalWidth * hp, bar.naturalHeight, x, y, w(bar) * hp, h(bar));
    if (ki) g.drawImage(ki, x + w(bar) * hp - w(ki) / 2, y + h(bar) / 2 - h(ki) / 2, w(ki), h(ki));
    const name = { '.': 'dot', '%': 'percent', x: 'x' };
    const text = (str, px, py, s, right) => {
      const l = [...str].map(c => im['score-' + (name[c] || c)]);
      if (l.some(i => !i)) { g.fillStyle = '#fff'; g.font = `700 ${48 * s}px Sora,sans-serif`; g.textAlign = right ? 'right' : 'left'; g.textBaseline = 'top'; g.fillText(str, px, py); g.textBaseline = 'alphabetic'; return; }
      let cx = right ? px - l.reduce((a, i) => a + w(i) * s, 0) : px;
      for (const i of l) { g.drawImage(i, cx, py, w(i) * s, h(i) * s); cx += w(i) * s; }
    };
    text(String(Math.round(score)).padStart(8, '0'), 950, 6, .96, true);
    text((e.a * 100).toFixed(2) + '%', 950, 58, .6, true);
    text(e.c + 'x', 8, 650, 1.1, false);
    return true;
  };

  // Map-Video an/aus
  const vb = document.createElement('button'); vb.type = 'button'; vb.className = 'vb'; vb.id = 'vidBtn';
  const paint = () => { vb.textContent = S.mapVideo ? 'Video an' : 'Video aus'; vb.setAttribute('aria-pressed', String(!!S.mapVideo)); };
  vb.onclick = () => {
    S.mapVideo = !S.mapVideo; saveS(); paint();
    if (!S.mapVideo) { resetVideo(); q('#stage').classList.remove('vid'); }
    else if (M && curScore) loadMapBackgroundVideo(curScore.beatmapset.id, M.video, M.videoOffset).catch(() => {});
  };
  q('#vbar')?.prepend(vb); paint();
  q('#gear2')?.addEventListener('click', () => setTimeout(paint, 300));
  q('#close')?.addEventListener('click', () => setTimeout(paint));

  // 5 Sekunden zurück / vor
  const seek = q('#seek');
  const jump = (label, ms) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'jump'; b.textContent = label; b.setAttribute('aria-label', label + ' Sekunden springen');
    b.onclick = () => { if (q('#pp').disabled) return; seek.value = +seek.value + ms; seek.dispatchEvent(new Event('input')); };
    return b;
  };
  q('#pp').before(jump('−5', -5000)); q('#pp').after(jump('+5', 5000));
})();
