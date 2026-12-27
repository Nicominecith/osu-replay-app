// Spiel direkt in der Seite (ohne iframe). Der fertige Build liegt in /nicominecith/assets.
(() => {
  'use strict';
  const q = s => document.querySelector(s), sleep = ms => new Promise(r => setTimeout(r, ms));
  let boot = null;
  const root = document.createElement('div'); root.id = 'game-root'; root.hidden = true;
  const load = document.createElement('div'); load.id = 'game-load'; load.hidden = true;
  load.innerHTML = '<i></i><p role="status">Spiel wird geladen…</p><button type="button">Abbrechen</button>';
  document.body.append(root, load);
  const close = () => location.replace(location.pathname); // Neuladen beendet Ton, Tasten und Grafik sicher
  load.querySelector('button').onclick = close;

  async function start() {
    try { await Promise.race([syncGameSkin(), sleep(4000)]); } catch {}
    try { forceGameGl(); syncGameVideo(); } catch {}
    await import('/nicominecith/assets/index-D-irMmMR.js');
    for (let i = 0; i < 100 && !root.querySelector('canvas'); i++) await sleep(300);
    if (!root.querySelector('canvas')) throw new Error('kein Canvas');
    await sleep(1500);
    load.hidden = true;
    sample();
  }
  async function sample() { // Tutorial-Map beim ersten Start
    try {
      if (localStorage.getItem('osuSampleDone')) return;
      const r = await fetch('/nicominecith/sample.osz'); if (!r.ok) return;
      await deliver('Nicominecith - Tutorial Beat.osz', await r.arrayBuffer()); localStorage.setItem('osuSampleDone', '1');
    } catch (e) { console.warn(e); }
  }
  function open() {
    root.hidden = false;
    if (!boot) {
      load.hidden = false;
      try { history.pushState({ game: 1 }, ''); } catch {}
      boot = start().catch(e => { console.error(e); load.querySelector('p').textContent = 'Das Spiel startet nicht. Tippe auf Abbrechen und versuche es erneut.'; throw e; });
    }
    return boot;
  }
  async function deliver(name, buf) {
    await open();
    const dt = new DataTransfer(); dt.items.add(new File([buf], name));
    window.dispatchEvent(new DragEvent('drop', { dataTransfer: dt, bubbles: true, cancelable: true }));
    await sleep(1800);
  }
  window.osuGame = { open, close, deliver };
  addEventListener('popstate', () => { if (boot) close(); });

  // „Maps laden“
  const pick = document.createElement('input'); pick.type = 'file'; pick.multiple = true; pick.accept = '.osz,.osk,.zip'; pick.hidden = true;
  document.body.append(pick);
  pick.onchange = async () => { const files = [...pick.files]; pick.value = ''; for (const f of files) await deliver(f.name, await f.arrayBuffer()); };
  const play = q('#nicominecithBtn');
  if (play) {
    play.onclick = () => open().catch(() => {});
    const maps = document.createElement('button'); maps.type = 'button'; maps.id = 'mapsBtn'; maps.className = 'ghost'; maps.textContent = 'Maps laden';
    maps.onclick = () => pick.click(); play.after(maps);
  }

  const card = q('#gPlay');
  if (card) {
    const c = card.cloneNode(true); c.id = 'gMaps'; c.querySelector('.i').textContent = '📁'; c.querySelector('b').textContent = 'Maps laden'; c.querySelector('small').textContent = '.osz-Dateien ins Spiel holen';
    c.onclick = () => pick.click(); card.after(c);
  }

  // Player übernimmt Farben und Hitcircle des gewählten Skins
  let last;
  setInterval(() => {
    const sk = typeof SK !== 'undefined' ? SK : null; if (sk === last) return; last = sk;
    const s = document.documentElement.style, col = (sk && sk.col) || [], hc = sk && sk.img.hitcircle;
    s.setProperty('--sk1', col[0] || '#ff66aa'); s.setProperty('--sk2', col[1] || col[0] || '#8f7bff');
    s.setProperty('--sk-hit', hc ? `url("${hc.src}")` : 'none');
  }, 500);
})();
