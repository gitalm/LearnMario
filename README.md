# LearnMario 🍄

Ein Jump'n'Run mit eingebauten Lernfragen. **Frage- und Herzboxen werden durch Anspringen von unten aktiviert** – keine automatischen Lebensfragen oder Lernunterbrechungen.

▶ **Spielen:** https://gitalm.github.io/LearnMario/

## Steuerung

- **Touch:** ◀ / ▶ bewegen, **JUMP** springen, **DUCK** ducken
- **Tastatur:** ← / → oder A / D bewegen, Leertaste springen, ↓ / S ducken
- Am Tablet und Smartphone möglichst im Querformat spielen.

## Im Spiel

- **?‑Box:** Frage beantworten und Punkte sammeln.
- **♥‑Box:** Frage richtig beantworten und ein Herz erhalten.
- **Münzen:** Von besiegten Gegnern einsammeln.
- **Herzen:** Bei null Herzen ist das Spiel vorbei; Herzboxen können Herzen auffüllen.
- **Zieltür:** Am Levelende werden 500 Punkte benötigt. Danach folgt ein Abschlusstest mit fünf Fragen; mindestens vier müssen richtig sein. Für den Levelabschluss gibt es 1000 Bonuspunkte.
- **Einstellungen ⚙:** Fragensatz wechseln, eigenes JSON laden oder das Mathe-Labor öffnen.

Bei einem Treffer oder Sturz erscheint **keine Quizfrage**. Stürze setzen Mario zum letzten sicheren Punkt zurück.

## Eigene Fragensätze

Lege eine JSON-Datei im Ordner `fragen/` ab. Als Vorlage dienen:
- `fragen/nt7-dichte-magnetismus.json`
- `fragen/mathe-funktionen-graphen.json`
- `fragen/mathe-lineare-funktionen.json` (Graphauswahl, Steigung, Nullstellen und vollständige Funktionseinstellung über m und t; 11 anspruchsvollere Aufgaben sind für Level 2 markiert)
- `fragen/mathe-ableitungen-lineare-funktionen.json` (f- und f'-Graphen zuordnen, einfache Ableitungen)

Die Datei `fragen/index.json` wird beim Build automatisch erzeugt. Der Aufgabentyp `function` bietet zwei Schieberegler für Steigung m und y-Achsenabschnitt t (Funktionsform y = mx + t) sowie einen Live-Graphen. Details zum Format und ein KI-Prompt stehen in `docs/JSON-ERSTELLUNG-MIT-KI.md`.

## Lokal entwickeln

Voraussetzung: Node.js 18 und Python 3.

```bash
npm install
python scripts/build_question_index.py
npm run build
```

GitHub Actions prüft die Fragen, baut das Spiel und veröffentlicht den Inhalt von `dist/` über GitHub Pages. In **Settings → Pages → Build and deployment** muss **GitHub Actions** als Quelle ausgewählt sein.

## Credits

Basierend auf [Super-Mario-World von jipham510](https://github.com/jipham510/Super-Mario-World).


## Zwei Level

- **Level 1:** ursprüngliche Wiesenwelt und ursprünglicher Levelaufbau mit 500-Punkte-Ziel.
- **Level 2:** Burgruinen-Hintergrund bei Abendrot mit demselben bewährten, durchgängigen Laufweg und den bekannten Plattformen. Keine zusätzlichen Abgründe oder übereinander gestapelten Balken; das Ziel liegt bei 800 Punkten.
- Sobald der Abschlusstest bestanden ist, endet das Level automatisch mit einer Sternen- und Konfetti-Animation. Nach Level 1 führt die Abschlusskarte direkt zu Level 2. Der ausgewählte Fragensatz bleibt erhalten; Level 2 verwendet daraus bevorzugt Aufgaben mit `"level2": true` (anspruchsvollere Varianten).
- Level 2 kann zum Testen auch direkt mit `?level=2` aufgerufen werden.


## SCORM-Pakete für Moodle

Der GitHub-Pages-Workflow erstellt nach jedem erfolgreichen Build für **jede Datei in `fragen/*.json` ein eigenes SCORM-1.2-Paket**. Die Pakete werden zusammen mit der Website veröffentlicht und liegen unter:

- `https://gitalm.github.io/LearnMario/scorm-packages/`

Dort gibt es eine Downloadübersicht. Alternativ sind die ZIP-Dateien direkt unter `scorm-packages/<dateiname>.zip` erreichbar. Die ZIP-Datei unverändert in Moodle als Aktivität **SCORM-Paket** hochladen.

### Abschluss und Bewertung

- Level 1 allein meldet den SCORM-Kurs noch nicht als bestanden.
- Für Level 2 müssen mindestens **800 Spielpunkte** erreicht werden.
- Am Ende müssen mindestens **4 von 5 Fragen** des Abschlusstests richtig sein.
- Erst nach erfolgreichem Abschluss von Level 2 meldet LearnMario an Moodle den SCORM-Status `passed` und überträgt die erreichte Spielpunktzahl als `cmi.core.score.raw`.
- Nach Level 1 wird der Zwischenstand als `incomplete` gespeichert. Der Übergang zu Level 2 behält die SCORM-Sitzung bei.

In Moodle bei Bedarf die Aktivitätsabschlussbedingung auf den SCORM-Status **Bestanden** setzen. Die Punkte werden als Rohpunktzahl übertragen; die Darstellung als Moodle-Note hängt von der Bewertungsmethode der SCORM-Aktivität ab.
