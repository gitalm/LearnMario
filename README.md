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


## Drei Level

- **Level 1:** ursprüngliche Wiesenwelt mit dem ursprünglichen Hintergrund und dem bewährten Laufweg; Ziel: 500 Punkte.
- **Level 2:** Burgruinen-Hintergrund bei Abendrot und derselbe durchgängige Laufweg; es werden 800 weitere Punkte ab dem Startstand von Level 2 benötigt.
- **Level 3:** Naturwelt im Mario-Stil, gleiche gut spielbare Streckenführung, zwei zusätzliche Gegner und anspruchsvollere Aufgaben; es werden 1100 weitere Punkte ab dem Startstand von Level 3 benötigt.
- Die Punktzahl einschließlich der 1000-Punkte-Abschlussprämie wird zwischen den Leveln übernommen.
- Jedes Level endet mit einem eigenen Abschlusstest aus fünf Fragen. Mindestens vier Antworten müssen richtig sein.
- Nach dem bestandenen Test führt die Abschlusskarte zum nächsten Level. Nach Level 3 ist das Lernabenteuer vollständig abgeschlossen.
- Der ausgewählte Fragensatz bleibt erhalten. Für Level 2 werden bevorzugt Aufgaben mit `"level2": true`, für Level 3 Aufgaben mit `"level3": true` verwendet. Fehlt ein eigener Aufgabenpool, wird auf alle Aufgaben zurückgegriffen.
- Level 2 und 3 können zum Testen mit `?level=2` bzw. `?level=3` direkt geöffnet werden.


## SCORM-Pakete für Moodle

Der GitHub-Pages-Workflow wird auch durch Änderungen im Ordner `fragen/` ausgelöst. Nach jedem erfolgreichen Build erstellt er für **jede Datei in `fragen/*.json` ein eigenes SCORM-1.2-Paket**. Eine neu hochgeladene JSON-Datei erhält dadurch automatisch ihr eigenes Moodle-Paket; die Pakete werden als Workflow-Artefakt und über GitHub Pages bereitgestellt. Die Pakete werden zusammen mit der Website veröffentlicht und liegen unter:

- `https://gitalm.github.io/LearnMario/scorm-packages/`

Dort gibt es eine Downloadübersicht. Alternativ sind die ZIP-Dateien direkt unter `scorm-packages/<dateiname>.zip` erreichbar. Die ZIP-Datei unverändert in Moodle als Aktivität **SCORM-Paket** hochladen.

### Abschluss und Bewertung

- Level 1 und Level 2 melden den SCORM-Kurs noch nicht als bestanden.
- Für die Level gelten Punktziele von **500** Punkten in Level 1 sowie jeweils **800** und **1100** zusätzlichen Punkten in Level 2 und 3. Die Türschwelle jedes Levels wird dynamisch aus dem übernommenen Punktestand plus dem jeweiligen Zusatz-Ziel berechnet.
- In jedem Level müssen mindestens **4 von 5 Fragen** des Abschlusstests richtig sein.
- Erst nach erfolgreichem Abschluss von Level 3 meldet LearnMario an Moodle den SCORM-Status `passed` und überträgt die erreichte Spielpunktzahl als `cmi.core.score.raw`.
- Nach Level 1 und Level 2 wird der Zwischenstand als `incomplete` gespeichert. Der Übergang zum nächsten Level behält die SCORM-Sitzung bei.

In Moodle bei Bedarf die Aktivitätsabschlussbedingung auf den SCORM-Status **Bestanden** setzen. Die Punkte werden als Rohpunktzahl übertragen; die Darstellung als Moodle-Note hängt von der Bewertungsmethode der SCORM-Aktivität ab.
