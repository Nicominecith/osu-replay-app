import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const { bb } = createRequire(import.meta.url)('../public/bbcode.js');
const SIG = '[centre][size=150][b][color=#ff66aa]nicominecit[/color][/b][/size]\n[color=#7de3d0]osu! Replay-Fan[/color]\n\n[url=https://osureplay.netlify.app][b]▶ Meine Replays im Browser ansehen[/b][/url]\nA/B-Vergleich · Aim-Analyse\n[/centre]';

test('Meine Signatur wird korrekt gerendert', () => {
  const h = bb(SIG);
  assert.match(h, /<div class="bb-c">/); assert.match(h, /font-size:150%/); assert.match(h, /color:#ff66aa/);
  assert.match(h, /<a href="https:\/\/osureplay\.netlify\.app" target="_blank" rel="noopener noreferrer nofollow"><b>▶ Meine Replays/);
  assert.equal((h.match(/<div/g) || []).length, (h.match(/<\/div>/g) || []).length);
});
test('Sicherheit: HTML, javascript:-Links, Event-Handler und CSS-Injection', () => {
  const h = bb('<script>alert(1)</script>[url=javascript:alert(1)]x[/url][url]javascript:alert(2)[/url][img]data:text/html,x[/img][color=red;background:url(x)]c[/color]"><img onerror=x>');
  assert.ok(!/<script|href="javascript|<img src="data|onerror=x>|background:url/i.test(h.replace(/&lt;img onerror=x&gt;/g, '')), h);
  assert.ok(h.includes('&lt;script&gt;'));
});
test('Bilder: nur https/http, höchstens 6, Rest als Link', () => {
  const h = bb('[img]https://a.b/1.png[/img]'.repeat(8)); assert.equal((h.match(/<img /g) || []).length, 6); assert.equal((h.match(/<a /g) || []).length, 2);
});
test('Listen, Boxen, nicht geschlossene Tags', () => {
  const h = bb('[list][*]eins[*]zwei[/list][box=Titel]versteckt[/box][b]offen'); assert.match(h, /<ul><li>eins<\/li><li>zwei<\/li><\/ul>/); assert.match(h, /<details class="bb-box"><summary>Titel<\/summary>versteckt<\/details>/); assert.ok(h.endsWith('</b>'));
});
test('Einbindung im Profil', () => {
  const idx = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
  assert.ok(idx.includes('window.xBB(sigRaw)') && idx.includes('Signatur / Über mich') && idx.includes('/bbcode.js'));
  assert.ok(readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8').includes('/bbcode.js'));
});

test('osu! imagemap rendert Bild und prozentuale anklickbare Bereiche statt Rohcode', () => {
  const h = bb('[imagemap]\nhttps://images.example/banner.png\n0 0 23.38 100\nhttps://osu.ppy.sh/users/7341183/osu ASecretBox\n27.24 21.67 19.29 51.99\nhttps://osu.ppy.sh/users/12736534/osu treyarch\n[/imagemap]');
  assert.match(h, /class="bb-imagemap"/);
  assert.match(h, /src="https:\/\/images\.example\/banner\.png"/);
  assert.match(h, /left:0%;top:0%;width:23\.38%;height:100%/);
  assert.match(h, /href="https:\/\/osu\.ppy\.sh\/users\/7341183\/osu"/);
  assert.doesNotMatch(h, /\\[imagemap\\]/i);
});

test('imagemap verwirft unsichere URLs und ungültige Flächen', () => {
  const h = bb('[imagemap]\nhttps://images.example/banner.png\n-1 0 30 100\njavascript:alert(1)\n0 0 20 100\nhttps://osu.ppy.sh/users/1\n[/imagemap]');
  assert.equal((h.match(/class="bb-map-area"/g) || []).length, 1);
  assert.doesNotMatch(h, /javascript:/i);
});
