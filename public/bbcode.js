/* Sicherer BBCode-Renderer für osu!-Profile (me!-Seite / Signatur). Alles wird zuerst maskiert; nur erlaubte Tags werden zu HTML. */
(() => {
  'use strict';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const COL = new Set(['red', 'green', 'blue', 'yellow', 'orange', 'pink', 'purple', 'white', 'black', 'gray', 'grey', 'cyan', 'magenta', 'lime', 'teal', 'gold', 'silver', 'brown', 'hotpink', 'skyblue', 'violet', 'crimson']);
  const SIZE = { 50: 50, 85: 85, 100: 100, 150: 150, 1: 85, 2: 100, 3: 150 };
  const url = u => { u = String(u || '').trim(); return /^https?:\/\/[^\s<>"]{1,500}$/i.test(u) ? u : ''; };
  const TAGS = 'b|i|u|s|strike|centre|center|size|color|url|img|imagemap|quote|code|c|box|spoilerbox|spoiler|list|\\*|heading|notice|profile|email|youtube|audio';
  function bb(raw, opt = {}) {
    const maxImg = opt.maxImg ?? 6; let imgs = 0;
    const s = esc(String(raw ?? '').slice(0, 8000).replace(/\r\n?/g, '\n').replace(/\n{4,}/g, '\n\n\n'));
    const re = new RegExp('\\[(\\/?)(' + TAGS + ')(?:=([^\\]\\n]{0,300}))?\\]', 'gi'); let out = '', last = 0, m; const st = [];
    const text = t => { out += t.replace(/\n/g, '<br>'); };
    const closeTop = () => { const e = st.pop(); if (e) out += e.close; };
    while ((m = re.exec(s))) {
      text(s.slice(last, m.index)); last = re.lastIndex;
      const closing = m[1] === '/', tag = m[2].toLowerCase(), arg = m[3];
      if (closing) { const i = st.map(e => e.tag).lastIndexOf(tag === 'center' ? 'centre' : tag === 'strike' ? 's' : tag === 'spoilerbox' ? 'box' : tag); if (i >= 0) while (st.length > i) closeTop(); continue; }
      if (tag === 'img') { const end = s.toLowerCase().indexOf('[/img]', last); if (end < 0) continue; const u = url(s.slice(last, end).trim()); last = re.lastIndex = end + 6; if (u && imgs < maxImg) { imgs++; out += `<img src="${u}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`; } else if (u) out += `<a href="${u}" target="_blank" rel="noopener noreferrer nofollow">${u}</a>`; continue; }
      if (tag === 'url' && !arg) { const end = s.toLowerCase().indexOf('[/url]', last); if (end < 0) continue; const u = url(s.slice(last, end).replace(/<br>/g, '').trim()); const label = s.slice(last, end); last = re.lastIndex = end + 6; out += u ? `<a href="${u}" target="_blank" rel="noopener noreferrer nofollow">${label}</a>` : label; continue; }
      if (tag === 'imagemap') { // [imagemap] Bild-URL, danach pro Zeile: x y breite höhe link titel (Prozentwerte)
        const end = s.toLowerCase().indexOf('[/imagemap]', last); if (end < 0) continue;
        const lines = s.slice(last, end).split('\n').map(x => x.trim()).filter(Boolean); last = re.lastIndex = end + 11;
        const img = url(lines.shift()); if (!img || imgs >= maxImg) continue; imgs++;
        const f = n => Math.max(0, Math.min(100, +n)), areas = lines.map(l => { const q = /^(-?[\d.]+)\s+(-?[\d.]+)\s+([\d.]+)\s+([\d.]+)\s+(\S+)(?:\s+(.*))?$/.exec(l); const u = q && url(q[5]); return u ? `<a href="${u}" target="_blank" rel="noopener noreferrer nofollow" title="${(q[6] || '').replace(/"/g, '')}" style="left:${f(q[1])}%;top:${f(q[2])}%;width:${f(q[3])}%;height:${f(q[4])}%"></a>` : ''; }).join('');
        out += `<div class="bb-map"><img src="${img}" loading="lazy" alt="" referrerpolicy="no-referrer">${areas}</div>`; continue;
      }
      if (tag === 'youtube' || tag === 'audio' || tag === 'email') {
        const end = s.toLowerCase().indexOf('[/' + tag + ']', last); if (end < 0) continue; const v = s.slice(last, end).trim(); last = re.lastIndex = end + tag.length + 3;
        if (tag === 'youtube' && /^[\w-]{6,20}$/.test(v)) out += `<a href="https://www.youtube.com/watch?v=${v}" target="_blank" rel="noopener noreferrer">▶ YouTube</a>`;
        else if (tag === 'audio' && url(v)) out += `<a href="${url(v)}" target="_blank" rel="noopener noreferrer nofollow">♪ Audio</a>`;
        else if (tag === 'email' && /^[^\s@<>"&]+@[^\s@<>"&]+$/.test(v)) out += `<a href="mailto:${v}">${v}</a>`;
        continue;
      }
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
        case 'c': open('c', '<code>', '</code>'); break;
        case 'spoiler': open('spoiler', '<span class="bb-sp">', '</span>'); break;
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
    text(s.slice(last)); while (st.length) closeTop(); return out;
  }
  // Fallback, wenn osu! nur das fertige HTML liefert: nur erlaubte Tags/Attribute, Bilder und Links nur über https
  const OK = new Set(['A', 'B', 'I', 'U', 'S', 'DEL', 'STRONG', 'EM', 'P', 'DIV', 'SPAN', 'CENTER', 'BLOCKQUOTE', 'UL', 'OL', 'LI', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'DETAILS', 'SUMMARY', 'CODE', 'PRE', 'TABLE', 'TBODY', 'TR', 'TD', 'TH']);
  function fromHtml(h) {
    if (typeof DOMParser === 'undefined') return ''; let imgs = 0;
    const d = new DOMParser().parseFromString(String(h || '').slice(0, 60000), 'text/html');
    const walk = n => { let o = ''; for (const c of n.childNodes) {
      if (c.nodeType === 3) { o += esc(c.nodeValue); continue; } if (c.nodeType !== 1) continue; const t = c.tagName;
      if (t === 'BR') { o += '<br>'; continue; }
      if (t === 'IMG') { const u = url(c.getAttribute('src')); if (u && imgs++ < 8) o += `<img src="${esc(u)}" loading="lazy" alt="" referrerpolicy="no-referrer">`; continue; }
      if (!OK.has(t)) { if (!/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|FORM|INPUT|BUTTON|SVG|LINK|META|AUDIO|VIDEO)$/.test(t)) o += walk(c); continue; }
      const u = t === 'A' ? url(c.getAttribute('href')) : '', at = t === 'A' && u ? ` href="${esc(u)}" target="_blank" rel="noopener noreferrer nofollow"` : '';
      o += `<${t.toLowerCase()}${at}>${walk(c)}</${t.toLowerCase()}>`; } return o; };
    return walk(d.body);
  }
  bb.fromHtml = fromHtml;
  if (typeof module !== 'undefined' && module.exports) module.exports = { bb };
  if (typeof window !== 'undefined') window.xBB = bb;
})();
