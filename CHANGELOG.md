## v0.77
- Profil „Signatur / Über mich“: `[imagemap]` wird jetzt wie auf osu! dargestellt (Bild mit anklickbaren Bereichen) statt als Code. Neu unterstützt: `[c]`, `[spoiler]`, `[email]`, `[youtube]`, `[audio]` (als Link).
- Liefert osu! nur das fertige HTML der me!-Seite, wird es gesäubert angezeigt (nur erlaubte Tags, Links/Bilder nur https).
- Leere me!-Seite: freundlicher Hinweis mit Link zum Bearbeiten auf osu!.

## v0.76
- Profil: Signatur/me!-Seite (BBCode) wird sicher dargestellt (public/bbcode.js); Zusatzinfos zu Ort, Beruf, Interessen.

## v0.75
- A/B-Vergleich ausgebaut (Name am B-Cursor, Abstandsgraph, Top-Abweichungen mit Sprung, B tauschen/ausblenden, Warnung bei DT/HT-Unterschied).
- Loop-Abschnitt, Wake Lock, Auto-Pause im Hintergrund, Doppeltipp-Spulen (Touch), responsive Leiste für Tablet/PC.

## v0.74
- .avi-Support: Map-Videos in .avi/.flv/.wmv/.mpg/.mkv werden in einem Web Worker mit ffmpeg.wasm zu H.264/MP4 umgewandelt (480p, ohne Ton, max. 7 min), im Cache gespeichert und beim nächsten Mal sofort genutzt.
- Neue Dateien: public/vendor/ffmpeg/ (Kern 32 MB, nur bei Bedarf geladen), Test tests/video-transcode.test.mjs.

## v0.73
- Toasts: Container war durch `left:50%` auf halbe Breite geschrumpft und lag über der Steuerung; jetzt oben, volle Breite, kleinere Schrift.
- „Video nicht unterstützt“ (.avi/.flv/.wmv) nur einmal pro Map.

## v0.72
- Bug: `header { z-index: 30 }` galt für alle Seiten und lag über Einstellungen (z 9) und Player (z 5). Regel jetzt nur für `#app > header`; `#app/#guest/#login` bilden einen eigenen Stapel (z-index 1).

## v0.71
- Video: Replay startet sofort; Map-Video lädt im Hintergrund (nicht mehr blockierend), mit Cache, weiterem Mirror, Dateityp-Fix, 120-s-Limit; Abbruch beim Schließen.
- Layout: Stage ist Bezugsrahmen für Video/Overlays; Canvas hat eigenen Hintergrund; Startseite wird im Player ausgeblendet.

# Changelog

## v0.70
- Map-Video: Die `Video`-Zeile der .osu wurde bisher gar nicht gelesen, deshalb lief nie ein Video. Jetzt wird Datei und Start-Offset erkannt.
- Die Einstellung „Beatmap-Hintergrundvideo abspielen“ ist wirklich standardmäßig an (fehlte in den Standardwerten).
- Video läuft im Tempo des Replays (DT/HT), startet erst am Video-Offset und endet am Videoende; davor/danach kommt das Standbild. Bei Zeitsprüngen springt das Video sofort mit.
- Neue Einstellung „Video komplett zeigen (nicht zuschneiden)“ für 16:9-Videos im 4:3-Spielfeld.
- Nicht abspielbare Formate (.avi, .flv, .wmv) werden gar nicht erst geladen; Hinweis statt Datenverbrauch.

## v0.69
- Beatmap-Hintergrundvideo hat Vorrang: Läuft das Video (Einstellung „Beatmap-Hintergrundvideo abspielen“ an), wird das Standbild nicht mehr darüber gezeichnet; „Hintergrund abdunkeln“ wirkt auch auf das Video; bei einem defekten Video kommt das Standbild zurück. Gilt auch für taiko/catch/mania.
- nicominecith osu!: die Video-Einstellung der App wird beim Start des Spiels übernommen (Spiel-Einstellung „Background video“).
- Neues Maskottchen-Design: 30 freigestellte Ausdrücke (public/mascot/), Stimmung in Statusmeldungen (Laden, Erfolg, Fehler), Maskottchen im Tutorial, Fertig-Bubble am Replay-Ende, Splash beim ersten Start, leere Zustände, Offline-Hinweis.
- UI-Politur: weicher Pastell-Verlauf, Glas-Kopfzeile, Verlaufs-Buttons, Fokus-Ringe, sanfte Animationen (respektiert „Bewegung reduzieren“).

## v0.68
- Maskottchen wird auch bei Replay-Ladezuständen und Statusmeldungen angezeigt.
- Optionale Beatmap-Hintergrundvideos: Video-Datei aus dem Beatmap-Archiv wird bei aktivierter Einstellung geladen, stumm und synchron zum Replay abgespielt.
- Neue Einstellung „Beatmap-Hintergrundvideo abspielen“ (standardmäßig aktiviert).
- Replay-Play-Steuerung ist während des Ladens gesperrt und wird erst nach erfolgreichem Aufbau der Replay-Objekte freigegeben.
- Service-Worker-Cache auf v68 aktualisiert.

## v0.66
- A/B-Replay-Vergleich (zweites .osr, Geister-Cursor, Vergleichstabelle), PP-Verlauf (geschätzt), Over-/Underaim.
- Embed-Code und /embed-Seite (nur dort Einbettung erlaubt), Community-Skins mit einem Tipp, Einstellungs-Code.
- Screenshot-Fix (Hintergrundbild blockierte das Speichern; Teilen-Dialog am Handy).
- Roadmap-Status korrigiert (Spiel enthält Keybinds, Offset, HUD-Editor, .osr-Export schon).

## v0.60
- Skin-Unterstützung in taiko, catch und mania (Noten, Hold-Körper, Tasten, Früchte, Catcher, Trommel, Roll-Bahnen, skin.ini [Mania]).
- Knopf „Letztes Replay“ im Startmenü entfernt.

## v0.59
- osu!taiko, osu!catch und osu!mania: Replays ansehen (Auto-Erkennung aus der .osr), eigene Darstellung je Modus, Statistik/Graph/Marker aus den Eingaben geschätzt.
- Modus-Umschalter (osu! / taiko / catch / mania) für die Score-Listen; Scroll-Geschwindigkeit für taiko/mania.
- Neue Datei public/modes.js, Tests in tests/modes.test.mjs.

## v0.58
- Versionen (App, Service-Worker-Cache, package.json) vereinheitlicht; Manifest: id, Sprache, Kategorien.
- docs/ROADMAP.md: Status der 100-Punkte-Liste.

## v0.57
- Fixed profile team/group display: reads the osu! `team` object separately from `groups`.
- Supports group entries returned as either strings or objects, and links teams/groups when a URL or team ID is available.
- Shows an explicit API-data message only when neither team nor group membership is present in the returned profile.

## v0.56
- Fixed replay opening: removed calls to an undefined `el()` helper that stopped map details and replay loading.
- Fixed profile panel creation using native DOM APIs; own profile and replay-owner profile buttons now open the profile view.
- Improved mobile profile overlay stacking and touch interaction.

## v0.55
- Fixed replay-owner display: replaces the broken emoji placeholder with a styled player/avatar control.
- Made own-profile opening work by tap and keyboard, with a mobile full-screen profile panel.
- Profile data now falls back to already-loaded player information if the profile API request fails.
- Added avatar fallbacks when osu! avatar images are unavailable.

# Changelog

## 0.54 (v54)
- Spielerprofile im osu!-Stil: Avatar, Land, Spielmodus, globale/Landes-Rangliste, PP, Accuracy, Level, Spielzeit, Team-/Gruppenzugehörigkeit, Badges und Mitgliedschaft.
- Eigenes Profil über den Account-Button; Profile anderer Spieler aus Suche, Scoreliste, Map-/Replay-Ansicht öffnen.
- Replay-Ansicht und Scorekarten zeigen den zugehörigen Spieler mit direktem Profil-Link.
- Öffentliches osu!-Profil-Endpunkt im API-Gateway für Gast- und eingeloggte Nutzer ergänzt.


## 0.46 (v46)
- Neues Modul `public/extras.js` + `extras.css` (siehe docs/ARCHITECTURE.md).
- Player: Frame-für-Frame (, .), Timeline mit Miss/50/100-Markern, Breaks und Notizen, Sprung zu Misses (auch 10 s davor), Neustart, Hit-Error-Bar mit UR, Input-Overlay (K1/K2/M1/M2, KPS), Statistik-Panel (300/100/50/Miss, Combo, Acc, UR, Ø-Fehler, Accuracy-/HP-Verlauf, Klick-Heatmap, Cursor-Tempo), Zoom auf den Cursor, Ton-Modi (alles/Musik/Hitsounds/stumm), Screenshot, 10-s-Clip (.webm), .osr speichern, teilbarer Link mit Zeitmarke, Notizen, Kino-Modus, FPS-Anzeige.
- Gespeicherte Replays (IndexedDB, max. 12 + Favoriten), „Zurück zum letzten Replay“, Wechsel zum vorigen Replay, Zufalls-Replay, Demo-Modus.
- Schnell-Import per Link/ID (osu!-Score, .osr-Link, Beatmap-Set), Drag & Drop auf der ganzen Seite (.osr, .osz, .osk), Beispiel-Map beim ersten Start von nicominecith osu!.
- Menü (☰): Hilfe mit Tastenkürzeln, Dateiformaten und Modus-Status, Neu/Roadmap, Über, Diagnose + Feedback, Speicherverwaltung, Einstellungen-Code (Export/Import/Reset), Energiesparmodus, Deutsch/Englisch.
- Fehlerhilfe mit Wiederholen-Knopf, Lade-Fortschritt, Modus-Erkennung (taiko/catch/mania erkannt, noch nicht abspielbar), sauberere Offline-Erkennung, Browser-Zurück schließt den Player.

## 0.45 (v45)
- Zusammengeführt: Spiel-Menüeinträge (Account-Import, Spiel schließen), Datei-Dialog-Fix, Exit und Zurück-Taste aus v44, plus WebGL-Umstellung gegen den schwarzen Bildschirm auf Handys.
- Skin-Download repariert: Große Skins (bis 25 MB) kommen jetzt als Stream über den Proxy (vorher Abbruch bei über 4,5 MB). Vorab-Laden beim Antippen am Handy entfernt, das hat das Anfragelimit aufgebraucht. Bei "zu viele Anfragen" und Verbindungsfehlern wird bis zu 3x neu versucht, Fehlermeldungen sind lesbar.

## 0.44 (v44)
- Spiel: Schwebendes Bedienfeld (✕/⬇) und Leiste sind weg. Stattdessen zwei neue Einträge im Spiel-Menü (Einstellungen → Maintenance → „Osu Replay"): „Maps aus deinem osu!-Konto importieren" und „Spiel schließen".
- Import auf dem Handy repariert: Der Datei-Dialog des Spiels (Hauptmenü „Import" und „Import beatmaps (.osz)") hing an einem nicht eingebundenen Eingabefeld mit `.osz`-Filter, den Android nicht kennt. Jetzt ist das Feld eingebunden, der Filter entfällt auf Handys und die Auswahl wird nach Endung geprüft.
- Hauptmenü-Knopf „Exit" schließt das eingebettete Spiel und bringt zur App zurück.
- Handy: Die Zurück-Taste schließt das Spiel, statt die Seite zu verlassen.

## 0.43 (v43)
- Spiel-Ansicht ohne obere Leiste, bildschirmfüllend. ✕-Schließen-Knopf und Map-Import sitzen jetzt im Spiel (schwebendes, verschiebbares Bedienfeld, mobiloptimiert mit großen Touch-Flächen und Safe-Area).
- Map-Import robuster: 4 Mirrors mit Timeout, ZIP-Prüfung, echte Fehlermeldungen statt falschem "✓", Warten bis das Spiel bereit ist, Option "bereits importierte erneut laden", zusätzlich Dateiwahl für .osz.

## 0.42 (v42)
- UI-Feinschliff nach Uiverse-Elementen: Button-Glanz, federnde Schalter (auch "nur mit Replay"), Lade-Punkte statt Text, Karten-Hover, Suchfeld mit Glow. Reduzierte Bewegung wird respektiert.

## 0.41 (v41)
- Gastmodus: Spieler suchen und Scores ansehen ohne Login (App-Token, nur öffentliche Routen). Replays von osu!-Servern bleiben dem Login vorbehalten; klarer Hinweis im UI.
- Projektstruktur für Teams: Tests (`node:test`), CI, Syntax-Check, Doku, `.env.example`.

## v40
- CSP für das Spiel erlaubt `'unsafe-eval'` (PixiJS braucht es).

## v39
- Traceable (TC): Slider-Umriss und dezenter Kreis-Ring sichtbar.

## v38
- Sicherheits-Härtung: API unter `/api/*`, echte Login-Prüfung, Whitelist für osu!-Pfade, SSRF-Schutz im Skin-Proxy, OAuth-`state`, Rate-Limits, Security-Header, lokales LZMA statt CDN, Upload-/ZIP-Limits.
