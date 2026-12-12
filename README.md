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
- **Münzen:** Von besiegten Gegnern einsammeln; je fünf Münzen lösen eine Superfrage aus.
- **Einstellungen ⚙:** Fragensatz wechseln, eigenes JSON laden oder das Mathe-Labor öffnen.

Bei einem Treffer oder Sturz erscheint **keine Quizfrage**. Stürze setzen Mario zum letzten sicheren Punkt zurück.

## Eigene Fragensätze

Lege eine JSON-Datei im Ordner `fragen/` ab. Als Vorlage dienen:
- `fragen/nt7-dichte-magnetismus.json`
- `fragen/mathe-funktionen-graphen.json`

Die Datei `fragen/index.json` wird beim Build automatisch erzeugt. Details zum Format und ein KI-Prompt stehen in `docs/JSON-ERSTELLUNG-MIT-KI.md`.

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
