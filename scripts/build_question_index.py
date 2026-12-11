#!/usr/bin/env python3
"""Validate frage JSON files and create fragen/index.json."""
from pathlib import Path
import json
import sys

QUESTIONS_DIR = Path("fragen")
INDEX_FILE = QUESTIONS_DIR / "index.json"
REQUIRED_SET_FIELDS = ("id", "title", "subject", "grade", "questions")
REQUIRED_QUESTION_FIELDS = ("id", "question", "answers", "correct")


def fail(message: str) -> None:
    print(f"FEHLER: {message}", file=sys.stderr)
    raise SystemExit(1)


def load_json(path: Path):
    try:
        with path.open("r", encoding="utf-8") as handle:
            return json.load(handle)
    except json.JSONDecodeError as exc:
        fail(f"{path}: ungültiges JSON in Zeile {exc.lineno}, Spalte {exc.colno}: {exc.msg}")
    except OSError as exc:
        fail(f"{path}: {exc}")


def main() -> None:
    if not QUESTIONS_DIR.is_dir():
        fail("Der Ordner 'fragen/' fehlt.")

    question_files = sorted(
        p for p in QUESTIONS_DIR.glob("*.json")
        if p.name != INDEX_FILE.name
    )
    if not question_files:
        fail("Keine Quiz-Dateien in 'fragen/' gefunden.")

    catalogue = []
    seen_set_ids = set()

    for path in question_files:
        data = load_json(path)
        if not isinstance(data, dict):
            fail(f"{path}: Die oberste Ebene muss ein JSON-Objekt sein.")

        missing = [field for field in REQUIRED_SET_FIELDS if field not in data]
        if missing:
            fail(f"{path}: Pflichtfelder fehlen: {', '.join(missing)}")

        if not isinstance(data["id"], str) or not data["id"].strip():
            fail(f"{path}: 'id' muss eine nicht-leere Zeichenkette sein.")
        if data["id"] in seen_set_ids:
            fail(f"{path}: Die Quiz-ID '{data['id']}' kommt mehrfach vor.")
        seen_set_ids.add(data["id"])

        for field in ("title", "subject", "grade"):
            if not isinstance(data[field], (str, int)) or str(data[field]).strip() == "":
                fail(f"{path}: '{field}' muss Text oder eine Zahl sein.")

        questions = data["questions"]
        if not isinstance(questions, list) or not questions:
            fail(f"{path}: 'questions' muss eine nicht-leere Liste sein.")

        seen_question_ids = set()
        for number, question in enumerate(questions, start=1):
            prefix = f"{path}, Frage {number}"
            if not isinstance(question, dict):
                fail(f"{prefix}: muss ein JSON-Objekt sein.")
            missing_q = [field for field in REQUIRED_QUESTION_FIELDS if field not in question]
            if missing_q:
                fail(f"{prefix}: Pflichtfelder fehlen: {', '.join(missing_q)}")

            qid = question["id"]
            if not isinstance(qid, str) or not qid.strip():
                fail(f"{prefix}: 'id' muss eine nicht-leere Zeichenkette sein.")
            if qid in seen_question_ids:
                fail(f"{prefix}: Frage-ID '{qid}' kommt im Quiz mehrfach vor.")
            seen_question_ids.add(qid)

            if not isinstance(question["question"], str) or not question["question"].strip():
                fail(f"{prefix}: 'question' muss ein nicht-leerer Text sein.")

            answers = question["answers"]
            if not isinstance(answers, list) or len(answers) < 2:
                fail(f"{prefix}: 'answers' muss mindestens zwei Antwortmöglichkeiten enthalten.")
            if not all(isinstance(answer, str) and answer.strip() for answer in answers):
                fail(f"{prefix}: Alle Antworten müssen nicht-leere Texte sein.")

            correct = question["correct"]
            if not isinstance(correct, int) or isinstance(correct, bool):
                fail(f"{prefix}: 'correct' muss der nullbasierte Index der richtigen Antwort sein.")
            if not 0 <= correct < len(answers):
                fail(f"{prefix}: 'correct' liegt außerhalb der Antwortliste.")

        catalogue.append({
            "id": data["id"],
            "title": data["title"],
            "subject": data["subject"],
            "grade": data["grade"],
            "file": path.name,
            "questionCount": len(questions)
        })

    INDEX_FILE.write_text(
        json.dumps(catalogue, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8"
    )
    print(f"OK: {len(catalogue)} Quiz-Datei(en) geprüft.")
    print(f"OK: {INDEX_FILE} mit {len(catalogue)} Eintrag/Einträgen erstellt.")


if __name__ == "__main__":
    main()
