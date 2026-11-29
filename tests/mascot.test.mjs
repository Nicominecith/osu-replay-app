import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';

const rd = p => readFileSync(new URL('../public/' + p, import.meta.url), 'utf8');
const css = rd('extras.css'), idx = rd('index.html'), modes = rd('modes.js');

test('alle im CSS/JS genutzten Maskottchen-Bilder existieren', () => {
  const used = new Set([...(css + rd('mascot.js') + idx + rd('extras.js')).matchAll(/\/mascot\/([a-z]+)\.webp/g)].map(m => m[1]));
  for (const n of ['cheer', 'proud', 'thumbs', 'point', 'peace', 'open']) used.add(n); // per Code gebaute Namen (Bubble, Tutorial)
  assert.ok(used.size >= 8);
  for (const n of used) assert.ok(existsSync(new URL('../public/mascot/' + n + '.webp', import.meta.url)), n);
  assert.equal(readdirSync(new URL('../public/mascot/', import.meta.url)).length, 30);
});
test('Hintergrundvideo hat Vorrang vor dem Standbild (Standard und Sondermodi)', () => {
  assert.match(idx, /function vidOn\(\)/);
  assert.match(idx, /bgImg\.naturalWidth && !vidOn\(\)/);
  assert.match(modes, /bgImg\.naturalWidth && !vidOn\(\)/);
  assert.match(idx, /c\.backgroundVideo = !!S\.mapVideo/);
});
test('mascot.js ist eingebunden und im Offline-Cache', () => {
  assert.match(idx, /<script src="\/mascot\.js\?v=\d+"><\/script>/);
  assert.ok(rd('sw.js').includes("'/mascot.js'"));
});

test('Map-Video: Parser, Standardwert und Wiedergabe-Anpassung', () => {
  assert.match(idx, /vm = \/\^\(\?:Video\|1\)/);
  assert.match(idx, /m\.video = vm\[2\]\.trim\(\)/);
  assert.match(idx, /bg: true, mapVideo: true/);
  assert.match(idx, /el\.playbackRate = r/);
  assert.match(idx, /dataset\.show === '1'/);
  assert.match(idx, /mapVideoContain/);
});
