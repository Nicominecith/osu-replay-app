/* Sicherer BBCode-Renderer für osu!-Profile (me!-Seite / Signatur). Alles wird zuerst maskiert; nur erlaubte Tags werden zu HTML. */
(() => {
  'use strict';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const COL = new Set(['red', 'green', 'blue', 'yellow', 'orange', 'pink', 'purple', 'white', 'black', 'gray', 'grey', 'cyan', 'magenta', 'lime', 'teal', 'gold', 'silver', 'brown', 'hotpink', 'skyblue', 'violet', 'crimson']);
  const SIZE = { 50: 50, 85: 85, 100: 100, 150: 150, 1: 85, 2: 100, 3: 150 };
  const url = u => { u = String(u || '').trim(); return /^https?:\/\/[^\s<>"]{1,500}$/i.test(u) ? u : ''; };
  const TAGS = 'b|i|u|s|strike|centre|center|size|color|url|img|quote|code|box|spoilerbox|list|\\*|heading|notice|profile';
  // osu! [imagemap]: Bild-URL, danach abwechselnd Prozent-Koordinaten und Ziel-URL.
  // URLs werden validiert und die klickbaren Flächen bleiben innerhalb des Bildes.
  function imageMap(source) {
    const lines = String(source || '').split(/\r?\n/).map(x => x.trim()).filter(Boolean);
    const image = url(lines.shift()); if (!image) return '';
    const areas = [];
    for (let i = 0; i + 1 < lines.length; i += 2) {
      const nums = lines[i].split(/[\s,]+/).map(Number);
      if (nums.length !== 4 || nums.some(n => !Number.isFinite(n))) continue;
      const [x, y, w, h] = nums;
      if (x < 0 || y < 0 || w <= 0 || h <= 0 || x > 100 || y > 100 || x + w > 100.01 || y + h > 100.01) continue;
      const targetLine = lines[i + 1], match = /https?:\/\/[^\s<>"']+/i.exec(targetLine);
      const href = match && url(match[0]); if (!href) continue;
      const label = targetLine.slice(match.index + match[0].length).trim();
      areas.push(`<a class="bb-map-area" href="${esc(href)}" target="_blank" rel="noopener noreferrer nofollow" aria-label="${esc(label || 'Link öffnen')}" title="${esc(label || href)}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"></a>`);
    }
    return `<div class="bb-imagemap"><img src="${esc(image)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentElement.remove()">${areas.join('')}</div>`;
  }
  function bb(raw, opt = {}) {
    const maxImg = opt.maxImg ?? 6; let imgs = 0;
    const maps = [];
    const source = String(raw ?? '').slice(0, 8000).replace(/\[imagemap\]([\s\S]*?)\[\/imagemap\]/gi, (_, body) => { const i = maps.push(imageMap(body)) - 1; return `\u0000IMAGEMAP${i}\u0000`; });
    const s = esc(source.replace(/\r\n?/g, '\n').replace(/\n{4,}/g, '\n\n\n'));
    const re = new RegExp('\\[(\\/?)(' + TAGS + ')(?:=([^\\]\\n]{0,300}))?\\]', 'gi'); let out = '', last = 0, m; const st = [];
    const text = t => { out += t.replace(/\n/g, '<br>'); };
    const closeTop = () => { const e = st.pop(); if (e) out += e.close; };
    while ((m = re.exec(s))) {
      text(s.slice(last, m.index)); last = re.lastIndex;
      const closing = m[1] === '/', tag = m[2].toLowerCase(), arg = m[3];
      if (closing) { const i = st.map(e => e.tag).lastIndexOf(tag === 'center' ? 'centre' : tag === 'strike' ? 's' : tag === 'spoilerbox' ? 'box' : tag); if (i >= 0) while (st.length > i) closeTop(); continue; }
      if (tag === 'img') { const end = s.toLowerCase().indexOf('[/img]', last); if (end < 0) continue; const u = url(s.slice(last, end).trim()); last = re.lastIndex = end + 6; if (u && imgs < maxImg) { imgs++; out += `<img src="${u}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`; } else if (u) out += `<a href="${u}" target="_blank" rel="noopener noreferrer nofollow">${u}</a>`; continue; }
      if (tag === 'url' && !arg) { const end = s.toLowerCase().indexOf('[/url]', last); if (end < 0) continue; const u = url(s.slice(last, end).replace(/<br>/g, '').trim()); const label = s.slice(last, end); last = re.lastIndex = end + 6; out += u ? `<a href="${u}" target="_blank" rel="noopener noreferrer nofollow">${label}</a>` : label; continue; }
      if (tag === 'code') { const end = s.toLowerCase().indexOf('[/code]', last); if (end < 0) continue; out += '<pre>' + s.slice(last, end) + '</pre>'; last = re.lastIndex = end + 7; continue; }
      if (tag === '*') { const l = [...st].reverse().find(e => e.tag === 'list'); if (l) { out += (l.li ? '</li>' : '') + '<li>'; l.li = true; } continue; }
      const open = (t, o, c) => { st.push({ tag: t, close: c }); out += o; };
      if (st.length > 40) continue;
      switch (tag) {
        case 'b': open('b', '<b>', '</b>'); break;
        case 'i': open('i', '<i>', '</i>'); break;
        case 'u': open('u', '<u>', '</u>'); break;
        case 's': case 'strike': open('s', '<s>', '</s>'); break;
        case 'centre': case 'center': open('centre', '<div class="bb-c">', '</div>'); break;
        case 'heading': open('heading', '<h5>', '</h5>'); break;
        case 'notice': open('notice', '<div class="bb-n">', '</div>'); break;
        case 'quote': open('quote', '<blockquote>', '</blockquote>'); break;
        case 'size': { const z = SIZE[parseInt(arg, 10)]; open('size', z ? `<span style="font-size:${z}%">` : '<span>', '</span>'); break; }
        case 'color': { const c = String(arg || '').trim().toLowerCase(); open('color', /^#[0-9a-f]{3,8}$/.test(c) || COL.has(c) ? `<span style="color:${c}">` : '<span>', '</span>'); break; }
        case 'url': { const u = url(arg); open('url', u ? `<a href="${u}" target="_blank" rel="noopener noreferrer nofollow">` : '<span>', u ? '</a>' : '</span>'); break; }
        case 'profile': { const id = parseInt(arg, 10); open('profile', id > 0 ? `<a href="https://osu.ppy.sh/users/${id}" target="_blank" rel="noopener noreferrer">` : '<span>', id > 0 ? '</a>' : '</span>'); break; }
        case 'box': case 'spoilerbox': open('box', `<details class="bb-box"><summary>${arg ? arg : 'Mehr'}</summary>`, '</details>'); break;
        case 'list': { const e = { tag: 'list', li: false, get close() { return (this.li ? '</li>' : '') + '</ul>'; } }; st.push(e); out += '<ul>'; break; }
      }
    }
    text(s.slice(last)); while (st.length) closeTop();
    return out.replace(/\u0000IMAGEMAP(\d+)\u0000/g, (_, i) => maps[Number(i)] || '');
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = { bb };
  if (typeof window !== 'undefined') window.xBB = bb;
})();
