# Drittanbieter-Komponenten

| Komponente | Ort | Lizenz | Hinweis |
|---|---|---|---|
| JSZip 3.10.1 | `public/vendor/jszip.min.js` | MIT oder GPLv3 (Wahl) | Lizenztext: `public/vendor/JSZip.LICENSE.md` |
| lzma-js 2.3.2 (Decoder) | `public/vendor/lzma-d-min.js` | MIT | `public/vendor/lzma.LICENSE.txt` |
| Signalsmith Stretch | `public/nicominecith/vendor/` | MIT | `SignalsmithStretch.LICENSE.txt` |
| PixiJS | gebündelt in `public/nicominecith/assets/pixi-*.js` | MIT (laut Upstream) | Lizenztext nicht im Repo, bei Bedarf ergänzen |
| **nicominecith osu!** (Spiel) | `public/nicominecith/` | **unbekannt** | Nur als fertiger Build ohne Quellcode/Lizenz im Repo. Vor einem Verkauf Herkunft und Nutzungsrechte klären (siehe `docs/HANDOVER.md`). |
| Spiel-Assets (Skins, Samples, Fonts) | `public/nicominecith/assets/` | **unbekannt** | Wie oben. |
| Sora (Schrift) | Google Fonts (extern) | OFL | Siehe Datenschutz-Hinweis in `docs/HANDOVER.md` |

osu! ist eine Marke bzw. ein Dienst von ppy Pty Ltd. Dieses Projekt ist nicht von osu! offiziell unterstützt.

## UI-Elemente von Uiverse.io (MIT)

Einzelne Gestaltungsideen stammen aus der Sammlung <https://github.com/uiverse-io/galaxy> (Uiverse.io) und wurden als CSS an das Design der App angepasst (`public/index.html`, Abschnitt "UI-Feinschliff"):

| Element | Autor / Datei |
|---|---|
| Button mit Glanz-Effekt | elijahwgummer-poc / honest-falcon-100 |
| Schalter mit federndem Knopf | AbanoubMagdy1 / pink-panda-32 |
| Lade-Punkte | Praashoo7 / green-goat-59 |
| Karten-Hover | Brola2008 / calm-octopus-51 |
| Suchfeld | Bodyhc / afraid-eel-42 |

```
MIT License

Copyright (c) 2023 Uiverse.io

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```


## FFmpeg / ffmpeg.wasm (public/vendor/ffmpeg)
- `@ffmpeg/core` 0.12.10 (ffmpeg.wasm, MIT-Wrapper) enthält FFmpeg (LGPL/GPL) und x264 (GPL v2). Quellcode: https://github.com/ffmpegwasm/ffmpeg.wasm und https://ffmpeg.org/ · https://www.videolan.org/developers/x264.html
- Verwendung: nur im Browser (Web Worker), um Map-Videos (.avi, .flv, .wmv …) in MP4 umzuwandeln. Die Dateien sind unverändert aus dem npm-Paket übernommen.
