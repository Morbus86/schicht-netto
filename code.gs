/**
 * Schicht-Netto – Dienstplan-Scanner (Proxy für Anthropic Claude)
 * ===============================================================
 * Nimmt ein Foto/Screenshot/PDF deines Dienstplans entgegen, schickt es an
 * Claude (Anthropic API) und gibt die erkannten Schichten als JSON zurück.
 * Der API-Schlüssel bleibt hier geheim (Skripteigenschaften) – nie im Browser.
 *
 * EINRICHTUNG:
 *  1. Anthropic-API-Schlüssel (hast du schon aus der Kalender-App, oder neu:
 *     console.anthropic.com -> API Keys). Beginnt mit "sk-ant-...".
 *  2. Projekteinstellungen -> Skripteigenschaften:
 *       ANTHROPIC_KEY   = dein Schlüssel
 *       ANTHROPIC_MODEL = (optional) z.B. claude-sonnet-5-5  [Standard unten]
 *  3. Bereitstellen -> NEUE Bereitstellung -> Web-App -> Ausführen als: Ich,
 *     Zugriff: Jeder. Die /exec-URL in die App (Einstellungen) eintragen.
 */

var DEFAULT_MODEL = 'claude-sonnet-5-5'; // schneller/günstiger: claude-haiku-5-5 ; genauer: claude-opus-5-5

function getModel() {
  return PropertiesService.getScriptProperties().getProperty('ANTHROPIC_MODEL') || DEFAULT_MODEL;
}

// Beim Öffnen der /exec-URL: zeigt Backend + Modell. Steht hier "claude",
// läuft der neue Code. Fehlt es, ist noch eine alte Version deployt.
function doGet() {
  return out({ ok: true, backend: 'claude', model: getModel(),
    info: 'Schicht-Netto-Scanner (Claude) laeuft. POST ein Bild.' });
}

function doPost(e) {
  try {
    var key = PropertiesService.getScriptProperties().getProperty('ANTHROPIC_KEY');
    if (!key) return out({ error: 'ANTHROPIC_KEY fehlt in den Skripteigenschaften.' });

    var body = JSON.parse(e.postData.contents);
    if (!body.image) return out({ error: 'Kein Bild empfangen.' });
    var mime = body.mime || 'image/jpeg';
    var isPdf = mime.indexOf('pdf') >= 0;
    var mediaBlock = isPdf
      ? { type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: body.image } }
      : { type: 'image',    source: { type: 'base64', media_type: mime,              data: body.image } };

    var prompt =
      'Du liest einen deutschen Pflege-Dienstplan (Screenshot aus "alphadesk/Connect").\n' +
      'Gib AUSSCHLIESSLICH ein JSON-Objekt {"rows":[...]} zurueck, ohne Erklaerung, ohne Markdown.\n' +
      'Je GEARBEITETER Zeile ein Objekt mit:\n' +
      '  day     : Tag des Monats als Zahl (Spalte ganz links, z.B. 18)\n' +
      '  weekday : Wochentag-Kuerzel wie angezeigt (So,Mo,Di,Mi,Do,Fr,Sa) oder ""\n' +
      '  code    : Kurzcode wie im Plan (z.B. F8,S8,T4,F4,ZBV)\n' +
      '  typ     : einer von F,S,T,N,ZBV (F=Frueh,S=Spaet,T=Tag,N=Nacht). "2h bei 12 Stunden" -> "2h".\n' +
      '  beginn  : Startzeit "HH:MM" (Spalte Beginn-Ende)\n' +
      '  ende    : Endzeit "HH:MM"\n' +
      '  pauseMin: Pause in Minuten (Spalte Pause; "00:30"->30, leer->0)\n' +
      '  patient : Name NACH dem ">" (z.B. Winter, Lechleiter); sonst "".\n' +
      'Den Monat NICHT raten oder ausgeben - nur den Tag (day).\n' +
      'IGNORIERE: Urlaub(U), Frei(X), Wunschfrei(WX), Information(i/I) und Zeilen mit Arbeitszeit 00:00.\n' +
      'ZBV ("zur besonderen Verwendung") immer mitnehmen. Mehrere Zeilen am selben Tag (z.B. ZBV + Spaet, oder Tag + 2h): alle ausgeben.';

    var payload = {
      model: getModel(),
      max_tokens: 3000,
      messages: [{ role: 'user', content: [ mediaBlock, { type: 'text', text: prompt } ] }]
    };

    var res = UrlFetchApp.fetch('https://api.anthropic.com/v1/messages', {
      method: 'post',
      contentType: 'application/json',
      headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01' },
      payload: JSON.stringify(payload),
      muteHttpExceptions: true
    });

    var code = res.getResponseCode();
    if (code !== 200) return out({ error: 'Claude-Fehler ' + code + ': ' + res.getContentText().slice(0, 300) });

    var j = JSON.parse(res.getContentText());
    var text = '';
    try { text = j.content[0].text; } catch (x) { return out({ error: 'Leere Antwort von Claude.' }); }
    text = text.replace(/```json/gi, '').replace(/```/g, '').trim();

    var parsed;
    try { parsed = JSON.parse(text); }
    catch (x) { var m = text.match(/\{[\s\S]*\}/); if (m) parsed = JSON.parse(m[0]); else return out({ error: 'Antwort nicht als JSON lesbar.' }); }
    return out({ rows: parsed.rows || parsed.shifts || [] });
  } catch (err) {
    return out({ error: 'Serverfehler: ' + err.message });
  }
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
