# Mario-Quiz: Fragen prüfen und automatisch veröffentlichen

Dieses Paket ergänzt ein bestehendes HTML-/JavaScript-Spiel um einen
automatischen Veröffentlichungsablauf mit GitHub Actions.

## Enthaltene Dateien

- `.github/workflows/pages.yml` – prüft die Fragen und veröffentlicht die Website.
- `scripts/build_question_index.py` – validiert die Quizdateien und erzeugt `fragen/index.json`.
- `fragen/physik-klasse-8.json` – Beispieldatensatz.
- `fragen/README.md` – Kurzbeschreibung des JSON-Formats.

## Einbau

1. Entpacke die Dateien im Hauptordner deines bestehenden Spiel-Repositories.
2. Übernimm die Ordner `.github`, `scripts` und `fragen` in das Repository.
3. Passe bei Bedarf den Branch-Namen `main` in `.github/workflows/pages.yml` an.
4. Committe und pushe die Dateien nach GitHub.
5. Öffne im Repository **Settings → Pages** und wähle bei **Build and deployment** die Quelle **GitHub Actions**.
6. Bei jedem passenden Push prüft GitHub Actions die JSON-Dateien, erstellt `fragen/index.json` und veröffentlicht anschließend die Website.

## Neue Quizdatei hinzufügen

Eine neue Datei, zum Beispiel `fragen/mathe-klasse-5.json`, im selben Format wie
die Beispieldatei anlegen und committen. Die Prüfung und Veröffentlichung laufen
automatisch. Die Datei wird in `fragen/index.json` aufgenommen.

## Wichtig: Spiel und Fragenkatalog verbinden

GitHub Actions veröffentlicht die Dateien, baut aber nicht automatisch die
Quizmechanik in das Spiel ein. Das Spiel muss beim Start `fragen/index.json`
laden und anschließend die ausgewählte JSON-Datei laden, zum Beispiel:

```js
const katalog = await fetch("./fragen/index.json").then(r => r.json());
const quiz = await fetch(`./fragen/${katalog[0].file}`).then(r => r.json());
```

Der genaue Einbau hängt davon ab, wie das vorhandene Mario-Spiel seine Level,
Blöcke und Power-ups verwaltet. Die Beispielpfade setzen voraus, dass die
Website aus dem Repository-Hauptverzeichnis veröffentlicht wird.

## Upload durch Lehrkräfte

GitHub Pages ist ein statischer Webhost. Eine veröffentlichte Website kann
nicht selbst dauerhaft Dateien in das Repository hochladen. Für den einfachen
Weg kann eine berechtigte Person die JSON-Datei über **Add file → Upload files**
im GitHub-Repository hinzufügen.

Ein Upload-Formular direkt im Spiel benötigt eine zusätzliche sichere
Server-Komponente oder GitHub-App. Ein persönlicher GitHub-Token darf niemals
in JavaScript im Browser hinterlegt werden.
