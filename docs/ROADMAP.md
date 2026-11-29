# Roadmap – Stand v0.68.2

## Fertig
- Video-Event-Parser toleriert Leerzeichen und normalisiert Dateipfade.
- Zusätzlicher Download-Mirror und Fehlerstatus für Map-Videos.
- Maskottchen in Replay-Statusmeldungen und Lade-/Fehlerzuständen.
- Optionale Beatmap-Hintergrundvideos im Replay, sofern Video-Datei im Beatmap-Archiv vorhanden und vom Browser dekodierbar.
- Video-Einstellung in „Einstellungen → Live-Ansicht“; Auswahl wird lokal gespeichert.
- Replay-Play bleibt bis zum Abschluss des Replay-Aufbaus gesperrt.
- „Neu & Roadmap“ zeigt Versionshinweise zu v0.68.

## Bekannte Einschränkungen
- Nicht jede Beatmap enthält ein Video.
- Manche Video-Codecs/Container werden auf einzelnen Mobilbrowsern nicht unterstützt.
- Große Beatmap-Archive können je nach Mirror, Verbindung und Speicherlimit nicht geladen werden.

## Weiter geplant
- Sichtbarer Ladefortschritt und konkretere Fehlermeldung, wenn ein Beatmap-Video nicht verfügbar oder nicht dekodierbar ist.
- Video-Download-Caching, damit dasselbe Beatmap-Video beim nächsten Replay nicht erneut geladen werden muss.

# Status der Update-Liste (Stand v0.68)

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
