# KI-Anleitung: Lernsammlungen für LearnMario

Diese Anleitung dient als Prompt-Grundlage für eine KI, die neue JSON-Lernsammlungen für LearnMario erstellt.

## Auftrag

Erstelle eine vollständige, fachlich korrekte und altersgerechte JSON-Datei für das angegebene Fach, Thema und die Jahrgangsstufe. Das Spiel ist ein kurzes Jump'n'Run mit Lernmomenten. Es soll vor allem Wiederholen, Verstehen und Anwenden ermöglichen – keine langen Texteingaben, keine komplizierten Freitextantworten und keine umfangreichen Rechenwege vom Lernenden verlangen.

## Unterstützte Elementtypen

Die Sammlung verwendet das Feld `items`. Jedes Element hat eine eindeutige `id` und einen `type`.

### 1. Quizfrage – `"type": "question"`
Pflichtfelder:
- `id`: eindeutige Kennung
- `type`: `question`
- `question`: kurze, eindeutige Frage
- `answers`: mindestens zwei Antwortmöglichkeiten, idealerweise vier
- `correct`: nullbasierter Index der richtigen Antwort (0 = erste Antwort)
- `explanation`: kurze Erklärung, die nach der Antwort erscheint

### 2. Denkaufgabe – `"type": "challenge"`
Wie eine Quizfrage aufgebaut, aber stärker auf Anwendung, Transfer oder einen kleinen Rechenschritt ausgerichtet. Rechenaufgaben müssen mit den angegebenen Werten eindeutig lösbar sein. Die Antwortmöglichkeiten enthalten plausible typische Fehler.

### 3. Merkwissen – `"type": "fact"`
Pflichtfelder:
- `id`
- `type`: `fact`
- `title`: kurze Überschrift
- `content`: ein kurzer Merksatz oder eine verständliche Erklärung

Merkwissen wird als Infokarte angezeigt, ohne Antwortauswahl.

### 4. Tipp – `"type": "hint"`
Pflichtfelder:
- `id`
- `type`: `hint`
- `title`
- `content`: ein hilfreicher Hinweis, eine Strategie oder ein Denkanstoß

Tipps sind kurz und verraten nicht unnötig die Lösung.

## JSON-Grundstruktur

```json
{
  "id": "fach-thema-jahrgang",
  "title": "Thema – Jahrgangsstufe",
  "subject": "Natur und Technik",
  "grade": "7",
  "description": "Kurze Beschreibung der Lernsammlung",
  "items": [
    {
      "id": "wissen-01",
      "type": "fact",
      "title": "Merke",
      "content": "Ein kurzer fachlicher Merksatz."
    },
    {
      "id": "frage-01",
      "type": "question",
      "question": "Eine eindeutige Frage?",
      "answers": ["Antwort A", "Antwort B", "Antwort C", "Antwort D"],
      "correct": 0,
      "explanation": "Kurze Begründung der richtigen Antwort."
    }
  ]
}
```

## Regeln für gute Lerninhalte

1. **Fachlich korrekt und altersgerecht:** Sprache und Rechenschritte an die angegebene Jahrgangsstufe anpassen.
2. **Abwechslung:** Mischung aus Quizfragen, Denkaufgaben, Merkkarten und Tipps. Richtwert: etwa 60–70 % Fragen/Aufgaben, 20–30 % Merkwissen und 5–15 % Tipps.
3. **Kleine Einheiten:** Jede Karte vermittelt nur einen Gedanken. Fragen kurz halten.
4. **Lernen aus Fehlern:** Jede Quizfrage erhält eine Erklärung. Falsche Antworten sollen später im Spiel erneut vorkommen können.
5. **Plausible Distraktoren:** Falsche Antworten sollen typische Verwechslungen abbilden, keine albernen oder offensichtlich unsinnigen Alternativen.
6. **Rechnen:** Zahlen, Einheiten und Rundung eindeutig angeben. Vor dem Erstellen die Aufgabe selbst lösen und jede Antwortoption prüfen.
7. **Keine Antwort-Leaks:** Die Frage, ein vorheriger Merksatz oder ein Tipp darf nicht unmittelbar die richtige Antwort verraten.
8. **JSON strikt validieren:** Doppelte IDs vermeiden, Kommas und Anführungszeichen prüfen, nur gültiges JSON ausgeben. Kein Markdown um die JSON-Datei.
9. **Keine externen Bilddateien voraussetzen:** Lerninhalte müssen auch ohne Bilder funktionieren.
10. **Umfang:** Für ein Abschluss-Spiel sind etwa 25–40 Elemente sinnvoll; nicht jede Box muss eine Frage sein.

## Formeln mit KaTeX

Die Spieloberfläche unterstützt KaTeX. Mathematische Ausdrücke bitte mit den Begrenzern `\\(...\\)` schreiben; abgesetzte Formeln mit `\\[...\\]`.

Beispiele:
- `Die Dichte berechnet man mit \\( \\rho = \\frac{m}{V} \\).`
- `\\( m = 156\\,\\mathrm{g} \\) und \\( V = 20\\,\\mathrm{cm^3} \\)`
- `\\( \\rho = 7{,}8\\,\\mathrm{g/cm^3} \\)`

Einheiten sauber setzen, z. B. `\\mathrm{g}`, `\\mathrm{cm^3}`, `\\mathrm{kg/m^3}`. Dezimalkommas in Formeln als `{,}` schreiben. Nicht die gesamte Frage in eine Formel setzen, sondern nur mathematische Ausdrücke.

## Ausgabe

Erstelle die vollständige JSON-Datei als eigenständiges Objekt. Erkläre außerhalb der Datei kurz, welche Lernbereiche und Elementtypen enthalten sind. Führe vor der Ausgabe eine fachliche und syntaktische Prüfung durch.
