/**
 * Schicht-Netto – Dienstplan-Scanner (Proxy für Google Gemini)
 * =============================================================
 * Dieses Apps Script nimmt ein Foto deines Dienstplans entgegen, schickt es
 * an Gemini, und gibt die erkannten Schichten als JSON zurück.
 * Der API-Schlüssel bleibt hier geheim (Script Properties) – nie im Browser.
 *
 * EINRICHTUNG (Details in SETUP.md):
 *  1. Gemini-API-Schlüssel holen: https://aistudio.google.com/apikey
 *  2. Projekteinstellungen → Skripteigenschaften → GEMINI_KEY = dein Schlüssel
 *  3. Bereitstellen → Web-App → Ausführen als: ich, Zugriff: Jeder
 *  4. Die /exec-URL in die App (Einstellungen → Scanner-Adresse) eintragen
 */

var MODEL = 'gemini-2.0-flash'; // falls Fehler: 'gemini-1.5-flash' probieren

function doGet() {
  return ContentService.createTextOutput(
    JSON.stringify({ ok: true, info: 'Schicht-Netto-Scanner laeuft. POST ein Bild.' })
  ).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    var key = PropertiesService.getScriptProperties().getProperty('GEMINI_KEY');
    if (!key) return out({ error: 'GEMINI_KEY fehlt in den Skripteigenschaften.' });

    var body = JSON.parse(e.postData.contents);
    if (!body.image) return out({ error: 'Kein Bild empfangen.' });

    var prompt =
      'Du liest einen deutschen Pflege-Dienstplan (Screenshot aus der App "alphadesk/Connect").\n' +
      'Gib AUSSCHLIESSLICH ein JSON-Objekt {"rows":[...]} zurueck, keine Erklaerung, kein Markdown.\n' +
      'Je GEARBEITETER Zeile ein Objekt mit:\n' +
      '  date   : Tag wie angezeigt, Format "TT.MM." (z.B. "18.11.")\n' +
      '  code   : der Kurzcode wie im Plan (z.B. "F8","S8","T4","F4","N8","ZBV")\n' +
      '  typ    : einer von "F","S","T","N","ZBV" (F=Frueh, S=Spaet, T=Tag, N=Nacht). "2h bei 12 Stunden" -> "2h".\n' +
      '  beginn : Startzeit als "HH:MM" (Spalte Beginn-Ende)\n' +
      '  ende   : Endzeit als "HH:MM"\n' +
      '  pauseMin: Pause in Minuten (Spalte Pause; "00:30" -> 30, leer -> 0)\n' +
      '  patient: der Name NACH dem ">" (z.B. "Winter","Lechleiter"); wenn keiner, "".\n' +
      'IGNORIERE komplett: Urlaub (U), Frei (X), Wunschfrei (WX), Information (i/I) und jede Zeile mit Arbeitszeit 00:00.\n' +
      'ZBV ("zur besonderen Verwendung") IMMER mitnehmen, patient wenn erkennbar.\n' +
      'Wenn derselbe Tag mehrere Zeilen hat (z.B. ZBV + Spaet, oder Tag + 2h), gib beide aus.';

    var payload = {
      contents: [{
        parts: [
          { text: prompt },
          { inline_data: { mime_type: body.mime || 'image/jpeg', data: body.image } }
        ]
      }],
      generationConfig: { temperature: 0, response_mime_type: 'application/json' }
    };

    var url = 'https://generativelanguage.googleapis.com/v1beta/models/' + MODEL + ':generateContent?key=' + key;
    var res = UrlFetchApp.fetch(url, {
      method: 'post',
      contentType: 'application/json',
      payload: JSON.stringify(payload),
      muteHttpExceptions: true
    });

    var code = res.getResponseCode();
    if (code !== 200) return out({ error: 'Gemini-Fehler ' + code + ': ' + res.getContentText().slice(0, 300) });

    var j = JSON.parse(res.getContentText());
    var text = '';
    try { text = j.candidates[0].content.parts[0].text; } catch (x) { return out({ error: 'Leere Antwort von Gemini.' }); }
    text = text.replace(/```json/gi, '').replace(/```/g, '').trim();

    var parsed;
    try { parsed = JSON.parse(text); } catch (x) {
      var m = text.match(/\{[\s\S]*\}/);
      if (m) { parsed = JSON.parse(m[0]); } else return out({ error: 'Antwort nicht als JSON lesbar.' });
    }
    return out({ rows: parsed.rows || parsed.shifts || [] });
  } catch (err) {
    return out({ error: 'Serverfehler: ' + err.message });
  }
}

function out(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
