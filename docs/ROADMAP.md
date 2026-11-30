# Status der Update-Liste (Stand v0.77)

## Neu in v0.77
- osu!-`[imagemap]` in Profil-Signaturen wird als responsives Bild mit anklickbaren Hotspots dargestellt, statt den BBCode-Quelltext anzuzeigen.
- Bild- und Ziel-URLs sowie Hotspot-Koordinaten werden vor dem Rendern geprüft.
- Renderer-/CSS-Cache-Busting und Service-Worker-Cache für das Update aktualisiert.
- Hinweis: Die eigene Signatur wird aus `page.raw` der osu!-API gelesen. Wenn dort kein Inhalt vorhanden ist, muss zuerst eine me!-Seite/Signatur im osu!-Profil hinterlegt werden.

## Neu in v0.76
- Profil-Signatur/me!-Seite wird über einen sicheren BBCode-Renderer dargestellt.
- Profil zeigt zusätzliche Angaben wie Ort, Beruf und Interessen.


## Neu in v0.68
- Maskottchen in Replay-Statusmeldungen und Lade-/Fehlerzuständen.
- Optionale Beatmap-Hintergrundvideos mit Einstellung zum Ein-/Ausschalten; Video wird stumm und zeitlich am Replay ausgerichtet.
- Play-Steuerung bleibt während des Replay-Aufbaus deaktiviert und wird erst nach erfolgreicher Initialisierung freigegeben.
- PWA-Service-Worker-Cache auf v68 aktualisiert.

## Älterer Status (v0.58)

**Im Code vorhanden (geprüft):** 26–30 taiko/mania/catch (Replay-Ansicht, geschätzte Wertung) · 4 Schnell-Import · 8 Sprache DE/EN · 10 Drag & Drop · 11/89 letztes Replay · 13 Frame-Schritte · 14/24 Timeline-Marker · 16 UR-Balken · 17 Input-Overlay/KPS · 18 Zoom · 21 Heatmap · 23 Statistik · 50 Clip · 55 .osr speichern/Link teilen · 58 Energiesparmodus · 62 Speicherverwaltung · 72 Zufall · 75 Favoriten · 80 Neustart/10 s vor Miss · 82 Demo · 85 Screenshot · 86 Diagnose · 87 Browser-Zurück · 92 Toasts · 96 Kino-Modus · Profile (Team, Badges).

**Offen (nächste Runde, je ein eigener Schritt):** 19/95 A/B-Replay-Vergleich · 22 Live-PP-Graph · 15 Over-/Underaim · 54 Embed-Widget · 49 Zeit-Links .

**Spiel (nicominecith osu!, fertiges Paket, eigene Arbeit):** 31–33, 35–39, 43, 45–48.

Alle übrigen Punkte sind nicht einzeln geprüft.
