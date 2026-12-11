# Mario Quiz – GitHub Pages

## Start
Das Spiel liegt in `dist/`. Für GitHub Pages ist ein Actions-Workflow unter `.github/workflows/pages.yml` enthalten. Repository auf GitHub anlegen, Dateien hochladen/pushen und unter **Settings → Pages** als Quelle **GitHub Actions** wählen.

## Fragen zentral veröffentlichen
Neue JSON-Dateien kommen in `fragen/`. Danach `fragen/index.json` um einen Eintrag erweitern und committen. Das Spiel lädt diese Fragensätze automatisch. Für einen schnellen privaten Test kann im Spiel auch eine lokale JSON-Datei ausgewählt werden.

**Hinweis:** GitHub Pages ist statisches Hosting. Die Upload-Schaltfläche im Spiel kann Dateien nur lokal im Browser öffnen; sie kann nicht in GitHub schreiben. Zentral für alle Schüler veröffentlichst du die JSON-Datei daher über den GitHub-Ordner `fragen/`. Keine GitHub-Zugangstokens in JavaScript einbauen.

## Fragenformat
Siehe `fragen/physik-demo.json`. `correct` ist der nullbasierte Index der richtigen Antwort.

## Steuerung
Pfeiltasten oder WASD, Leertaste/Pfeil hoch zum Springen; auf Touch-Geräten die eingeblendeten Tasten.

## Rechtehinweis
Das ursprüngliche Projekt stammt von Jimmy Pham. Die enthaltenen Mario-Grafiken und Sounds können Rechte Dritter (insbesondere Nintendo) berühren. Vor öffentlicher Veröffentlichung/Verbreitung bitte die Nutzungsrechte prüfen. Dieser Umbau erteilt keine zusätzlichen Rechte an diesen Assets.
