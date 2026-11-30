import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const A = require('../public/analysis.js');
const rd = f => readFileSync(new URL(f, import.meta.url), 'utf8');

test('Aim: Overaim, Underaim und genau getroffen', () => {
  const ho = [{ type: 1, x: 0, y: 0 }, { type: 1, x: 200, y: 0, res: 3, hitT: 100 }, { type: 1, x: 400, y: 0, res: 3, hitT: 200 }, { type: 1, x: 600, y: 0, res: 3, hitT: 300 }];
  const F = [{ t: 0, x: 0, y: 0 }, { t: 100, x: 230, y: 0 }, { t: 200, x: 370, y: 20 }, { t: 300, x: 600, y: 0 }];
  const r = A.aim(ho, F, 40, 0);
  assert.equal(r.n, 3); assert.equal(r.over, 1); assert.equal(r.under, 1); assert.ok(r.lat > 0);
});
test('PP-Verlauf endet beim Score-PP und steigt mit der Genauigkeit', () => {
  const ev = [{ t: 1, a: 1 }, { t: 2, a: .9 }, { t: 3, a: .95 }, { t: 4, a: .98 }];
  const pts = A.livePP(ev, 200); assert.equal(pts.length, 4); assert.ok(Math.abs(pts.at(-1).v - 200) < 1e-6);
  assert.deepEqual(A.livePP([], 5), []);
});
test('osr-Kopf: Spieler, Zähler, Genauigkeit', () => {
  const s = n => Buffer.concat([Buffer.from([11, n.length]), Buffer.from(n)]);
  const i32 = v => { const b = Buffer.alloc(4); b.writeInt32LE(v); return b; }, u16 = v => { const b = Buffer.alloc(2); b.writeUInt16LE(v); return b; };
  const buf = Buffer.concat([Buffer.from([0]), i32(2024), s('abc'), s('Tester'), s('h'), u16(90), u16(8), u16(1), u16(0), u16(0), u16(1), i32(123456), u16(250), Buffer.from([0]), i32(64)]);
  const h = A.osrHead(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length));
  assert.equal(h.player, 'Tester'); assert.equal(h.n300, 90); assert.equal(h.miss, 1); assert.equal(h.combo, 250); assert.equal(h.mods, 64);
  assert.ok(Math.abs(h.acc - (300 * 90 + 800 + 50) / (300 * 100)) < 1e-9);
});
test('Einstellungs-Code: nur bekannte Schlüssel mit gleichem Typ, kein liveSkin', () => {
  const S = { dim: 50, bg: true, liveSkin: 'a' }, code = A.settingsCode({ dim: 70, bg: 'x', liveSkin: 'b', fremd: 1 });
  assert.equal(A.applySettings(code, S), 1); assert.equal(S.dim, 70); assert.equal(S.bg, true); assert.equal(S.liveSkin, 'a');
  assert.throws(() => A.applySettings('%%%', S));
});
test('Einbindung: Skripte, Skin-Liste, Embed-Header, Screenshot-Fix', () => {
  assert.match(rd('../public/index.html'), /<script src="\/analysis\.js\?v=\d+"><\/script>/);
  const sk = JSON.parse(rd('../public/skins/skins.json')); assert.ok(sk.length >= 1 && sk.every(x => x.file.endsWith('.osk')));
  const t = rd('../netlify.toml'); assert.match(t, /for = "\/embed"[\s\S]*frame-ancestors \*/); assert.match(t, /from = "\/embed"/);
  assert.match(rd('../public/extras.js'), /S\.bg = false; try \{ draw\(t\)/);
  assert.ok(rd('../public/sw.js').includes('/analysis.js'));
});
test('A/B: Abstandsverlauf und größte Abweichungen', () => {
  const Fa = [{ t: 0, x: 0, y: 0 }, { t: 10000, x: 0, y: 0 }], Fb = [{ t: 0, x: 0, y: 0 }, { t: 3000, x: 0, y: 0 }, { t: 4000, x: 100, y: 0 }, { t: 5000, x: 0, y: 0 }, { t: 10000, x: 0, y: 0 }];
  const s = A.distSeries(Fa, Fb, 0, 10000, 500); assert.equal(s.length, 20);
  const top = A.topDev(s, 3, 3000); assert.equal(top[0].t, 4000); assert.ok(top[0].d > 90); assert.ok(top.length >= 1);
});
test('Neue Funktionen sind eingebunden (Loop, Wake Lock, Doppeltipp, A/B zuerst)', () => {
  const j = rd('../public/analysis.js'); for (const k of ['loopStep', 'navigator.wakeLock', 'xseek', 'bar.prepend', 'data-seek']) assert.ok(j.includes(k), k);
});
