/* Maskottchen: Stimmung der Statusmeldungen, Fertig-Bubble am Replay-Ende, Splash beim ersten Start.
   Sprites liegen in /mascot/<name>.webp (aus mascot-expressions.jpg freigestellt). */
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const en = () => { try { return localStorage.getItem('osuLang') === 'en'; } catch { return false; } };
  const T = (d, e) => en() ? e : d;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Stimmung aus dem Text der Statusmeldungen ableiten; CSS zeigt dazu den passenden Ausdruck */
  const mood = txt => {
    txt = (txt || '').trim(); if (!txt) return '';
    if (/nicht|Fehler|fehlgeschlagen|zu groß|abgelaufen|fehlt|Kein Ton|not |failed|error/i.test(txt)) return 'err';
    if (/^(Lade|Lese|Suche|Prüfe|Loading|Reading)|…$/.test(txt)) return 'wait';
    if (/geladen|Tippe|bereit|fertig|gespeichert|importiert|loaded|ready|saved|imported/i.test(txt)) return 'ok';
    return 'hi';
  };
  for (const sel of ['#msg', '#gMsg']) {
    const n = $(sel); if (!n) continue;
    const f = () => { const m = mood(n.textContent); if (m) n.dataset.m = m; else delete n.dataset.m; };
    new MutationObserver(f).observe(n, { childList: true, characterData: true, subtree: true }); f();
  }

  /* Fertig-Bubble: erscheint einmal pro Replay, wenn es bis zum Ende gelaufen ist */
  const bub = document.createElement('div'); bub.id = 'mBubble'; bub.hidden = true; bub.setAttribute('role', 'status');
  bub.innerHTML = '<img alt="" width="72" height="72"><div><b></b><small></small></div>'; document.body.append(bub);
  let hideT = 0, shownFor = null;
  const show = (m, a, b) => { bub.querySelector('img').src = `/mascot/${m}.webp`; bub.querySelector('b').textContent = a; bub.querySelector('small').textContent = b; bub.hidden = false; bub.classList.remove('in'); void bub.offsetWidth; bub.classList.add('in'); clearTimeout(hideT); hideT = setTimeout(() => { bub.hidden = true; }, 6000); };
  bub.addEventListener('click', () => { bub.hidden = true; });
  setInterval(() => {
    try {
      const v = $('#viewer'); if (!v || v.hidden || typeof M === 'undefined' || !M || playing || !(end > 0)) return;
      if (t < end - 5 || shownFor === M) return; shownFor = M;
      const s = M.stats || {}, last = (M.ev || [])[(M.ev || []).length - 1], acc = last ? (last.a * 100).toFixed(2) + ' %' : '';
      const miss = s.miss || 0, info = [acc, miss + ' Miss' + (miss === 1 ? '' : 'es'), s.mx ? s.mx + 'x' : ''].filter(Boolean).join(' · ');
      if (!miss && s.mx) show('cheer', T('Full Combo! 🎉', 'Full combo! 🎉'), info);
      else if (last && last.a >= .97) show('proud', T('Richtig stark gespielt!', 'Really strong play!'), info);
      else show('thumbs', T('Replay beendet', 'Replay finished'), info);
    } catch {}
  }, 500);

  /* Splash beim ersten Start einer Sitzung */
  try {
    if (!reduce && !sessionStorage.getItem('mSplash')) {
      sessionStorage.setItem('mSplash', '1');
      const sp = document.createElement('div'); sp.id = 'mSplash';
      sp.innerHTML = '<div><img src="/mascot/hi.webp" alt="" width="150" height="150"><b>Osu Replay</b><i></i></div>'; document.body.append(sp);
      const done = () => { sp.classList.add('out'); setTimeout(() => sp.remove(), 450); };
      setTimeout(done, 1100); setTimeout(done, 3000);
    }
  } catch {}
  window.xMascot = { show };
})();
