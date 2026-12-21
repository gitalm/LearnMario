#!/usr/bin/env python3
"""Build one self-contained SCORM 1.2 ZIP package per LearnMario question bank."""
from pathlib import Path
from tempfile import TemporaryDirectory
from shutil import copytree, ignore_patterns
from zipfile import ZipFile, ZIP_DEFLATED
from xml.sax.saxutils import escape
import json
import re
import sys
from html import escape as html_escape

ROOT = Path(__file__).resolve().parents[1]
BANKS = ROOT / "fragen"
DIST = ROOT / "dist"
OUTPUT = DIST / "scorm-packages"


def fail(message):
    print("SCORM-Paketfehler: " + message, file=sys.stderr)
    raise SystemExit(1)


def manifest_xml(identifier, title, files):
    resource_files = "\n".join(
        f'        <file href="{escape(name)}" />' for name in files
    )
    safe_id = re.sub(r"[^A-Za-z0-9_.-]+", "-", identifier)
    safe_title = escape(str(title))
    return f'''<?xml version="1.0" encoding="UTF-8"?>
<manifest identifier="LearnMario-{safe_id}" version="1.2"
  xmlns="http://www.imsproject.org/xsd/imscp_rootv1p1p2"
  xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_rootv1p2"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xsi:schemaLocation="http://www.imsproject.org/xsd/imscp_rootv1p1p2
  imscp_rootv1p1p2.xsd http://www.adlnet.org/xsd/adlcp_rootv1p2
  adlcp_rootv1p2.xsd">
  <metadata><schema>ADL SCORM</schema><schemaversion>1.2</schemaversion></metadata>
  <organizations default="ORG-{safe_id}">
    <organization identifier="ORG-{safe_id}">
      <title>{safe_title}</title>
      <item identifier="ITEM-{safe_id}" identifierref="RES-{safe_id}">
        <title>{safe_title}</title>
      </item>
    </organization>
  </organizations>
  <resources>
    <resource identifier="RES-{safe_id}" type="webcontent"
      adlcp:scormtype="sco" href="launch.html">
{resource_files}
    </resource>
  </resources>
</manifest>
'''


def main():
    if not DIST.joinpath("index.html").is_file():
        fail("dist/index.html fehlt – zuerst npm run build ausführen.")
    if not (DIST / "scorm-api.js").is_file():
        fail("dist/scorm-api.js fehlt.")
    banks = sorted(p for p in BANKS.glob("*.json") if p.name != "index.json")
    if not banks:
        fail("Keine JSON-Lernsammlungen in fragen/ gefunden.")

    OUTPUT.mkdir(parents=True, exist_ok=True)
    for old in OUTPUT.glob("*.zip"):
        old.unlink()

    catalog = []
    with TemporaryDirectory(prefix="learnmario-scorm-") as temp:
        temp_root = Path(temp)
        for bank_path in banks:
            try:
                bank = json.loads(bank_path.read_text(encoding="utf-8"))
            except (OSError, json.JSONDecodeError) as exc:
                fail(f"{bank_path.name}: {exc}")

            package = temp_root / bank_path.stem
            copytree(DIST, package, ignore=ignore_patterns("scorm-packages"))
            questions_dir = package / "fragen"
            questions_dir.mkdir(exist_ok=True)
            for candidate in questions_dir.glob("*.json"):
                if candidate.name != bank_path.name:
                    candidate.unlink()
            (questions_dir / bank_path.name).write_text(
                json.dumps(bank, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
            )
            index = {
                "sets": [{
                    "id": bank["id"],
                    "title": bank["title"],
                    "subject": bank["subject"],
                    "grade": bank["grade"],
                    "file": bank_path.name,
                    "questionCount": len(bank.get("items", bank.get("questions", [])))
                }]
            }
            (questions_dir / "index.json").write_text(
                json.dumps(index, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
            )

            (package / "launch.html").write_text('''<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>LearnMario starten</title></head><body>
<p>LearnMario wird gestartet …</p>
<script>window.location.replace("./index.html?scorm=1");</script>
</body></html>
''', encoding="utf-8")

            files = sorted(
                p.relative_to(package).as_posix()
                for p in package.rglob("*")
                if p.is_file() and p.name != "imsmanifest.xml"
            )
            (package / "imsmanifest.xml").write_text(
                manifest_xml(bank["id"], bank["title"], files), encoding="utf-8"
            )
            output_file = OUTPUT / (bank_path.stem + ".zip")
            with ZipFile(output_file, "w", ZIP_DEFLATED) as archive:
                for file_path in sorted(p for p in package.rglob("*") if p.is_file()):
                    archive.write(file_path, file_path.relative_to(package).as_posix())
            catalog.append((output_file.name, str(bank["title"]), str(bank["grade"])))
            print(f"OK: {output_file.relative_to(ROOT)} ({len(files) + 1} Dateien)")

    cards = "\\n".join(
        '<li><strong>' + html_escape(title) + '</strong> – Jahrgang ' + html_escape(grade)
        + ' · <a href="' + html_escape(filename) + '" download>SCORM-Paket herunterladen</a></li>'
        for filename, title, grade in catalog
    )
    page = (
        '<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
        '<title>LearnMario – Moodle-Pakete</title><body style="font:16px/1.6 system-ui;max-width:760px;margin:2rem auto;padding:0 1rem">'
        '<h1>LearnMario – SCORM-Pakete für Moodle</h1><p>Jede ZIP-Datei enthält genau einen Fragensatz. '
        'In Moodle als SCORM-Paket hinzufügen und die ZIP-Datei unverändert hochladen.</p><ul>'
        + cards + '</ul></body></html>\\n'
    )
    (OUTPUT / "index.html").write_text(page, encoding="utf-8")
    print(f"OK: {len(banks)} SCORM-1.2-Paket(e) erstellt.")


if __name__ == "__main__":
    main()
