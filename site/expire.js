/* Le lien expire le 15 décembre à 17 h 14 (test) (heure de Paris). La page bascule seule à l'heure pile, sans rechargement. */
(function () {
  var DL = Date.UTC(2026, 11, 15, 16, 14, 0);
  var MSG = "Ce lien de révision a expiré le 15 décembre à 17 h 14 (test).";
  var done = false;
  function expire() {
    if (done) return; done = true;
    document.documentElement.innerHTML = '<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Lien expiré</title></head>' +
      '<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#0d0f0c;color:#ecefe6;font:16px/1.6 system-ui,sans-serif">' +
      '<p style="max-width:40ch;padding:24px">' + MSG + '</p></body>';
    try { localStorage.clear(); } catch (e) {}
  }
  function check() { if (Date.now() >= DL) expire(); }
  check();
  if (done) return;
  var left = DL - Date.now();
  if (left < 2147483647) setTimeout(check, left + 200);
  setInterval(check, 15000);
  document.addEventListener("visibilitychange", check);
  window.addEventListener("focus", check);
  window.addEventListener("pageshow", check);
})();
