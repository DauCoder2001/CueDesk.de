// Web-Adresse eines Vereins (www.cuedesk.de/<web-adresse>).
//
// Eigene Vereinsseiten gibt es nicht, deshalb landet eine solche Adresse auf
// der Fehlerseite. Hat ein Verein sie in CueDesk, steht dort statt "Diese Seite
// gibt es nicht" ein Hinweis auf den Verein. Gesperrte Vereine und Test-Vereine
// zaehlen nicht. Ohne Treffer oder ohne Verbindung bleibt die Fehlerseite.
//
// Der Schluessel ist der oeffentliche der App (steht auch in app.cuedesk.de);
// was er lesen darf, regeln die Zugriffsregeln der Datenbank.
(() => {
  const DATENBANK = "https://dfagdegjsedeahktklul.supabase.co/rest/v1/vereine";
  const SCHLUESSEL = "sb_publishable_R2hrwo9UeS7BWFYjWPoByQ_-DV98UVE";
  const HOECHSTENS_MS = 4000;

  const adresse = location.pathname.replace(/^\/+|\/+$/g, "").toLowerCase();
  const kopf = document.querySelector("[data-fehlerseite]");
  if (!kopf || !/^[a-z0-9-]{2,30}$/.test(adresse)) return;

  // Nur Webadressen, sonst kein Knopf. Eingetragen wird oft ohne "https://".
  const homepage = (text) => {
    const t = (text || "").trim();
    if (!t) return null;
    try {
      return new URL(/^https?:\/\//i.test(t) ? t : "https://" + t).href;
    } catch {
      return null;
    }
  };

  const zeigen = (verein) => {
    document.title = verein.name + " · CueDesk";
    kopf.querySelector(".dachzeile").textContent = "Verein bei CueDesk";
    kopf.querySelector("h1").textContent = verein.name;
    kopf.querySelector("p").textContent = "Dieser Verein nutzt CueDesk, stellt hier aber keine eigenen Inhalte bereit.";
    const ziel = homepage(verein.homepage);
    if (!ziel) return;
    const knopf = kopf.querySelector(".knopfreihe .knopf");
    knopf.textContent = "Zur Homepage des Vereins";
    knopf.href = ziel;
    knopf.rel = "noopener nofollow";
  };

  // Bis zur Antwort nichts zeigen, sonst blitzt erst die Fehlermeldung auf
  kopf.style.visibility = "hidden";
  const abbruch = new AbortController();
  const uhr = setTimeout(() => abbruch.abort(), HOECHSTENS_MS);
  fetch(DATENBANK + "?select=name,homepage&aktiv=eq.true&ist_test=eq.false&limit=1&slug=eq." + adresse, {
    headers: { apikey: SCHLUESSEL },
    signal: abbruch.signal
  })
    .then((antwort) => (antwort.ok ? antwort.json() : []))
    .then((liste) => {
      if (liste[0]) zeigen(liste[0]);
    })
    .catch(() => {})
    .finally(() => {
      clearTimeout(uhr);
      kopf.style.visibility = "";
    });
})();
