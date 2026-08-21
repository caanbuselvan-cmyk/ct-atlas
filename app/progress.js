/* ============================================================
   Progress tracking — entirely local.

   There is no account, no server and no network request. Answers
   are written to this browser's localStorage and never leave the
   device. Clearing site data clears progress, which is why the
   Download backup button exists.
   ============================================================ */
(function () {
  "use strict";

  /* Namespaced to this project. GitHub Pages project sites all share the
   origin YOURNAME.github.io, so two repositories on the same account would
   otherwise read and overwrite each other's saved answers. If you rename the
   repository, change this string too. */
var KEY = "ct-atlas-progress-v1";
  var SCHEMA = 1;
  var state = { v: SCHEMA, answers: {}, last: null, updated: 0 };
  var saveTimer = null;

  function course() { return window.__COURSE__ || { QZ: {}, MODNAMES: {} }; }

  /* ---------- storage ---------- */
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return;
      var p = JSON.parse(raw);
      if (p && p.v === SCHEMA && p.answers) state = p;
    } catch (e) { /* private mode or corrupt — start fresh */ }
  }
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      try { localStorage.setItem(KEY, JSON.stringify(state)); }
      catch (e) { warnOnce(); }
    }, 400);
  }
  var warned = false;
  function warnOnce() {
    if (warned) return;
    warned = true;
    var el = document.getElementById("pgStatus");
    if (el) { el.textContent = "This browser is blocking storage — progress won't be kept"; el.className = "pgbar__s pgbar__s--warn"; }
  }

  /* ---------- scoring ---------- */
  function stats(key) {
    var q = course().QZ[key];
    if (!q) return { total: 0, done: 0, right: 0 };
    var qs = q[1], mine = state.answers[key] || {}, done = 0, right = 0;
    for (var i = 0; i < qs.length; i++) {
      if (i in mine) { done++; if (mine[i] === qs[i][2]) right++; }
    }
    return { total: qs.length, done: done, right: right };
  }
  function overall() {
    var t = 0, d = 0, r = 0;
    Object.keys(course().QZ).forEach(function (k) {
      var s = stats(k); t += s.total; d += s.done; r += s.right;
    });
    return { total: t, done: d, right: r };
  }

  /* ---------- restore answered questions into the DOM ---------- */
  function paintQuestion(box, qi, chosen) {
    var qEl = box.querySelector('.q[data-i="' + qi + '"]');
    if (!qEl || qEl.classList.contains("done")) return;
    var key = box.getAttribute("data-quiz");
    var row = (course().QZ[key] || [null, []])[1][qi];
    if (!row) return;
    Array.prototype.forEach.call(qEl.querySelectorAll(".opt"), function (b) {
      b.disabled = true;
      var j = +b.getAttribute("data-j");
      if (j === row[2]) b.classList.add("right");
      else if (j === chosen) b.classList.add("wrong");
    });
    qEl.classList.add("done");
    var fb = qEl.querySelector(".q__fb");
    if (fb) fb.innerHTML = (chosen === row[2] ? "<strong>Correct.</strong> " : "<strong>Not quite.</strong> ") + row[3];
  }
  function paintScore(box) {
    var key = box.getAttribute("data-quiz"), s = stats(key);
    var el = box.querySelector(".quiz__score");
    if (!el) return;
    var pct = s.total ? Math.round((s.right / s.total) * 100) : 0;
    el.textContent = s.right + " / " + s.total + (s.done === s.total && s.total ? "  \u00b7  " + pct + "%" : "");
  }
  function restore() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-quiz]"), function (box) {
      var key = box.getAttribute("data-quiz"), mine = state.answers[key] || {};
      Object.keys(mine).forEach(function (qi) { paintQuestion(box, +qi, mine[qi]); });
      paintScore(box);
    });
    paintRail();
    paintBar();
  }

  /* ---------- sidebar badges ---------- */
  function paintRail() {
    Array.prototype.forEach.call(document.querySelectorAll(".rail a[href^='#']"), function (a) {
      var id = a.getAttribute("href").slice(1);
      if (!course().QZ[id]) return;
      var s = stats(id), b = a.querySelector(".pg");
      if (!b) { b = document.createElement("b"); b.className = "pg"; a.appendChild(b); }
      if (!s.done) { b.textContent = ""; b.className = "pg"; }
      else if (s.done === s.total) { b.textContent = s.right + "/" + s.total; b.className = "pg pg--done"; }
      else { b.textContent = s.done + "/" + s.total; b.className = "pg pg--part"; }
    });
  }

  /* ---------- progress bar ---------- */
  function bar() {
    var d = document.createElement("div");
    d.className = "pgbar";
    d.innerHTML =
      '<div class="pgbar__in">' +
      '<span class="pgbar__meter"><span id="pgFill"></span></span>' +
      '<span class="pgbar__t" id="pgTxt">Not started</span>' +
      '<span class="pgbar__sp"></span>' +
      '<span class="pgbar__s" id="pgStatus"></span>' +
      '<button class="pgbar__b" id="pgResume" type="button">Resume</button>' +
      '<button class="pgbar__b" id="pgMenu" type="button">Progress</button>' +
      "</div>";
    var main = document.querySelector(".main");
    var tabbar = document.getElementById("tabbar");
    if (tabbar && tabbar.parentNode === main) main.insertBefore(d, tabbar);
    else if (main) main.insertBefore(d, main.firstChild);
    document.getElementById("pgResume").addEventListener("click", resume);
    document.getElementById("pgMenu").addEventListener("click", menu);
  }
  function paintBar() {
    var s = overall(), pct = s.total ? Math.round((s.done / s.total) * 100) : 0;
    var f = document.getElementById("pgFill"), t = document.getElementById("pgTxt");
    if (f) f.style.width = pct + "%";
    if (t) t.textContent = s.done ? s.done + " of " + s.total + " answered  \u00b7  " + s.right + " correct" : "Not started";
  }

  /* ---------- resume ---------- */
  function go(k) {
    if (window.__showTab) window.__showTab(k);
    else location.hash = "#" + k;
  }
  function resume() {
    // where you actually were, if there is still work there
    if (state.last && course().QZ[state.last]) {
      var s = stats(state.last);
      if (s.done < s.total) return go(state.last);
    }
    // otherwise the first module with unanswered questions
    var keys = Object.keys(course().QZ);
    for (var i = 0; i < keys.length; i++) {
      if (stats(keys[i]).done < stats(keys[i]).total) return go(keys[i]);
    }
    go(state.last || "home");   // everything answered — go back to the last one worked on
  }

  /* ---------- progress dialog ---------- */
  function menu() {
    var s = overall();
    var rows = Object.keys(course().QZ).map(function (k) {
      var st = stats(k);
      var name = "Module " + (course().MODNAMES[k] || k);
      var pct = st.total ? Math.round((st.done / st.total) * 100) : 0;
      return "<tr><td>" + name + "</td><td class='n'>" + st.done + "/" + st.total +
        "</td><td class='n'>" + (st.done ? st.right : "\u2014") + "</td><td class='n'>" + pct + "%</td></tr>";
    }).join("");

    var d = document.createElement("div");
    d.className = "pop";
    d.id = "pgpop";
    d.innerHTML =
      '<div class="pop__b" role="dialog" aria-modal="true"><div class="pop__h">' +
      '<span class="pop__hl"><span class="pop__k">Saved in this browser only</span>' +
      '<span class="pop__t">Your progress</span></span>' +
      '<button class="pop__x" type="button" aria-label="Close">&times;</button></div>' +
      '<div class="pop__c"><p>Answered <b>' + s.done + "</b> of <b>" + s.total +
      "</b> questions, <b>" + s.right + "</b> correct.</p>" +
      "<table class='pgt'><thead><tr><th>Module</th><th class='n'>Done</th><th class='n'>Right</th><th class='n'>%</th></tr></thead><tbody>" +
      rows + "</tbody></table>" +
      '<div class="pop__f">' +
      '<button type="button" id="pgExport">Download backup</button>' +
      '<button type="button" id="pgImport">Restore backup</button>' +
      '<button type="button" id="pgReset">Reset all</button>' +
      "</div>" +
      '<p style="font-size:.8rem;color:var(--ink-faint);margin-top:.8rem">' +
      "Nothing is sent anywhere. Clearing this browser's site data will erase your progress, " +
      "so download a backup if it matters.</p>" +
      '<input type="file" id="pgFile" accept="application/json" hidden></div></div>';
    document.body.appendChild(d);

    var close = function () { d.remove(); };
    d.querySelector(".pop__x").addEventListener("click", close);
    d.addEventListener("click", function (e) { if (e.target === d) close(); });

    d.querySelector("#pgExport").addEventListener("click", function () {
      var blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "ct-atlas-progress.json";
      a.click();
      URL.revokeObjectURL(a.href);
    });
    d.querySelector("#pgImport").addEventListener("click", function () { d.querySelector("#pgFile").click(); });
    d.querySelector("#pgFile").addEventListener("change", function (e) {
      var f = e.target.files[0];
      if (!f) return;
      var r = new FileReader();
      r.onload = function () {
        try {
          var p = JSON.parse(r.result);
          if (!p || typeof p.answers !== "object") throw new Error("bad file");
          Object.keys(p.answers).forEach(function (k) {
            state.answers[k] = Object.assign({}, p.answers[k], state.answers[k]);
          });
          if (p.last) state.last = state.last || p.last;
          state.updated = Date.now();
          save();
          close();
          location.reload();
        } catch (err) { alert("That file could not be read as a progress backup."); }
      };
      r.readAsText(f);
    });
    d.querySelector("#pgReset").addEventListener("click", function () {
      if (!confirm("Erase all your answers? This cannot be undone.")) return;
      state = { v: SCHEMA, answers: {}, last: null, updated: Date.now() };
      try { localStorage.removeItem(KEY); } catch (e) {}
      location.reload();
    });
  }

  /* ---------- capture answers ---------- */
  document.addEventListener("click", function (e) {
    var btn = e.target.closest(".opt");
    if (!btn) return;
    var box = btn.closest("[data-quiz]"), qEl = btn.closest(".q");
    if (!box || !qEl) return;
    var key = box.getAttribute("data-quiz");
    var qi = +qEl.getAttribute("data-i");
    var chosen = +btn.getAttribute("data-j");
    if (!state.answers[key]) state.answers[key] = {};
    if (qi in state.answers[key]) return;      // the first answer stands
    state.answers[key][qi] = chosen;
    state.last = key;
    state.updated = Date.now();
    save();
    paintScore(box);
    paintRail();
    paintBar();
  });

  /* ---------- boot ---------- */
  function boot() { load(); bar(); restore(); }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { setTimeout(boot, 0); });
  } else {
    setTimeout(boot, 0);
  }
})();
