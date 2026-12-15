# Dienstplan-Scanner einrichten (einmalig)

Der Scanner schickt dein Dienstplan-Foto an Google Gemini und bekommt die
Schichten zurück. Damit dein API-Schlüssel **geheim** bleibt, läuft das über
ein kleines Google Apps Script (den „Proxy"). Drei Schritte, ca. 10 Minuten.

---

## Schritt 1 — Gemini-Schlüssel holen (kostenlos)

1. Öffne **https://aistudio.google.com/apikey** (mit deinem Google-Konto).
2. **„Create API key"** → Schlüssel kopieren (beginnt mit `AIza…`).
   - Das kostenlose Kontingent reicht für ein paar Scans pro Monat locker.

## Schritt 2 — Apps Script anlegen & deployen

1. Öffne **https://script.google.com** → **Neues Projekt**.
2. Lösche den Beispielcode, füge den kompletten Inhalt von **`code.gs`** ein. Speichern (💾).
3. Schlüssel hinterlegen: Zahnrad **Projekteinstellungen** (links) →
   runter zu **Skripteigenschaften** → **Eigenschaft hinzufügen**:
   - Name: `GEMINI_KEY`
   - Wert: dein kopierter Schlüssel aus Schritt 1 → **Speichern**.
4. Oben rechts **Bereitstellen → Neue Bereitstellung**.
   - Typ (Zahnrad): **Web-App**.
   - Beschreibung: egal.
   - **Ausführen als: Ich**.
   - **Zugriff: Jeder** (nötig, damit die App ihn erreichen kann).
   - **Bereitstellen**. Beim ersten Mal musst du den Zugriff **autorisieren**
     (dein eigenes Konto → „Erweitert" → „zu … fortfahren" → zulassen).
5. Kopiere die **Web-App-URL** (endet auf **`/exec`**).

## Schritt 3 — URL in die App eintragen

1. App öffnen → **Einstellungen** → Feld **„Scanner-Adresse"** → URL einfügen.
2. Fertig. Jetzt **„Dienstplan scannen"** → Foto/Screenshot wählen → die
   erkannten Schichten erscheinen als Zeilen.

---

## Nutzung

- **Gelbe Zeilen** (ZBV, unbekannte Versorgung, fehlende km) immer selbst prüfen.
- km pro Versorgung einmalig in den Einstellungen eintragen (Maps-geprüft),
  dann werden sie automatisch angewandt.
- Alles ist manuell überschreibbar.

## Wenn etwas klemmt

- **„GEMINI_KEY fehlt"** → Schritt 2.3 nachholen.
- **„Gemini-Fehler 404 / model not found"** → in `code.gs` oben
  `var MODEL = 'gemini-2.0-flash';` auf `'gemini-1.5-flash'` ändern, neu
  bereitstellen (Bereitstellen → Bereitstellungen verwalten → Bearbeiten →
  neue Version).
- **Scan lädt ewig / „Unerwartete Antwort"** → meist ein Zugriffsproblem:
  prüfe, dass die Bereitstellung auf **Zugriff: Jeder** steht. Nach jeder
  Code-Änderung musst du eine **neue Version** bereitstellen (die `/exec`-URL
  bleibt dabei gleich).
- **Nach Code-Änderung keine Wirkung** → immer „Neue Bereitstellung" bzw.
  bestehende Bereitstellung als neue Version speichern.
