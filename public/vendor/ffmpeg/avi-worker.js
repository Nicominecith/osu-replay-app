/* Wandelt Map-Videos (.avi, .flv, .wmv, .mpg, .mkv …), die Browser nicht abspielen, in H.264/MP4 um.
   Läuft in einem Web Worker mit ffmpeg.wasm (@ffmpeg/core 0.12.10, siehe THIRD_PARTY_NOTICES.md). Ton wird weggelassen (Hintergrundvideo). */
const BASE = '/vendor/ffmpeg/';
function convert(core, ext, bytes, onP) {
  const inn = 'in.' + (String(ext).replace(/[^a-z0-9]/gi, '') || 'bin');
  core.FS.writeFile(inn, bytes);
  if (core.setProgress) core.setProgress(({ progress }) => { if (onP && isFinite(progress)) onP(Math.max(0, Math.min(1, progress))); });
  core.setTimeout(-1);
  core.exec('-i', inn, '-t', '420', '-an', '-sn', '-dn', '-vf', 'scale=w=min(480\\,iw):h=-2,setsar=1,fps=24', '-c:v', 'libx264', '-preset', 'ultrafast', '-tune', 'fastdecode', '-crf', '32', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-y', 'out.mp4');
  const ret = core.ret; core.reset();
  if (ret !== 0) throw new Error('ffmpeg ' + ret);
  const out = core.FS.readFile('out.mp4');
  try { core.FS.unlink(inn); core.FS.unlink('out.mp4'); } catch {}
  return out;
}
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) {
  importScripts(BASE + 'ffmpeg-core.js');
  let core = null;
  self.onmessage = async e => {
    try {
      if (!core) core = await createFFmpegCore({ locateFile: f => BASE + f });
      const out = convert(core, e.data.ext, new Uint8Array(e.data.buf), p => self.postMessage({ type: 'p', p }));
      const buf = out.buffer.slice(out.byteOffset, out.byteOffset + out.byteLength);
      self.postMessage({ type: 'done', buf }, [buf]);
    } catch (err) { self.postMessage({ type: 'err', msg: String(err && err.message || err) }); }
  };
} else if (typeof module !== 'undefined') module.exports = { convert };
