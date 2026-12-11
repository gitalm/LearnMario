# Fragen hochladen

Alle öffentlich verfügbaren Fragensammlungen liegen in diesem Ordner.

1. Öffne im GitHub-Repository den Ordner `fragen/`.
2. Wähle **Add file → Upload files** und lade deine `*.json` hoch.
3. Öffne `fragen/index.json` und ergänze unter `sets` einen Eintrag mit Dateiname und Anzeigename.
4. Committe beide Änderungen. Nach dem GitHub-Pages-Update erscheint der Fragensatz im Spiel.

Die JSON-Datei muss dieses Format verwenden: `title`, optional `description`, sowie `questions`. Jede Frage braucht `question`, vier `answers`, `correct` (Index 0–3) und optional `explanation`.

Wichtig: GitHub Pages ist statisches Hosting. Ein Datei-Upload direkt in der Schülerseite kann nicht dauerhaft in das Repository schreiben. Deshalb erfolgt das zentrale Veröffentlichen hier über GitHub. Im Spiel kann außerdem eine lokale JSON-Datei zum sofortigen Testen ausgewählt werden.
