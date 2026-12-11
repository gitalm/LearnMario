# Fragenkatalog

Lege jede Quizsammlung als eigene JSON-Datei in diesem Ordner ab.
`index.json` wird automatisch von GitHub Actions erzeugt und sollte nicht
von Hand bearbeitet werden.

## Aufbau einer Quizdatei

- `id`: eindeutige ID der Quizsammlung
- `title`: Titel
- `subject`: Fach
- `grade`: Jahrgangsstufe
- `questions`: Liste der Fragen
- `answers`: Antwortmöglichkeiten
- `correct`: nullbasierter Index der richtigen Antwort (0 = erste Antwort)
- `explanation`: optionale Erklärung nach der Antwort

Weitere optionale Felder wie `image`, `category` oder `difficulty` können
ergänzt werden; der Validator lässt zusätzliche Felder zu.
