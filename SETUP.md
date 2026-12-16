# Dienstplan-Scanner einrichten (Claude)

Der Scanner schickt dein Dienstplan-Foto an **Claude (Anthropic API)** und bekommt
die Schichten zurück. Der Schlüssel bleibt im Apps Script geheim – nie im Browser.

---

## 1 — Anthropic-API-Schlüssel

Du hast bereits einen (in deiner Kalender-App eingebunden) – den kannst du
wiederverwenden. Falls du einen neuen brauchst: **console.anthropic.com → API Keys
→ Create Key**. Er beginnt mit `sk-ant-…`.

> Hinweis: Das ist ein **API-Schlüssel mit Guthaben**, getrennt von deinem
> claude.ai-Pro-Abo. Kosten pro Scan: Bruchteile eines Cents.

## 2 — Schlüssel ins Apps Script

1. Apps-Script-Projekt → Zahnrad **Projekteinstellungen** → **Skripteigenschaften**.
2. **Skripteigenschaft hinzufügen**:
   - Name: `ANTHROPIC_KEY` · Wert: dein `sk-ant-…`-Schlüssel
   - (optional) Name: `ANTHROPIC_MODEL` · Wert: `claude-sonnet-5-5`
     (schneller/günstiger: `claude-haiku-5-5`; genauer: `claude-opus-5-5`)
3. **Skripteigenschaften speichern**. (Modell/Schlüssel werden live gelesen –
   bei reinen Eigenschafts-Änderungen kein Redeploy nötig.)

## 3 — Code bereitstellen

Weil der Code sich geändert hat (Gemini → Claude), ist **ein** Deploy nötig:

1. Neue `code.gs` komplett in den Editor einfügen → **💾 speichern**.
2. **Bereitstellen → NEUE Bereitstellung** → Typ **Web-App** →
   **Ausführen als: Ich** · **Zugriff: Jeder** → **Bereitstellen**.
   (Beim ersten Mal ggf. Zugriff autorisieren.)
3. Die **neue `/exec`-URL** kopieren → in der App unter **Einstellungen →
   Scanner-Adresse** eintragen (alte ersetzen).

**Verify:** Öffne die `/exec`-URL im Browser. Es muss
`{"ok":true,"backend":"claude","model":"claude-sonnet-5-5",…}` erscheinen –
dann läuft der neue Code.

---

## Nutzung

1. In der App oben **Plan-Monat** (und Jahr) einstellen – die KI liest nur den
   Tag, den Monat gibst du vor (steht nicht im Screenshot).
2. **Dienstplan scannen / hochladen** → Foto, Screenshot oder PDF.
3. **Gelbe Zeilen** prüfen (ZBV, unbekannte Versorgung, Wochentag-Hinweis).
   Datum, Zeit, Dienstart und Versorgung sind je Zeile änderbar.

## Wenn etwas klemmt

- **„ANTHROPIC_KEY fehlt"** → Schritt 2.
- **„Claude-Fehler 401/403"** → Schlüssel falsch/ohne Guthaben.
- **„Claude-Fehler 404 model…"** → `ANTHROPIC_MODEL` auf einen gültigen Namen
  setzen (z. B. `claude-haiku-5-5`) – live, ohne Redeploy.
- **Verify zeigt noch alten Stand** → neue Bereitstellung nicht durchgelaufen;
  Schritt 3 wiederholen (immer „Neue Bereitstellung").
