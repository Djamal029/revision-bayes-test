/* Le lien expire le 16 décembre 2026 à 14:00, heure de Paris (13:00 UTC). */
(function () {
  if (Date.now() < Date.UTC(2026, 11, 15, 16, 2, 0)) return;
  document.documentElement.innerHTML = '<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Lien expiré</title></head>' +
    '<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#0d0f0c;color:#ecefe6;font:16px/1.6 system-ui,sans-serif">' +
    '<p style="max-width:40ch;padding:24px">Ce lien de révision a expiré le 16 décembre 2026 à 14 h.</p></body>';
})();
