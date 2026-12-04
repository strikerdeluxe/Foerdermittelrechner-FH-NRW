# Fördermittel-Verteilungsrechner – Web-Version

**Direkt nutzen:** https://strikerdeluxe.github.io/Foerdermittelrechner-FH-NRW/ (passwortgeschützt)

Die Web-Version ist eine einzelne HTML-Datei, die vollständig im Browser läuft. Es gibt keinen Server,
eingegebene Daten werden nicht übertragen. Eingaben bleiben nur im Speicher des jeweiligen Browsers
erhalten, damit sie nach dem Neuladen noch da sind.

## Passwortschutz

Auf GitHub Pages liegt die Anwendung verschlüsselt (AES-256-GCM, Schlüssel per PBKDF2-SHA-256 mit
600.000 Durchläufen aus dem Passwort abgeleitet). Ohne Passwort lässt sich die Seite nicht lesen.
Das Passwort selbst steht weder in der Datei noch im Repository.

- Alle Nutzer verwenden dasselbe Passwort. Wer es nicht mehr haben soll, verliert den Zugang nur durch ein neues Passwort.
- Die verschlüsselte Datei ist öffentlich abrufbar; ein Passwort lässt sich offline durchprobieren. Darum ein langes, nicht naheliegendes Passwort wählen.
- Der Quellcode in diesem Repository ist weiterhin öffentlich. Der Schutz regelt den Zugang zur gehosteten Seite, nicht zum Code.
- „Auf diesem Gerät angemeldet bleiben“ speichert den abgeleiteten Schlüssel im Browser. Im Rechner erscheint dann unten „Auf diesem Gerät abmelden“.

## Funktionen

- Parameter: Gesamtsumme, Mindestbetrag je Kommune, Sockelbetrag in Prozent, Schalter „Wert 2026 berücksichtigen“
- Kommunen eintragen, bearbeiten und löschen (mit Rückgängig), optional mit Wert 2026
- Excel-Import (.xlsx) per Auswahl oder Drag & Drop, Import-Vorlage zum Herunterladen
- Ergebnis mit Übersicht, Verteilungsbalken je Kommune und Berechnungsprotokoll je Runde
- Excel-Export im Aufbau der Desktop-Version, Ergebnis als Text in die Zwischenablage

## Schlussrunde Wert 2026 (nur Web-Version)

Für jede Kommune kann ein Wert 2026 erfasst werden (Formular oder Import-Spalte „Wert 2026 (€)“, freiwillig).
Ist er gefüllt, erhält die Kommune am Ende mindestens diesen Betrag:

1. Zuerst läuft die bisherige Berechnung unverändert durch (Sockelbetrag, U3-Anteil, Mindestbetrag-Runden, Runde-1-Regel).
2. Schlussrunde: Jede Kommune, die danach unter ihrem Wert 2026 liegt, wird genau auf ihren Wert 2026 festgesetzt.
3. Das übrige Budget wird auf die nicht festgesetzten Kommunen nach demselben Schlüssel (Sockelbetrag + Kinder U3 × Multiplikator)
   neu verteilt. Fällt dabei eine Kommune unter den höheren Wert aus Mindestbetrag und Wert 2026, wird sie darauf festgesetzt,
   und es wird erneut verteilt, bis keine Kommune mehr darunter fällt.
4. Danach wird wie bisher auf ganze Euro gerundet. Die Rundungsdifferenz wird bei der Kommune mit dem höchsten Betrag
   ausgeglichen, die nicht auf ihren Wert 2026 festgesetzt ist.

Ohne Werte 2026 entfällt die Schlussrunde, und die Ergebnisse entsprechen exakt der Desktop-Version.

### Schalter „Wert 2026 berücksichtigen“

Unter „Parameter“ lässt sich die Schlussrunde ein- und ausschalten (Standard: eingeschaltet).

- **Eingeschaltet:** Berechnung wie oben beschrieben.
- **Ausgeschaltet:** Die erfassten Werte 2026 bleiben in der Kommunen-Tabelle stehen, fließen aber nicht in die Verteilung ein.
  Die Ergebnisse entsprechen dann exakt der Desktop-Version. Im Ergebnis steht ein Hinweis, welche Kommunen ohne die
  Schlussrunde weniger als ihren Wert 2026 erhalten und wie viel das zusammen ausmacht.
- Die Einstellung wird mit den übrigen Eingaben im Browser gespeichert. Excel-Export und Text für die Zwischenablage
  vermerken, ob der Wert 2026 berücksichtigt wurde (nur wenn Werte 2026 erfasst sind).

## Gleiche Ergebnisse wie die Desktop-Version

Der Rechenkern ist eine 1:1-Übertragung von `foerdermittel_rechner.py`. Auch die Summation
(paarweise wie in NumPy/pandas) und die Rundung (bei genau 50 Cent zur geraden Zahl) sind nachgebildet.
Dadurch liefert die Web-Version ohne Werte 2026 (oder mit ausgeschaltetem Schalter) bei gleichen Eingaben bitgenau dieselben Beträge.
Das prüft `npm test`: 38 Fälle (Beispieldaten, Grenzfälle, Zufallsdaten mit bis zu 396 Kommunen) werden
mit dem Python-Original gerechnet und mit der Web-Version verglichen. Die Schlussrunde Wert 2026 wird
zusätzlich gegen eine unabhängige Python-Umsetzung geprüft (`test/reference_2026.py`, 21 Fälle). Dieselben
21 Fälle werden außerdem mit ausgeschaltetem Schalter gerechnet und bitgenau mit dem Python-Original verglichen.

Unterschiede zur Desktop-Version:

- Die Schlussrunde Wert 2026 (siehe oben), abschaltbar.

- Zahlen werden im deutschen Format eingegeben und angezeigt (`500.000` = fünfhunderttausend).
- Im Status „Wert aus Runde 1 (…)“ steht der Betrag im deutschen Format.
- Zusätzliche Hinweise, z. B. wenn die Gesamtsumme nicht für alle Mindestbeträge reicht. Sie ändern keine Beträge.
- Die Import-Kopfzeile wird in den ersten 40 Zeilen gesucht. Daher lassen sich auch exportierte Ergebnisdateien wieder einlesen.

## Dateien

| Datei | Inhalt |
|---|---|
| `index.html` | Quelle der Anwendung (lädt ExcelJS und Schriften beim Öffnen aus dem Netz) |
| `build.mjs` | baut `dist/foerdermittelrechner.html` mit eingebettetem ExcelJS und eingebetteten Schriften; mit `FMR_PASSWORT` zusätzlich die verschlüsselte Fassung |
| `gate.html` | Passwortabfrage, in die `build.mjs` die verschlüsselte Anwendung einsetzt |
| `test/reference.py` | rechnet die Testfälle mit `foerdermittel_rechner.py` |
| `test/compare.mjs` | vergleicht die Web-Version bitgenau mit den Python-Ergebnissen |
| `test/reference_2026.py`, `test/compare_2026.mjs` | dasselbe für die Schlussrunde Wert 2026, auch mit ausgeschaltetem Schalter |

## Bauen, prüfen, veröffentlichen

Voraussetzungen: Node.js 18 oder neuer und Python mit den Paketen aus `requirements.txt`.

```bash
cd web
npm ci            # ExcelJS und Schriften (nur für den Build)
npm test          # Vergleich mit der Python-Version
npm run build     # erzeugt dist/foerdermittelrechner.html (ohne Passwort)
```

### Automatisch veröffentlichen (GitHub Actions)

Die Seite auf GitHub Pages kommt aus dem Branch `gh-pages` (Datei `index.html`). Der Workflow
`.github/workflows/web-veroeffentlichen.yml` aktualisiert sie automatisch, sobald im Branch `web-version`
etwas unter `web/` geändert wird:

1. Er führt `npm test` aus. Schlägt ein Vergleich mit der Python-Version fehl, wird nichts veröffentlicht.
2. Er baut die passwortgeschützte Fassung mit dem Passwort aus dem Repository-Secret `FMR_PASSWORT`.
3. Er legt sie als `index.html` in den Branch `gh-pages`. Nach 1–2 Minuten ist sie online.

Einmalig einrichten: unter *Settings → Secrets and variables → Actions → New repository secret* das Secret
`FMR_PASSWORT` mit dem Passwort der Seite anlegen. Ohne dieses Secret bricht der Workflow ab und veröffentlicht nichts.

Passwort ändern: Secret `FMR_PASSWORT` aktualisieren, dann unter *Actions* beim letzten Lauf von
„Web-Version veröffentlichen“ *Re-run all jobs* wählen.

Hinweis: Bei jeder Veröffentlichung entsteht ein neuer Schlüssel. Wer „Auf diesem Gerät angemeldet bleiben“
gewählt hat, gibt das Passwort danach einmal neu ein.

### Von Hand veröffentlichen

Ohne GitHub Actions geht es auch lokal. Das Leerzeichen am Zeilenanfang hält das Passwort in den
meisten Shells aus dem Verlauf heraus:

```bash
cd web && npm ci
 FMR_PASSWORT='neues Passwort' npm run build    # erzeugt zusätzlich dist/foerdermittelrechner-geschuetzt.html
cd ..
git switch gh-pages
cp web/dist/foerdermittelrechner-geschuetzt.html index.html
git add index.html
git commit -m "feat(web): update web version"
git push
git switch main
```

## Lizenzen

Anwendung: MIT-Lizenz (siehe `LICENSE.md`). Eingebettet in die gebaute Datei:
ExcelJS 4.4.0 (MIT-Lizenz), IBM Plex Sans und IBM Plex Mono sowie Source Serif 4 (SIL Open Font License 1.1).
