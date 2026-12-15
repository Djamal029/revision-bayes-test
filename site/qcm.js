/* Moteur de QCM : entraînement, examen chronométré, parcours de la banque.
   Données : window.QCM = { id, title, titleHtml, lede, topics:[{id,label}], questions:[...] }
   Question : { id, topic, level (1|2|3), type ('mcq'|'multi'|'tf'|'code'|'interp'|'num'),
                q, code?, out?, options?, answer, tol?, unit?, expl, ex?, trap?, src? } */
(function () {
  "use strict";
  const D = window.QCM;
  const LV = { 1: "Faible", 2: "Moyen", 3: "Avancé" };
  const TY = { mcq: "QCM", multi: "Plusieurs réponses", tf: "Vrai / faux", code: "Code à compléter", interp: "Interprétation", num: "Calcul" };
  const KEY = "qcm:" + D.id + ":";
  const $ = (s, r) => (r || document).querySelector(s);
  const app = $("#app");

  function load(k, d) { try { const v = localStorage.getItem(KEY + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch (e) {} }
  let hist = load("hist", {});   // id -> {n, ok, last}
  let flags = load("flags", {}); // id -> true

  D.questions.forEach(q => { if (q.type === "tf") { q.options = ["Vrai", "Faux"]; } });
  const topicLabel = id => (D.topics.find(t => t.id === id) || { label: id }).label;

  function math(el) {
    if (window.renderMathInElement) {
      renderMathInElement(el, {
        delimiters: [{ left: "$$", right: "$$", display: true }, { left: "$", right: "$", display: false }],
        throwOnError: false, ignoredTags: ["script", "noscript", "style", "textarea", "pre", "code"]
      });
    }
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
  function codeHtml(src) { return esc(src).replace(/___(\d*)/g, (m, n) => '<span class="blank">' + (n ? "(" + n + ")" : "____") + "</span>"); }
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function isMulti(q) { return q.type === "multi" || Array.isArray(q.answer); }
  function correctSet(q) { return isMulti(q) ? q.answer.slice().sort() : [q.answer]; }

  /* ---------- état de la configuration ---------- */
  const cfg = load("cfg", { levels: [1, 2, 3], topics: D.topics.map(t => t.id), types: Object.keys(TY), only: "all", size: 20, mode: "train" });
  cfg.topics = cfg.topics.filter(t => D.topics.some(x => x.id === t));
  if (!cfg.topics.length) cfg.topics = D.topics.map(t => t.id);

  function pool() {
    return D.questions.filter(q => cfg.levels.includes(q.level) && cfg.topics.includes(q.topic) && cfg.types.includes(q.type) && (
      cfg.only === "all" ||
      (cfg.only === "new" && !hist[q.id]) ||
      (cfg.only === "wrong" && hist[q.id] && !hist[q.id].last) ||
      (cfg.only === "flag" && flags[q.id])));
  }

  /* ---------- écran d'accueil ---------- */
  function home() {
    const total = D.questions.length;
    const done = D.questions.filter(q => hist[q.id]).length;
    const okc = D.questions.filter(q => hist[q.id] && hist[q.id].last).length;
    const byL = l => D.questions.filter(q => q.level === l).length;
    const chip = (group, val, label, n, dot) => {
      const on = Array.isArray(cfg[group]) ? cfg[group].includes(val) : cfg[group] === val;
      return `<button class="chip" data-g="${group}" data-v="${esc(val)}" aria-pressed="${on}">${dot ? `<span class="dot l${val}"></span>` : ""}${label}${n != null ? `<span class="n">${n}</span>` : ""}</button>`;
    };
    app.innerHTML = `
      <header class="top"><div class="wrap">
        <div class="crumbs"><a href="./">Révisions</a> / ${esc(D.short || D.title)}</div>
        <h1>${D.titleHtml || esc(D.title)}</h1>
        <p class="lede">${D.lede || ""}</p>
        <div class="bank-stats">
          <div><b>${total}</b>questions</div>
          <div><b>${byL(1)} · ${byL(2)} · ${byL(3)}</b>faible · moyen · avancé</div>
          <div><b>${done}</b>déjà vues</div>
          <div><b>${done ? Math.round(100 * okc / done) : 0}%</b>réussies (dernier essai)</div>
        </div>
      </div></header>
      <main class="wrap setup">
        <div class="row"><div class="lab">Mode</div><div class="chips">
          ${chip("mode", "train", "Entraînement : correction après chaque question")}
          ${chip("mode", "exam", "Examen : chrono, correction à la fin")}
          ${chip("mode", "browse", "Parcourir la banque et les corrections")}
        </div></div>
        <div class="row"><div class="lab">Niveau</div><div class="chips">
          ${[1, 2, 3].map(l => chip("levels", l, LV[l], byL(l), true)).join("")}
        </div></div>
        <div class="row"><div class="lab">Thèmes</div><div class="chips">
          ${D.topics.map(t => chip("topics", t.id, esc(t.label), D.questions.filter(q => q.topic === t.id).length)).join("")}
          <button class="chip" data-all="topics">Tout / rien</button>
        </div></div>
        <div class="row"><div class="lab">Type</div><div class="chips">
          ${Object.keys(TY).filter(k => D.questions.some(q => q.type === k)).map(k => chip("types", k, TY[k], D.questions.filter(q => q.type === k).length)).join("")}
        </div></div>
        <div class="row"><div class="lab">Questions</div><div class="chips">
          ${chip("only", "all", "Toutes")}${chip("only", "new", "Jamais vues")}${chip("only", "wrong", "Ratées au dernier essai")}${chip("only", "flag", "Marquées")}
        </div></div>
        <div class="row"><div class="lab">Nombre</div><div class="chips">
          ${[10, 20, 40, 0].map(n => chip("size", n, n ? String(n) : "Toutes")).join("")}
        </div></div>
        <div class="actions">
          <button class="btn" id="go"></button>
          <button class="btn ghost" id="reset">Effacer ma progression</button>
          <span class="hint" id="pc"></span>
        </div>
      </main>`;
    const refresh = () => {
      const n = pool().length;
      const k = cfg.size ? Math.min(cfg.size, n) : n;
      $("#pc").textContent = n + " questions correspondent aux filtres";
      $("#go").textContent = cfg.mode === "browse" ? "Parcourir " + n + " questions" : "Commencer (" + k + " questions)";
      $("#go").disabled = !n;
    };
    app.querySelectorAll(".chip[data-g]").forEach(b => b.addEventListener("click", () => {
      const g = b.dataset.g; let v = b.dataset.v;
      if (g === "levels" || g === "size") v = Number(v);
      if (Array.isArray(cfg[g])) {
        cfg[g] = cfg[g].includes(v) ? cfg[g].filter(x => x !== v) : cfg[g].concat([v]);
        b.setAttribute("aria-pressed", cfg[g].includes(v));
      } else {
        cfg[g] = v;
        app.querySelectorAll(`.chip[data-g="${g}"]`).forEach(x => x.setAttribute("aria-pressed", x.dataset.v === String(v)));
      }
      save("cfg", cfg); refresh();
    }));
    $('[data-all="topics"]').addEventListener("click", () => {
      cfg.topics = cfg.topics.length === D.topics.length ? [] : D.topics.map(t => t.id);
      save("cfg", cfg); home();
    });
    $("#reset").addEventListener("click", () => {
      if (confirm("Effacer l'historique des réponses et les questions marquées ?")) { hist = {}; flags = {}; save("hist", hist); save("flags", flags); home(); }
    });
    $("#go").addEventListener("click", () => {
      const p = pool();
      if (cfg.mode === "browse") return browse(p);
      let list = shuffle(p);
      list.sort((a, b) => a.level - b.level);       // du plus facile au plus dur
      if (cfg.size) list = list.slice(0, cfg.size);
      list = shuffle(list).sort((a, b) => a.level - b.level);
      start(list);
    });
    refresh();
    window.scrollTo(0, 0);
  }

  /* ---------- session ---------- */
  let S = null;
  function start(list) {
    S = { list, i: 0, res: [], answers: [], mode: cfg.mode, t0: Date.now(), timer: null };
    if (S.mode === "exam") { S.timer = setInterval(tick, 1000); }
    show();
  }
  function tick() { const el = $(".timer"); if (!el) return; const s = Math.floor((Date.now() - S.t0) / 1000); el.textContent = String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); }

  function barHtml() {
    const segs = S.list.map((q, k) => {
      const r = S.res[k];
      const cls = k === S.i ? "cur" : r == null ? "" : S.mode === "exam" ? "cur" : r ? "ok" : "ko";
      return `<i class="${cls}" style="flex:1;margin-right:1px"></i>`;
    }).join("");
    return `<div class="bar"><div class="wrap">
      <span class="count">${S.i + 1} / ${S.list.length}</span>
      <div class="track">${segs}</div>
      ${S.mode === "exam" ? '<span class="timer">00:00</span>' : ""}
      <button class="quit" id="quit">Quitter</button></div></div>`;
  }

  function qBody(q) {
    let h = `<div class="meta"><span class="lvl${q.level}">${LV[q.level]}</span><span>${esc(topicLabel(q.topic))}</span><span>${TY[q.type]}</span></div>
      <div class="stem">${q.q}</div>`;
    if (isMulti(q)) h += `<div class="multi-hint">Plusieurs réponses possibles : cochez toutes les bonnes.</div>`;
    if (q.code) h += `<div class="lab-small">Code</div><pre class="code">${codeHtml(q.code)}</pre>`;
    if (q.out) h += `<div class="lab-small">Sortie</div><pre class="out">${esc(q.out)}</pre>`;
    return h;
  }
  function optsHtml(q, order) {
    if (q.type === "num") return `<div class="numin"><input id="num" inputmode="decimal" autocomplete="off" placeholder="Votre réponse" aria-label="Votre réponse">${q.unit ? `<span class="unit">${q.unit}</span>` : ""}</div><div class="hint">Virgule ou point acceptés. Tolérance : ${q.tol != null ? "± " + q.tol : "valeur exacte"}.</div>`;
    return `<ul class="opts" role="listbox" aria-multiselectable="${isMulti(q)}">` + order.map((oi, k) =>
      `<li class="opt" data-i="${oi}" role="option" aria-selected="false" tabindex="0"><span class="k">${"ABCDEFG"[k]}</span><span class="t">${q.options[oi]}</span><span class="mk"></span></li>`).join("") + "</ul>";
  }

  function show() {
    const q = S.list[S.i];
    const order = (q.type === "tf" || q.keep) ? q.options.map((_, i) => i) : (q.options ? shuffle(q.options.map((_, i) => i)) : []);
    S.order = order; S.sel = []; S.locked = false;
    app.innerHTML = barHtml() + `<main class="wrap q">${qBody(q)}${optsHtml(q, order)}
      <div class="qactions">
        <button class="btn" id="val" disabled>Valider</button>
        <button class="flag" id="flag" aria-pressed="${!!flags[q.id]}">Marquer</button>
        <span class="keys">A-E : choisir · Entrée : valider / suivant</span>
      </div><div id="corr"></div></main>`;
    math(app);
    $("#quit").addEventListener("click", () => { if (confirm("Quitter la session ?")) end(true); });
    $("#flag").addEventListener("click", e => { flags[q.id] = !flags[q.id]; if (!flags[q.id]) delete flags[q.id]; save("flags", flags); e.currentTarget.setAttribute("aria-pressed", !!flags[q.id]); });
    const val = $("#val");
    if (q.type === "num") {
      const inp = $("#num"); inp.focus();
      inp.addEventListener("input", () => { val.disabled = !inp.value.trim(); });
    } else {
      app.querySelectorAll(".opt").forEach(li => {
        const pick = () => {
          if (S.locked) return;
          const i = Number(li.dataset.i);
          if (isMulti(q)) S.sel = S.sel.includes(i) ? S.sel.filter(x => x !== i) : S.sel.concat([i]);
          else S.sel = [i];
          app.querySelectorAll(".opt").forEach(x => { const on = S.sel.includes(Number(x.dataset.i)); x.classList.toggle("sel", on); x.setAttribute("aria-selected", on); });
          val.disabled = !S.sel.length;
        };
        li.addEventListener("click", pick);
        li.addEventListener("keydown", e => { if (e.key === " ") { e.preventDefault(); pick(); } });
      });
    }
    val.addEventListener("click", () => S.locked ? next() : validate());
    window.scrollTo(0, 0);
    if (S.mode === "exam") tick();
  }

  function grade(q) {
    if (q.type === "num") {
      const raw = ($("#num").value || "").replace(",", ".").replace(/\s/g, "");
      const v = Number(raw); S.sel = [raw];
      return isFinite(v) && Math.abs(v - q.answer) <= (q.tol != null ? q.tol : 1e-9);
    }
    const a = S.sel.slice().sort(), c = correctSet(q);
    return a.length === c.length && a.every((x, k) => x === c[k]);
  }

  function record(q, ok) {
    const h = hist[q.id] || { n: 0, ok: 0 };
    h.n++; if (ok) h.ok++; h.last = ok; hist[q.id] = h; save("hist", hist);
  }

  function validate() {
    const q = S.list[S.i];
    const ok = grade(q);
    S.res[S.i] = ok; S.answers[S.i] = S.sel.slice(); record(q, ok);
    if (S.mode === "exam") { next(); return; }
    S.locked = true;
    paint(q, app, S.sel, ok);
    $("#corr").innerHTML = corrHtml(q, ok);
    math($("#corr"));
    $("#val").textContent = S.i + 1 < S.list.length ? "Question suivante" : "Voir le bilan";
    $("#val").disabled = false; $("#val").focus();
  }

  function paint(q, root, sel, ok) {
    if (q.type === "num") { const inp = root.querySelector("#num"); if (inp) { inp.classList.add(ok ? "ok" : "ko"); inp.disabled = true; } return; }
    root.querySelector(".opts").classList.add("locked");
    const c = correctSet(q);
    root.querySelectorAll(".opt").forEach(li => {
      const i = Number(li.dataset.i), mk = li.querySelector(".mk");
      li.classList.remove("sel");
      if (c.includes(i) && sel.includes(i)) { li.classList.add("ok"); mk.textContent = "✓"; }
      else if (c.includes(i)) { li.classList.add(isMulti(q) ? "missed" : "ok"); mk.textContent = "✓"; }
      else if (sel.includes(i)) { li.classList.add("ko"); mk.textContent = "✗"; }
    });
  }

  function answerText(q) {
    if (q.type === "num") return "Réponse attendue : " + q.answer + (q.unit ? " " + q.unit : "") + (q.tol ? " (± " + q.tol + ")" : "");
    return "Bonne réponse : " + correctSet(q).map(i => q.options[i].replace(/<[^>]+>/g, "")).join(" ; ");
  }
  function corrHtml(q, ok, quiet) {
    return `<section class="corr">
      ${quiet ? "" : `<p class="verdict ${ok ? "ok" : "ko"}">${ok ? "Juste." : "Pas tout à fait."}</p>`}
      <div class="answer-line">${esc(answerText(q))}</div>
      <h4>Explication</h4><div class="expl">${q.expl}</div>
      ${q.ex ? `<h4>Exemple</h4><div class="example">${q.ex}</div>` : ""}
      ${q.trap ? `<div class="trap"><b>Piège :</b> ${q.trap}</div>` : ""}
      ${q.src ? `<div class="src">Source : ${esc(q.src)}</div>` : ""}
    </section>`;
  }

  function next() { if (S.i + 1 < S.list.length) { S.i++; show(); } else end(false); }

  /* ---------- bilan ---------- */
  function end(quit) {
    if (S.timer) clearInterval(S.timer);
    const n = S.res.filter(r => r != null).length;
    if (!n) return home();
    const okc = S.res.filter(r => r).length;
    const secs = Math.round((Date.now() - S.t0) / 1000);
    const agg = (key, lab) => {
      const m = {};
      S.list.forEach((q, k) => { if (S.res[k] == null) return; const g = key(q); m[g] = m[g] || [0, 0]; m[g][1]++; if (S.res[k]) m[g][0]++; });
      return Object.keys(m).map(g => `<tr><td>${esc(lab(g))}</td><td><div class="meter"><i style="width:${100 * m[g][0] / m[g][1]}%"></i></div></td><td class="num">${m[g][0]} / ${m[g][1]}</td></tr>`).join("");
    };
    const wrong = S.list.map((q, k) => ({ q, k })).filter(x => S.res[x.k] === false);
    app.innerHTML = `<main class="wrap res">
      <div class="crumbs"><a href="./">Révisions</a> / ${esc(D.short || D.title)} / bilan</div>
      <p class="score">${okc}<small> / ${n}</small></p>
      <p class="lede">${Math.round(100 * okc / n)} % de bonnes réponses${S.mode === "exam" ? ", en " + Math.floor(secs / 60) + " min " + (secs % 60) + " s" : ""}${quit ? " (session interrompue)" : ""}.</p>
      <table><thead><tr><th>Par niveau</th><th></th><th></th></tr></thead><tbody>${agg(q => q.level, g => LV[g])}</tbody></table>
      <table><thead><tr><th>Par thème</th><th></th><th></th></tr></thead><tbody>${agg(q => q.topic, topicLabel)}</tbody></table>
      <div class="actions">
        <button class="btn" id="again">Refaire une session</button>
        ${wrong.length ? `<button class="btn ghost" id="redo">Refaire mes ${wrong.length} erreurs</button>` : ""}
      </div>
      ${S.mode === "exam" || wrong.length ? `<h2 style="font:400 34px/1.1 var(--serif);margin:40px 0 6px">${S.mode === "exam" ? "Correction" : "Mes erreurs"}</h2>` : ""}
      <div id="rev"></div></main>`;
    const items = (S.mode === "exam" ? S.list.map((q, k) => ({ q, k })).filter(x => S.res[x.k] != null) : wrong);
    $("#rev").innerHTML = items.map(({ q, k }) => `<details class="review-item" ${S.res[k] ? "" : "open"}>
      <summary><div class="meta"><span class="${S.res[k] ? "lvl1" : "lvl3"}">${S.res[k] ? "Juste" : "Faux"}</span><span>${LV[q.level]}</span><span>${esc(topicLabel(q.topic))}</span></div><div class="rstem">${q.q}</div></summary>
      <div class="rv" data-k="${k}">${q.code ? `<pre class="code">${codeHtml(q.code)}</pre>` : ""}${q.out ? `<pre class="out">${esc(q.out)}</pre>` : ""}${optsHtml(q, q.options ? q.options.map((_, i) => i) : [])}${corrHtml(q, S.res[k], true)}</div></details>`).join("");
    app.querySelectorAll(".rv").forEach(div => {
      const k = Number(div.dataset.k), q = S.list[k];
      if (q.type === "num") { const inp = div.querySelector("#num"); inp.value = S.answers[k][0] || ""; inp.removeAttribute("id"); inp.classList.add(S.res[k] ? "ok" : "ko"); inp.disabled = true; }
      else paint(q, div, S.answers[k] || [], S.res[k]);
    });
    math(app);
    $("#again").addEventListener("click", home);
    const r = $("#redo"); if (r) r.addEventListener("click", () => start(wrong.map(x => x.q)));
    window.scrollTo(0, 0);
  }

  /* ---------- parcourir ---------- */
  function browse(p) {
    app.innerHTML = `<main class="wrap browse res">
      <div class="crumbs"><a href="./">Révisions</a> / <a href="#" id="back">${esc(D.short || D.title)}</a> / banque</div>
      <h1 style="font-size:clamp(34px,5vw,54px)">La banque, <em>corrigée</em></h1>
      <input class="search" id="s" placeholder="Chercher un mot (prior, Gibbs, générateur, Poisson…)" aria-label="Chercher">
      <div id="list">${p.map(q => `<details class="review-item" data-txt="${esc((q.q + " " + (q.code || "") + " " + q.expl).replace(/<[^>]+>/g, " ").toLowerCase())}">
        <summary><div class="meta"><span class="lvl${q.level}">${LV[q.level]}</span><span>${esc(topicLabel(q.topic))}</span><span>${TY[q.type]}</span>${flags[q.id] ? "<span>Marquée</span>" : ""}</div><div class="rstem">${q.q}</div></summary>
        <div class="rv" data-id="${q.id}"></div></details>`).join("")}</div></main>`;
    $("#back").addEventListener("click", e => { e.preventDefault(); home(); });
    app.querySelectorAll("details").forEach(d => d.addEventListener("toggle", () => {
      const div = d.querySelector(".rv");
      if (!d.open || div.dataset.done) return;
      const q = D.questions.find(x => x.id === div.dataset.id);
      div.innerHTML = (q.code ? `<pre class="code">${codeHtml(q.code)}</pre>` : "") + (q.out ? `<pre class="out">${esc(q.out)}</pre>` : "") + optsHtml(q, q.options ? q.options.map((_, i) => i) : []) + corrHtml(q, true, true);
      if (q.type === "num") { const inp = div.querySelector("#num"); inp.removeAttribute("id"); inp.value = q.answer; inp.disabled = true; inp.classList.add("ok"); }
      else paint(q, div, correctSet(q), true);
      div.dataset.done = 1; math(div);
    }));
    $("#s").addEventListener("input", e => {
      const w = e.target.value.trim().toLowerCase();
      app.querySelectorAll("#list details").forEach(d => d.classList.toggle("hidden", !!w && !d.dataset.txt.includes(w)));
    });
    math(app);
    window.scrollTo(0, 0);
  }

  /* ---------- clavier ---------- */
  document.addEventListener("keydown", e => {
    if (!S || !$("#val") || e.target.tagName === "INPUT" && e.key !== "Enter") return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Enter") { const v = $("#val"); if (!v.disabled) { e.preventDefault(); v.click(); } return; }
    const k = "abcdefg".indexOf(e.key.toLowerCase());
    if (k >= 0 && !S.locked) { const li = app.querySelectorAll(".opt")[k]; if (li) li.click(); }
  });

  home();
})();
