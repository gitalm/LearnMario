# LearnMario – das Mario-Quiz-Lernspiel 🍄

LearnMario verbindet ein klassisches Jump'n'Run mit kurzen Multiple-Choice-Fragen:
Mario trifft einen Frageblock, eine Quizfrage erscheint und bei richtiger Antwort
wird Mario groß.

## ▶️ Spiel starten

**Aktuelle Spielversion:**  
https://gitalm.github.io/LearnMario/

Die Website wird automatisch aus dem Ordner `dist/` veröffentlicht. Nach einem
Commit auf dem Branch `main` baut GitHub Actions das Spiel und veröffentlicht
die neue Version.

## 🎮 Steuerung

### Touchscreen, Tablet und Smartphone
- **◀ / ▶**: Mario nach links und rechts bewegen – Taste gedrückt halten.
- **JUMP**: Springen.
- Die großen Bildschirmtasten erscheinen auf Geräten mit Touch-Eingabe.
- Das Spiel am besten im **Querformat** spielen.
- Quizantworten und „Weiter spielen“ lassen sich direkt antippen.

### Tastatur
- **← / →** oder **A / D**: bewegen
- **↑**, **W** oder **Leertaste**: springen
- **↓** oder **S**: ducken (falls im Level aktiviert)

## 📚 Eigene Fragen hinzufügen

Die Fragen liegen im Ordner `fragen/`. Jede Quizsammlung ist eine eigene
JSON-Datei, zum Beispiel:

`fragen/physik-klasse-8.json`

Beispiel:

```json
{
  "id": "physik-klasse-8",
  "title": "Physik – Klasse 8",
  "subject": "Physik",
  "grade": "8",
  "questions": [
    {
      "id": "kraft-01",
      "question": "Welche Einheit hat die Kraft?",
      "answers": ["Newton", "Joule", "Watt", "Pascal"],
      "correct": 0,
      "explanation": "Die Einheit der Kraft ist Newton (N)."
    }
  ]
}
```

Wichtig:
- `id` muss innerhalb der Quizsammlung eindeutig sein.
- `answers` enthält mindestens zwei Antwortmöglichkeiten.
- `correct` ist der **Index** der richtigen Antwort: `0` bedeutet die erste,
  `1` die zweite Antwort usw.
- `explanation` ist optional und wird nach einer falschen Antwort angezeigt.

### Neue Fragen hochladen

1. Im GitHub-Repository den Ordner `fragen/` öffnen.
2. **Add file → Upload files** auswählen.
3. Die neue JSON-Datei hochladen und committen.
4. GitHub Actions prüft die Datei, erzeugt den Fragenkatalog und veröffentlicht
   anschließend die Website.

Die Datei `fragen/index.json` wird automatisch erzeugt. Bitte nicht von Hand
bearbeiten.

Alternativ können Lernende oder Lehrkräfte im Spiel über **JSON lokal laden**
eine JSON-Datei vom eigenen Gerät auswählen. Diese lokale Auswahl verändert
nicht den veröffentlichten Fragenkatalog.


## 🧩 Unterschiedliche Lernmomente

Eine Lernsammlung kann neben Quizfragen auch weitere Bausteine enthalten:

- `question` / `quiz`: normale Quizfragen
- `challenge`: Denk- und Rechenaufgaben
- `fact`: kurze Merksätze und Erklärungen
- `hint`: Tipps und Lernhilfen

Die Oberfläche zeigt dafür unterschiedliche Kennzeichnungen. Formeln können mit KaTeX geschrieben werden, zum Beispiel `\\(\\rho=\\frac{m}{V}\\)`. Bei Rechenaufgaben sollte die Erklärung den vollständigen Rechenweg mit Einheiten enthalten.

Eine ausführliche Anleitung mit JSON-Grundgerüst und kopierfertigem KI-Prompt liegt in  
`docs/JSON-ERSTELLUNG-MIT-KI.md`.

**Beispiel:** `fragen/nt7-dichte-magnetismus.json` enthält ein Lernabenteuer für Natur und Technik 7 mit Dichte, Messmethoden, Rechenaufgaben, Schwimmen und Sinken sowie einer Wiederholung der Magnetismus-Grundlagen.

## ⚙️ Veröffentlichung und GitHub Actions

Der Workflow unter `.github/workflows/pages.yml` erledigt automatisch:

1. JSON-Fragen prüfen,
2. den Katalog `fragen/index.json` erzeugen,
3. das JavaScript-Spiel mit Webpack bauen,
4. den Fragenordner nach `dist/fragen/` kopieren,
5. den Inhalt von `dist/` mit GitHub Pages veröffentlichen.

Ein fehlerhaftes JSON stoppt die Veröffentlichung. Die Fehlermeldung steht im
GitHub-Reiter **Actions**.

### Einmalige GitHub-Pages-Einstellung

Im Repository unter **Settings → Pages → Build and deployment** als Source
**GitHub Actions** auswählen.

## 🖥️ Lokal entwickeln

Voraussetzung: Node.js 18.

```bash
npm install
npm run build
```

Danach liegt die gebaute Version im Ordner `dist/`. Für die Entwicklung kann
`npm start` verwendet werden.

## Hinweis zum Datei-Upload

GitHub Pages ist ein statischer Webhost. Das Spiel kann deshalb keine JSON-Datei
dauerhaft in das Repository hochladen. Der Upload in den Fragenordner erfolgt
über GitHub. Das Feld **JSON lokal laden** lädt eine Datei nur für die aktuelle
Spielsitzung im Browser.

## Credits

Das Spiel basiert auf dem Open-Source-Projekt
[Super-Mario-World von jipham510](https://github.com/jipham510/Super-Mario-World).
LearnMario ergänzt es um Quizfragen und eine Lernspiel-Oberfläche.
