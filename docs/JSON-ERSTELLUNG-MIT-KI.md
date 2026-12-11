# LearnMario: JSON-Lernsammlungen mit KI erstellen

Diese Anleitung beschreibt das aktuelle JSON-Format von LearnMario. Sie dient als Vorlage, damit Lehrkräfte mit einer KI neue fachlich passende Lernabenteuer erstellen können.

## 1. Unterstützte Lernbausteine

Alle Lernbausteine stehen in einer gemeinsamen Liste `items`. Die Reihenfolge in der Datei ist nicht die feste Spielreihenfolge: LearnMario mischt die Bausteine.

| type | Darstellung | Pflichtfelder | Einsatz |
|---|---|---|---|
| `question` | ❓ Quizfrage | `question`, `answers`, `correct` | Wissen und Begriffe abfragen |
| `quiz` | ❓ Quizfrage | wie `question` | Synonym für eine normale Quizfrage |
| `challenge` | 🧩 Denkaufgabe | wie `question` | Anwenden, vergleichen, rechnen, Schlussfolgern |
| `fact` | ⭐ Merkwissen | `content` oder `text` | Merksatz, Definition, Regel, kurze Erklärung |
| `hint` | 💡 Tipp | `content` oder `text` | Strategie, Hinweis oder Erinnerung |

Jeder Eintrag braucht eine eindeutige `id`. Bei Quizfragen ist `correct` der nullbasierte Index der richtigen Antwort: `0` = erste Antwort, `1` = zweite Antwort usw.

Optionale Felder:
- `title`: kurze Überschrift für Merkwissen und Tipps.
- `explanation`: Erklärung, die nach der Antwort bzw. unter einer Wissenskarte erscheint.
- `hint`: zusätzlicher Hinweis bei einer Frage oder Denkaufgabe. Im Spiel erscheint dafür vor der Beantwortung eine Schaltfläche „Tipp anzeigen“; der Tipp wird erst auf Wunsch eingeblendet.
- `topic`: thematische Kennzeichnung für die redaktionelle Sortierung, z. B. `dichte`, `einheiten`, `magnetismus`. Sie wird derzeit nicht als Spielfilter verwendet.

## 2. Formeln mit KaTeX

KaTeX ist in der Spielseite eingebunden. Verwende für Formeln diese Schreibweisen:
- Inline: `\(\rho = \frac{m}{V}\)`
- Abgesetzt: `\[\rho = \frac{m}{V}\]`

Formeln können in `question`, `answers`, `explanation` und `content` stehen. Verwende keine HTML-Tags. Schreibe Einheiten ebenfalls mathematisch, z. B. `\(\mathrm{g/cm^3}\)`, und nutze deutsche Dezimalkommas, z. B. `\(0{,}8\,\mathrm{g/cm^3}\)`.

Die aktuelle Oberfläche erkennt `\(...\)`, `\[...\]` und `$$...$$`. Einzelne Dollarzeichen als Inline-Begrenzer werden nicht automatisch erkannt.

## 3. Didaktische Mischung

Für ein typisches Abschluss-Level ist folgende Mischung ein guter Startpunkt:
- etwa 50–60 % Quizfragen und Denkaufgaben,
- etwa 20–25 % Merkwissen,
- etwa 10–15 % Tipps,
- der Rest kurze Transfer- oder Rechenaufgaben.

Nicht jede Aufgabe muss eine Rechnung sein. Baue Begriffe, Einheiten, Messverfahren, typische Fehlvorstellungen und Anwendungen ein. Rechenaufgaben sollen kurz und ohne lange Texteingaben lösbar sein: Multiple Choice mit plausiblen Ergebnissen passt zum Spiel.

Bei Rechenaufgaben:
1. Frage eindeutig formulieren und alle nötigen Werte samt Einheiten nennen.
2. Richtige Lösung unabhängig berechnen.
3. Drei plausible, aber eindeutig falsche Alternativen erstellen.
4. In `explanation` den vollständigen Rechenweg mit KaTeX zeigen.
5. Antwortoptionen und Rechenweg auf Einheiten und Rundung prüfen.

Bei falschen Antworten merkt sich LearnMario Quiz- und Denkaufgaben und kann sie später erneut stellen. Merkwissen und Tipps werden als eigene Lernmomente angezeigt.

## 4. JSON-Grundgerüst

```json
{
  "id": "nt7-beispiel",
  "title": "Natur und Technik 7 – Beispiel",
  "subject": "Natur und Technik",
  "grade": "7",
  "description": "Kurze Beschreibung der Lernsammlung.",
  "items": [
    {
      "id": "wissen-01",
      "type": "fact",
      "topic": "grundlagen",
      "title": "Merke",
      "content": "Eine kurze fachlich korrekte Erklärung.",
      "explanation": "Ein zusätzlicher Satz zur Einordnung."
    },
    {
      "id": "frage-01",
      "type": "question",
      "topic": "grundlagen",
      "question": "Welche Aussage ist richtig?",
      "answers": ["Richtig", "Falsche Möglichkeit 1", "Falsche Möglichkeit 2", "Falsche Möglichkeit 3"],
      "correct": 0,
      "explanation": "Kurze Begründung der richtigen Antwort."
    },
    {
      "id": "aufgabe-01",
      "type": "challenge",
      "topic": "rechnen",
      "question": "Berechne ...",
      "answers": ["\\(12\\,\\mathrm{cm^3}\\)", "\\(10\\,\\mathrm{cm^3}\\)", "\\(14\\,\\mathrm{cm^3}\\)", "\\(24\\,\\mathrm{cm^3}\\)"],
      "correct": 0,
      "explanation": "Rechenweg: \\(V=...=12\\,\\mathrm{cm^3}\\)."
    },
    {
      "id": "tipp-01",
      "type": "hint",
      "topic": "rechnen",
      "title": "Rechentipp",
      "content": "Ein kurzer Hinweis auf die passende Strategie."
    }
  ]
}
```

## 5. Kopierfertiger Prompt für eine KI

Kopiere den folgenden Prompt und ergänze Thema, Jahrgangsstufe und gegebenenfalls deine Unterrichtsunterlagen:

> Du erstellst eine vollständige JSON-Lernsammlung für das Spiel LearnMario. Halte dich exakt an das Format in der LearnMario-Anleitung.
>
> **Thema:** [THEMA]  
> **Fach/Jahrgangsstufe:** [FACH UND JAHRGANG]  
> **Lernziele und Stoffumfang:** [LERNZIELE / UNTERRICHTSNOTIZEN / QUELLEN]
>
> Erstelle eine ausgewogene Mischung aus `question`, `challenge`, `fact` und `hint`. Normale Fragen prüfen Grundwissen und Begriffe. Denkaufgaben wenden das Wissen an. Rechenaufgaben sind kurz, enthalten alle nötigen Werte und Einheiten und haben vier Antwortmöglichkeiten. Merkwissen vermittelt wichtige Regeln und Zusammenhänge. Tipps helfen beim Erinnern oder beim Rechenweg, verraten aber nicht direkt die Lösung.
>
> Verwende für Formeln ausschließlich KaTeX-Begrenzer `\\(...\\)` oder `\\[...\\]`. Zeige bei jeder Rechenaufgabe in `explanation` einen sauberen, nachvollziehbaren Rechenweg mit eingesetzten Werten und Einheiten. Prüfe jede Rechnung selbst. Jede Frage hat genau eine richtige Antwort; `correct` ist deren nullbasierter Index. Die falschen Antworten müssen plausible typische Fehler abbilden.
>
> Schreibe altersgerecht, fachlich korrekt und knapp. Verwende deutsche Dezimalkommas und korrekte Einheiten. Erfinde keine Inhalte, die den angegebenen Lernzielen oder Quellen widersprechen. Wenn Unterrichtsunterlagen vorliegen, haben sie Vorrang vor allgemeinem Wissen.
>
> Gib ausschließlich ein vollständiges, valides JSON-Objekt aus – ohne Markdown-Codezaun, Vorwort oder Nachbemerkung. Verwende eine eindeutige Sammlungs-ID und eindeutige IDs für alle Einträge. Prüfe vor der Ausgabe die JSON-Syntax, alle Pflichtfelder, Antwortindizes, Einheiten und Rechenwege.

## 6. Beispiel

Als vollständiges Beispiel dient `fragen/nt7-dichte-magnetismus.json` mit 38 Lernbausteinen zu Dichte und einer kurzen Wiederholung des Magnetismus.

## 7. Datei hinzufügen

Lege die neue Datei im Ordner `fragen/` ab und committe sie auf `main`. GitHub Actions prüft sie und nimmt sie automatisch in `fragen/index.json` auf. Die Datei `index.json` nicht von Hand bearbeiten.
