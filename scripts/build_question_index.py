#!/usr/bin/env python3
"""Validate LearnMario learning sets and generate the manifest consumed by quiz-ui.js."""
from pathlib import Path
import json
import sys

QUESTIONS_DIR = Path("fragen")
INDEX_FILE = QUESTIONS_DIR / "index.json"
REQUIRED_SET_FIELDS = ("id", "title", "subject", "grade")


def fail(message):
    print(f"FEHLER: {message}", file=sys.stderr)
    raise SystemExit(1)


def load_json(path):
    try:
        with path.open("r", encoding="utf-8") as handle:
            return json.load(handle)
    except json.JSONDecodeError as exc:
        fail(f"{path}: ungültiges JSON in Zeile {exc.lineno}, Spalte {exc.colno}: {exc.msg}")
    except OSError as exc:
        fail(f"{path}: {exc}")


def main():
    if not QUESTIONS_DIR.is_dir():
        fail("Der Ordner 'fragen/' fehlt.")
    learning_files = sorted(p for p in QUESTIONS_DIR.glob("*.json") if p.name != INDEX_FILE.name)
    if not learning_files:
        fail("Keine Lern-Dateien in 'fragen/' gefunden.")

    sets = []
    seen_set_ids = set()
    for path in learning_files:
        data = load_json(path)
        if not isinstance(data, dict):
            fail(f"{path}: Die oberste Ebene muss ein JSON-Objekt sein.")
        missing = [field for field in REQUIRED_SET_FIELDS if field not in data]
        if missing:
            fail(f"{path}: Pflichtfelder fehlen: {', '.join(missing)}")
        set_id = data["id"]
        if not isinstance(set_id, str) or not set_id.strip():
            fail(f"{path}: 'id' muss eine nicht-leere Zeichenkette sein.")
        if set_id in seen_set_ids:
            fail(f"{path}: Die Lernsammlungs-ID '{set_id}' kommt mehrfach vor.")
        seen_set_ids.add(set_id)
        for field in ("title", "subject", "grade"):
            if not isinstance(data[field], (str, int)) or str(data[field]).strip() == "":
                fail(f"{path}: '{field}' muss Text oder eine Zahl sein.")

        items = data.get("items")
        if items is None:
            # Abwärtskompatibilität für bisherige JSON-Dateien.
            items = data.get("questions")
        if not isinstance(items, list) or not items:
            fail(f"{path}: 'items' (oder bisheriges 'questions') muss eine nicht-leere Liste sein.")

        seen_ids = set()
        for number, item in enumerate(items, start=1):
            prefix = f"{path}, Element {number}"
            if not isinstance(item, dict):
                fail(f"{prefix}: muss ein JSON-Objekt sein.")
            item_id = item.get("id")
            if not isinstance(item_id, str) or not item_id.strip():
                fail(f"{prefix}: 'id' muss eine nicht-leere Zeichenkette sein.")
            if item_id in seen_ids:
                fail(f"{prefix}: ID '{item_id}' kommt mehrfach vor.")
            seen_ids.add(item_id)

            kind = item.get("type", "question")
            if kind in ("question", "quiz", "challenge", "graph"):
                if not isinstance(item.get("question"), str) or not item["question"].strip():
                    fail(f"{prefix}: 'question' fehlt.")
                answers = item.get("graphs") if kind == "graph" else item.get("answers")
                if not isinstance(answers, list) or len(answers) < 2:
                    fail(f"{prefix}: 'answers' braucht mindestens zwei Antwortmöglichkeiten.")
                if kind == "graph":
                    if not all(isinstance(a, dict) and a.get("kind") in ("linear", "quadratic", "rational") for a in answers):
                        fail(f"{prefix}: Graphenoptionen müssen gültige Graph-Objekte sein.")
                elif not all(isinstance(a, str) and a.strip() for a in answers):
                    fail(f"{prefix}: Alle Antworten müssen nicht-leere Texte sein.")
                correct = item.get("correct")
                if not isinstance(correct, int) or isinstance(correct, bool) or not 0 <= correct < len(answers):
                    fail(f"{prefix}: 'correct' muss ein gültiger nullbasierter Antwortindex sein.")
                if kind == "graph" and (not isinstance(item.get("graphs"), list) or len(item["graphs"]) < 2):
                    fail(f"{prefix}: 'graphs' braucht mindestens zwei Graphen.")
            elif kind == "function":
                function = item.get("function")
                if not isinstance(item.get("question"), str) or not isinstance(function, dict):
                    fail(f"{prefix}: 'function' braucht question und function-Daten.")
                parameters = ("m", "t") if "t" in function else ("m", "b")
                for parameter in parameters:
                    values = function.get(parameter)
                    if not isinstance(values, dict) or not all(key in values for key in ("min", "max", "step", "value", "correct")):
                        fail(f"{prefix}: function.{parameter} benötigt min, max, step, value und correct.")
                    if not all(isinstance(values[key], (int, float)) for key in ("min", "max", "step", "value", "correct")):
                        fail(f"{prefix}: function.{parameter} Werte müssen Zahlen sein.")
            elif kind == "slider":
                slider = item.get("slider")
                if not isinstance(item.get("question"), str) or not isinstance(slider, dict):
                    fail(f"{prefix}: 'slider' braucht question und slider-Daten.")
                if not all(key in slider for key in ("min", "max", "step", "value", "correct")):
                    fail(f"{prefix}: slider benötigt min, max, step, value und correct.")
            elif kind in ("fact", "hint"):
                content = item.get("content", item.get("text"))
                if not isinstance(content, str) or not content.strip():
                    fail(f"{prefix}: Für '{kind}' ist ein nicht-leeres 'content'-Feld nötig.")
            else:
                fail(f"{prefix}: unbekannter Typ '{kind}'.")

        sets.append({
            "id": set_id,
            "title": data["title"],
            "subject": data["subject"],
            "grade": data["grade"],
            "file": path.name,
            "questionCount": len(items)
        })

    INDEX_FILE.write_text(json.dumps({"sets": sets}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"OK: {len(sets)} Lernsammlung(en) geprüft; {INDEX_FILE} erstellt.")


if __name__ == "__main__":
    main()
