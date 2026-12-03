/* Actividad «Aprendamos palabras en nasa yuwe» · Módulo 1
   Sin librerías ni servidor. Las palabras vienen del bloque JSON de la página (#palabras). */
(function () {
  "use strict";
  var DATA = JSON.parse(document.getElementById("palabras").textContent);
  var BY_ID = {};
  DATA.forEach(function (p) { BY_ID[p.id] = p; });
  var NUMS = DATA.filter(function (p) { return p.tipo === "numero"; });
  var CLIMA = DATA.filter(function (p) { return p.tipo === "clima"; });
  var FUENTE = "Cartilla de gramática nasa (2011)";
  var root = document.getElementById("act");
  if (!root) return;

  /* ---------- utilidades ---------- */
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (html != null) e.innerHTML = html;
    return e;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function shuffle(arr) {
    var a = arr.slice(), i, j, t;
    for (i = a.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  // En desorden de verdad: nunca en el orden original de la lista
  function scramble(arr) {
    if (arr.length < 2) return arr.slice();
    var a, tries = 0;
    do { a = shuffle(arr); tries++; } while (tries < 20 && a.every(function (x, i) { return x === arr[i]; }));
    return a;
  }
  function cropHTML(p, alt) {
    var cls = p.tipo === "numero" ? "crop-num" : "crop-clima";
    return '<span class="crop ' + cls + '"><img src="' + p.img + '" width="804" height="1134" alt="' + esc(alt || "") + '" decoding="async"></span>';
  }
  function nasa(p) { return '<span class="nasa" lang="pbb">' + esc(p.nasa) + "</span>"; }
  function fbCard(p) {
    return '<span class="fb-card"><img src="' + p.img + '" alt="Tarjeta de Semilla Nasa: ' + esc(p.nasa) + ", " + esc(p.es) + '">' +
      "<span>" + nasa(p) + " = " + esc(p.es) + '<br><small>' + FUENTE + " · p. " + p.pag + "</small></span></span>";
  }

  /* ---------- puntajes para el cierre ---------- */
  var score = { mano: null, clima: null, memoria: null }; // se llenan al terminar cada juego
  var firstTry = {};  // id -> true/false (false si alguna ronda de esa palabra falló al primer intento)

  /* ---------- pasos ---------- */
  var STEPS = ["conoce", "mano", "clima", "memoria", "cierre"];
  var cur = 0;
  root.classList.add("js-steps");
  function show(i, focus) {
    cur = Math.max(0, Math.min(STEPS.length - 1, i));
    STEPS.forEach(function (k, n) {
      var sec = document.getElementById("paso-" + k);
      sec.hidden = n !== cur;
      var tab = document.getElementById("tab-" + k);
      if (n === cur) tab.setAttribute("aria-current", "step"); else tab.removeAttribute("aria-current");
    });
    $(".js-prev", root).disabled = cur === 0;
    var fwd = $(".js-fwd", root);
    fwd.disabled = cur === STEPS.length - 1;
    fwd.textContent = cur === STEPS.length - 2 ? "Ir al cierre" : "Siguiente";
    if (STEPS[cur] === "cierre") renderResults();
    if (focus && history.replaceState) history.replaceState(null, "", "#paso-" + STEPS[cur]);
    if (focus) {
      var h = $("#paso-" + STEPS[cur] + " h2");
      h.setAttribute("tabindex", "-1");
      h.focus({ preventScroll: true });
      var top = $(".steps-nav", root).getBoundingClientRect().top + window.pageYOffset - 70;
      window.scrollTo({ top: Math.max(0, top), behavior: "auto" });
    }
  }
  $$(".step-tab", root).forEach(function (b, n) { b.addEventListener("click", function () { show(n, true); }); });
  $(".js-prev", root).addEventListener("click", function () { show(cur - 1, true); });
  $(".js-fwd", root).addEventListener("click", function () { show(cur + 1, true); });

  /* ---------- 1. tarjetas que se voltean ---------- */
  function setFlip(b, on) {
    b.classList.toggle("is-flipped", on);
    b.setAttribute("aria-pressed", on ? "true" : "false");
    var p = BY_ID[b.getAttribute("data-id")];
    b.setAttribute("aria-label", on ? (p.nasa + ": " + p.es + ". " + FUENTE + ", página " + p.pag + ". Pulsa para ver el dibujo.") :
      ("Tarjeta " + (DATA.indexOf(p) + 1) + " de " + DATA.length + ", dibujo. Pulsa para ver la palabra."));
  }
  $$(".flip", root).forEach(function (b) {
    setFlip(b, false);
    b.addEventListener("click", function () { setFlip(b, !b.classList.contains("is-flipped")); });
  });
  var flipAll = $(".js-flipall", root);
  flipAll.addEventListener("click", function () {
    var on = flipAll.getAttribute("aria-pressed") !== "true";
    $$(".flip", root).forEach(function (b) { setFlip(b, on); });
    flipAll.setAttribute("aria-pressed", on ? "true" : "false");
    flipAll.textContent = on ? "Ver todos los dibujos" : "Voltear todas";
  });

  /* tarjeta completa */
  var dlg = document.getElementById("full-card");
  function openFull(p) {
    var img = document.getElementById("fc-img");
    img.src = p.img;
    img.alt = "Tarjeta de Semilla Nasa: " + p.nasa + ", " + p.es + ". " + FUENTE + ", página " + p.pag + ".";
    if (dlg && dlg.showModal) dlg.showModal(); else window.open(p.img, "_blank", "noopener");
  }
  $$(".js-full", root).forEach(function (b) {
    b.setAttribute("aria-label", "Ver la tarjeta completa " + (DATA.indexOf(BY_ID[b.getAttribute("data-id")]) + 1));
    b.addEventListener("click", function () { openFull(BY_ID[b.getAttribute("data-id")]); });
  });
  if (dlg) dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });

  /* ---------- motor de preguntas (juegos 2 y 3) ---------- */
  function quiz(cfg) {
    var box = document.getElementById(cfg.box);
    var prog = $(".g-progress", box), fb = $(".feedback", box);
    var next = $(".js-next", box), again = $(".js-restart", box);
    var rounds, i, wrong, right;
    function start() {
      rounds = cfg.rounds(); i = 0; right = 0;
      again.hidden = true;
      ask();
    }
    function ask() {
      wrong = 0;
      var r = rounds[i];
      if (cfg.onPhase) cfg.onPhase(r, i);
      prog.textContent = (cfg.label ? cfg.label(r) + " · " : "") + "Pregunta " + (i + 1) + " de " + rounds.length;
      fb.className = "feedback"; fb.innerHTML = "";
      cfg.render(r);
      $$(".opt", box).forEach(function (o) {
        o.addEventListener("click", function () { pick(o, r); });
      });
      next.hidden = true;
    }
    function pick(o, r) {
      if (o.disabled) return;
      var ok = o.getAttribute("data-k") === String(r.answer);
      if (ok) {
        o.classList.add("ok");
        o.insertAdjacentHTML("beforeend", '<span class="mark">Correcto</span>');
        $$(".opt", box).forEach(function (x) { x.disabled = true; });
        if (wrong === 0) right++;
        if (firstTry[r.p.id] !== false) firstTry[r.p.id] = wrong === 0;
        fb.className = "feedback ok";
        fb.innerHTML = (wrong === 0 ? "¡Muy bien! " : "¡Ahora sí! ") + cfg.okText(r) + fbCard(r.p);
        if (i < rounds.length - 1) { next.hidden = false; next.focus(); }
        else finish();
      } else {
        wrong++;
        firstTry[r.p.id] = false;
        o.classList.add("no"); o.disabled = true;
        o.insertAdjacentHTML("beforeend", '<span class="mark">No es</span>');
        fb.className = "feedback no";
        fb.innerHTML = "Todavía no. " + cfg.noText(o, r) + " Intenta otra vez.";
      }
    }
    function finish() {
      score[cfg.key] = { right: right, total: rounds.length };
      fb.insertAdjacentHTML("beforeend", '<p class="fb-end">Terminaste: ' + right + " de " + rounds.length + " a la primera.</p>");
      again.hidden = false; again.focus();
      markDone(cfg.key);
    }
    next.addEventListener("click", function () { i++; ask(); var f = $(".opt", box); if (f) f.focus(); });
    again.addEventListener("click", function () {
      cfg.reset && cfg.reset();
      start(); var f = $(".opt", box); if (f) f.focus();
    });
    return { start: start };
  }
  function markDone(k) { var t = document.getElementById("tab-" + k); if (t) t.classList.add("done"); }

  /* ---------- 2. Cuenta con la mano ---------- */
  var manoBox = document.getElementById("g-mano");
  var mano = quiz({
    box: "g-mano", key: "mano",
    reset: function () { NUMS.forEach(function (p) { delete firstTry[p.id]; }); },
    rounds: function () { return scramble(NUMS).map(function (p) { return { p: p, answer: p.n }; }); },
    render: function (r) {
      $("#mano-word").textContent = r.p.nasa;
      $("#mano-src").textContent = FUENTE + " · p. " + r.p.pag;
      $$(".hand-opt", manoBox).forEach(function (o) {
        var n = o.getAttribute("data-n");
        o.disabled = false; o.className = "opt hand-opt"; o.setAttribute("data-k", n);
        var m = $(".mark", o); if (m) m.remove();
        o.setAttribute("aria-label", n + (n === "1" ? " dedo" : " dedos"));
        var clone = o.cloneNode(true); o.parentNode.replaceChild(clone, o); // limpia escuchas anteriores
      });
    },
    okText: function (r) { return r.p.nasa + " es " + r.p.es + ": " + r.p.n + (r.p.n === 1 ? " dedo." : " dedos."); },
    noText: function (o) { var n = o.getAttribute("data-n"); return "Elegiste " + n + (n === "1" ? " dedo." : " dedos."); }
  });

  /* ---------- 3. El clima (palabra → dibujo, luego dibujo → palabra) ---------- */
  var climaOpts = document.getElementById("climaOpts") || document.getElementById("clima-opts");
  var climaPrompt = document.getElementById("clima-prompt");
  var climaInstr = document.getElementById("clima-instr");
  var clima = quiz({
    box: "g-clima", key: "clima",
    reset: function () { CLIMA.forEach(function (p) { delete firstTry[p.id]; }); },
    rounds: function () {
      var a = scramble(CLIMA).map(function (p) { return { p: p, answer: p.id, fase: 1 }; });
      var b = scramble(CLIMA).map(function (p) { return { p: p, answer: p.id, fase: 2 }; });
      if (b[0] === a[a.length - 1]) b.push(b.shift()); // que no se repita la misma palabra seguida
      return a.concat(b);
    },
    label: function (r) { return r.fase === 1 ? "Parte A: de la palabra al dibujo" : "Parte B: del dibujo a la palabra"; },
    onPhase: function (r) {
      climaInstr.textContent = r.fase === 1 ? "Parte A. Aparece una palabra del clima: elige el dibujo correcto."
        : "Parte B. Ahora al revés: aparece el dibujo y eliges la palabra en nasa yuwe.";
    },
    render: function (r) {
      var opts = scramble(CLIMA);
      if (r.fase === 1) {
        climaPrompt.innerHTML = '<span class="nasa big" lang="pbb">' + esc(r.p.nasa) + '</span><span class="src">' + FUENTE + " · p. " + r.p.pag + "</span>";
        climaOpts.innerHTML = opts.map(function (p, k) {
          return '<li><button type="button" class="opt pic" data-k="' + p.id + '" aria-label="Dibujo ' + (k + 1) + ": " + esc(p.es) + '">' + cropHTML(p) + "</button></li>";
        }).join("");
      } else {
        climaPrompt.innerHTML = cropHTML(r.p, "Dibujo de " + r.p.es) + '<span class="src">¿Cuál es la palabra en nasa yuwe?</span>';
        climaOpts.innerHTML = opts.map(function (p) {
          return '<li><button type="button" class="opt word" data-k="' + p.id + '">' + nasa(p) + "</button></li>";
        }).join("");
      }
    },
    okText: function (r) { return r.p.nasa + " significa " + r.p.es + "."; },
    noText: function (o, r) {
      var p = BY_ID[o.getAttribute("data-k")];
      return r.fase === 1 ? "Ese dibujo es " + p.es + " (" + p.nasa + ")." : p.nasa + " significa " + p.es + ".";
    }
  });

  /* ---------- 4. Reto de memoria ---------- */
  var grid = document.getElementById("mem-grid"), memFb = document.getElementById("mem-fb");
  var triesEl = document.getElementById("mem-tries"), pairsEl = document.getElementById("mem-pairs");
  var open = [], tries = 0, pairs = 0, lock = false;
  function tileLabel(t, i) {
    var p = BY_ID[t.id];
    if (t.state === "down") return "Ficha " + (i + 1) + ", tapada";
    var what = t.kind === "word" ? "palabra " + p.nasa : "dibujo de " + p.es;
    return "Ficha " + (i + 1) + ", " + what + (t.state === "done" ? ", pareja encontrada" : "");
  }
  var tiles = [];
  function paint(b, t, i) {
    var p = BY_ID[t.id];
    b.className = "tile" + (t.state === "open" ? " open" : t.state === "done" ? " done" : "");
    if (t.state === "down") b.innerHTML = '<span aria-hidden="true" style="font-size:2rem;font-weight:700;color:#F7B8D0">?</span>';
    else b.innerHTML = t.kind === "word" ? nasa(p) : cropHTML(p);
    b.disabled = t.state === "done";
    b.setAttribute("aria-label", tileLabel(t, i));
  }
  function memStart() {
    tiles = [];
    DATA.forEach(function (p) { tiles.push({ id: p.id, kind: "word", state: "down" }); tiles.push({ id: p.id, kind: "img", state: "down" }); });
    tiles = shuffle(tiles);
    open = []; tries = 0; pairs = 0; lock = false;
    triesEl.textContent = "0"; pairsEl.textContent = "0";
    memFb.className = "feedback"; memFb.textContent = "";
    grid.innerHTML = "";
    tiles.forEach(function (t, i) {
      var li = el("li"), b = el("button", { type: "button" });
      paint(b, t, i);
      b.addEventListener("click", function () { flipTile(i, b); });
      li.appendChild(b); grid.appendChild(li);
    });
    score.memoria = null;
  }
  function btn(i) { return grid.children[i].firstChild; }
  function flipTile(i, b) {
    var t = tiles[i];
    if (lock || t.state !== "down") return;
    t.state = "open"; paint(b, t, i); open.push(i);
    if (open.length < 2) { memFb.className = "feedback"; memFb.textContent = "Destapaste: " + (t.kind === "word" ? BY_ID[t.id].nasa : "un dibujo") + ". Busca su pareja."; return; }
    tries++; triesEl.textContent = String(tries);
    var a = tiles[open[0]], c = tiles[open[1]];
    if (a.id === c.id && a.kind !== c.kind) {
      a.state = c.state = "done";
      paint(btn(open[0]), a, open[0]); paint(btn(open[1]), c, open[1]);
      pairs++; pairsEl.textContent = String(pairs);
      var p = BY_ID[a.id];
      memFb.className = "feedback ok";
      memFb.innerHTML = "¡Pareja! " + nasa(p) + " = " + esc(p.es) + ".";
      open = [];
      if (pairs === DATA.length) {
        score.memoria = { tries: tries };
        memFb.innerHTML += " Encontraste las 8 parejas en " + tries + " intentos.";
        markDone("memoria");
      }
    } else {
      lock = true;
      memFb.className = "feedback no";
      memFb.textContent = "No son pareja. Recuerda dónde estaban.";
      var o = open.slice(); open = [];
      setTimeout(function () {
        o.forEach(function (k) { tiles[k].state = "down"; paint(btn(k), tiles[k], k); });
        lock = false;
      }, 1200);
    }
  }
  $(".js-mem-restart", root).addEventListener("click", memStart);

  /* ---------- 5. Cierre ---------- */
  function renderResults() {
    var box = document.getElementById("results");
    var played = Object.keys(firstTry);
    var ok = DATA.filter(function (p) { return firstTry[p.id] === true; });
    var parts = [];
    if (!played.length) {
      parts.push('<p class="score-big"><span>Todavía no has jugado «Cuenta con la mano» ni «El clima». Cuando los juegues, aquí verás cuántas palabras acertaste.</span></p>');
    } else {
      parts.push('<p class="score-big"><strong>' + ok.length + '</strong><span>de 8 palabras acertadas a la primera</span></p>');
      parts.push('<ul class="word-chips">' + DATA.map(function (p) {
        var hit = firstTry[p.id] === true;
        return '<li class="' + (hit ? "" : "miss") + '">' + nasa(p) + " · " + esc(p.es) + (hit ? "" : firstTry[p.id] === false ? " (a repasar)" : " (sin jugar)") + "</li>";
      }).join("") + "</ul>");
    }
    var li = [];
    li.push("<li><strong>Cuenta con la mano:</strong> " + (score.mano ? score.mano.right + " de " + score.mano.total + " a la primera" : "sin terminar") + "</li>");
    li.push("<li><strong>El clima:</strong> " + (score.clima ? score.clima.right + " de " + score.clima.total + " a la primera" : "sin terminar") + "</li>");
    li.push("<li><strong>Reto de memoria:</strong> " + (score.memoria ? "8 parejas en " + score.memoria.tries + " intentos" : "sin terminar") + "</li>");
    parts.push("<ul>" + li.join("") + "</ul>");
    box.innerHTML = parts.join("");
    markDone("cierre");
  }
  $(".js-reset-all", root).addEventListener("click", function () {
    firstTry = {}; score = { mano: null, clima: null, memoria: null };
    $$(".step-tab", root).forEach(function (t) { t.classList.remove("done"); });
    $$(".flip", root).forEach(function (b) { setFlip(b, false); });
    flipAll.setAttribute("aria-pressed", "false"); flipAll.textContent = "Voltear todas";
    mano.start(); clima.start(); memStart();
    show(0, true);
  });

  /* ---------- modo proyección ---------- */
  var proj = $(".js-proj");
  function setProj(on) {
    document.documentElement.classList.toggle("proj", on);
    proj.setAttribute("aria-pressed", on ? "true" : "false");
    proj.textContent = on ? "Salir del modo proyección" : "Modo proyección";
  }
  proj.addEventListener("click", function () {
    var on = !document.documentElement.classList.contains("proj");
    setProj(on);
    try {
      if (on && document.documentElement.requestFullscreen && !document.fullscreenElement) document.documentElement.requestFullscreen().catch(function () {});
      if (!on && document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function () {});
    } catch (e) {}
  });
  document.addEventListener("fullscreenchange", function () { if (!document.fullscreenElement) setProj(false); });
  // Control remoto de presentaciones: Av Pág / Re Pág cambian de parte
  document.addEventListener("keydown", function (e) {
    if (dlg && dlg.open) return;
    if (e.key === "PageDown") { e.preventDefault(); show(cur + 1, true); }
    else if (e.key === "PageUp") { e.preventDefault(); show(cur - 1, true); }
  });

  /* ---------- inicio ---------- */
  mano.start(); clima.start(); memStart();
  var start = STEPS.indexOf((location.hash || "").replace("#paso-", ""));
  show(start >= 0 ? start : 0, false);
})();
