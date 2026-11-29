import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const V = new URL('../public/vendor/ffmpeg/', import.meta.url);
const p = f => new URL(f, V).pathname;

test('Videoumwandlung: avi/flv/wmv → mp4 (H.264) mit dem mitgelieferten ffmpeg-Kern', { timeout: 120000 }, async () => {
  assert.ok(existsSync(p('ffmpeg-core.wasm')) && existsSync(p('ffmpeg-core.js')));
  const { convert } = require(p('avi-worker.js'));
  globalThis.WorkerGlobalScope = class {}; globalThis.self = globalThis; Object.setPrototypeOf(globalThis, globalThis.WorkerGlobalScope.prototype); globalThis.importScripts = () => {}; globalThis.location = { href: 'file:///x/' };
  const create = require(p('ffmpeg-core.js'));
  const core = await create({ wasmBinary: readFileSync(p('ffmpeg-core.wasm')), locateFile: f => p(f) });
  const run = (...a) => { core.setTimeout(-1); core.exec(...a); const r = core.ret; core.reset(); return r; };
  for (const [ext, codec] of [['avi', 'mpeg4'], ['flv', 'flv'], ['wmv', 'wmv2']]) {
    assert.equal(run('-f', 'lavfi', '-i', 'testsrc=size=640x480:rate=30', '-t', '3', '-c:v', codec, '-y', 'src.' + ext), 0, 'Testvideo ' + ext);
    const prog = []; const out = convert(core, ext, core.FS.readFile('src.' + ext), p2 => prog.push(p2));
    assert.ok(out.length > 1000, ext + ' Größe'); assert.equal(String.fromCharCode(...out.slice(4, 8)), 'ftyp', ext + ' ist MP4');
    core.FS.writeFile('chk.mp4', out); assert.equal(run('-v', 'error', '-i', 'chk.mp4', '-f', 'null', '-'), 0, ext + ' lässt sich dekodieren');
  }
});
test('Einbindung: Worker, Header und Hinweise', () => {
  const idx = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
  assert.ok(idx.includes('/vendor/ffmpeg/avi-worker.js') && idx.includes('transcodeVideo'));
  assert.match(readFileSync(new URL('../netlify.toml', import.meta.url), 'utf8'), /for = "\/vendor\/ffmpeg\/\*"/);
  assert.match(readFileSync(new URL('../THIRD_PARTY_NOTICES.md', import.meta.url), 'utf8'), /ffmpeg/i);
});
