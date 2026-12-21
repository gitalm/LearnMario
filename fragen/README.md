# Fragenkatalog

Jede Quizsammlung liegt als eigene JSON-Datei in diesem Ordner.
Der Katalog `index.json` wird beim Build automatisch aus den vorhandenen
Fragensammlungen erzeugt. Bitte nicht von Hand bearbeiten.

## Aufbau einer Quizdatei

- `id`: eindeutige ID der Quizsammlung
- `title`, `subject`, `grade`, `description`: Metadaten
- `items`: Liste der Lernaufgaben und Merkkarten
- `type`: z. B. `question`, `challenge`, `graph`, `slider`, `fact` oder `hint`
- `answers`: Antwortmöglichkeiten bei Auswahlfragen
- `correct`: nullbasierter Index der richtigen Antwort (0 = erste Antwort)
- `explanation`: optionale Erklärung nach der Antwort

Graph-Aufgaben verwenden `graphs` mit Parametern für lineare,
quadratische oder rationale Funktionen. Weitere optionale Felder werden
vom Validator zugelassen.

## Aktuell enthaltene Sammlungen

- Mathematik: Lineare Funktionen
- Mathematik: Lineare Funktionen, Rationalfunktionen und Ableitungen
- Natur und Technik 7: Magnetismus und Dichte
