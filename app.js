(function () {
  var BUY_URL = "https://tpt12.gumroad.com/l/YOURNAME"; // placeholder: fill in once the Gumroad listing exists
  var MAX_MATCHES = 500;      // matches collected/shown
  var MAX_TEXT = 100000;      // characters of test text used
  var TIMEOUT_MS = 1500;      // a pattern running longer than this is stopped

  var $ = function (id) { return document.getElementById(id); };
  ["buyTop", "buyModal"].forEach(function (id) { $(id).href = BUY_URL; });

  var STARTERS = [
    ["Email", "[\\w.+-]+@[\\w-]+\\.[\\w.-]+", "g"],
    ["URL", "https?:\\/\\/[^\\s/$.?#].[^\\s]*", "g"],
    ["Date (YYYY-MM-DD)", "(\\d{4})-(\\d{2})-(\\d{2})", "g"],
    ["Phone (simple)", "\\b\\d{3}-\\d{4}\\b", "g"],
    ["Hex colour", "#(?:[0-9a-fA-F]{3}){1,2}\\b", "g"],
    ["Words", "\\b\\w+\\b", "g"],
    ["Named groups", "(?<user>\\w+)@(?<host>[\\w.]+)", "g"]
  ];

  // The matcher runs in a worker so a catastrophic pattern can be killed.
  // The same function body is used inline if workers are unavailable.
  function matcher(msg) {
    var out = { matches: [], truncated: false, error: null };
    var re;
    try { re = new RegExp(msg.pattern, msg.flags); } catch (e) { out.error = String(e.message || e); return out; }
    var loop = re.global || re.sticky, m, guard = 0;
    var unicode = re.unicode;
    while ((m = re.exec(msg.text)) !== null) {
      var groups = [];
      for (var i = 1; i < m.length; i++) groups.push(m[i] === undefined ? null : m[i]);
      out.matches.push({ index: m.index, text: m[0], groups: groups, named: m.groups ? Object.assign({}, m.groups) : null });
      if (out.matches.length >= msg.max) { out.truncated = true; break; }
      if (!loop) break;
      if (m[0] === "") { // empty match: step forward so we never loop forever
        var step = 1;
        if (unicode) { var cp = msg.text.codePointAt(re.lastIndex); if (cp > 0xffff) step = 2; }
        re.lastIndex += step;
        if (re.lastIndex > msg.text.length) break;
      }
      if (++guard > msg.max * 4) break;
    }
    return out;
  }

  var worker = null, workerOK = true, seq = 0, timer = null, workerUrl = null;
  function startWorker() {
    try {
      var src = "var matcher=" + matcher.toString() + ";onmessage=function(e){var r=matcher(e.data);r.id=e.data.id;postMessage(r)};";
      workerUrl = URL.createObjectURL(new Blob([src], { type: "text/javascript" }));
      worker = new Worker(workerUrl);
    } catch (e) { workerOK = false; worker = null; }
  }
  function run(msg, cb) {
    if (!workerOK) { cb(matcher(msg)); return; }
    if (!worker) startWorker();
    if (!worker) { cb(matcher(msg)); return; }
    var id = ++seq; msg.id = id;
    clearTimeout(timer);
    var w = worker;
    w.onmessage = function (e) { if (e.data.id !== id) return; clearTimeout(timer); cb(e.data); };
    w.onerror = function () { clearTimeout(timer); cb({ matches: [], error: "Matching failed." }); };
    timer = setTimeout(function () {
      w.terminate(); worker = null; // kill the runaway pattern
      cb({ matches: [], timeout: true });
    }, TIMEOUT_MS);
    w.postMessage(msg);
  }

  function flags() {
    return Array.prototype.map.call(document.querySelectorAll("#flags input:checked"), function (c) { return c.value; }).join("");
  }

  function esc(s) { return s; } // text is inserted via textContent

  function render(res, text) {
    var err = $("error"), notice = $("notice"), box = $("matches"), hl = $("hl");
    err.hidden = true; notice.hidden = true; box.innerHTML = ""; hl.textContent = text; $("summary").textContent = "";
    if (res.error) { err.textContent = res.error; err.hidden = false; return; }
    var notes = [];
    if (res.timeout) { notes.push("This pattern took longer than " + (TIMEOUT_MS / 1000) + " s and was stopped (possible catastrophic backtracking). Simplify nested quantifiers such as (a+)+."); }
    if (text.length >= MAX_TEXT) notes.push("Test text is limited to " + MAX_TEXT.toLocaleString() + " characters in the demo.");
    if (res.truncated) notes.push("Showing the first " + MAX_MATCHES + " matches only.");
    if (notes.length) { notice.textContent = notes.join(" "); notice.hidden = false; }
    var ms = res.matches;
    $("summary").textContent = res.timeout ? "" : "(" + ms.length + (res.truncated ? "+" : "") + " match" + (ms.length === 1 ? "" : "es") + ")";
    if (!ms.length) { if (!res.timeout) box.innerHTML = '<p class="none">No matches.</p>'; return; }

    // highlighting
    hl.textContent = "";
    var pos = 0;
    ms.forEach(function (m, i) {
      if (m.index > pos) hl.appendChild(document.createTextNode(text.slice(pos, m.index)));
      var el = document.createElement("mark");
      if (m.text === "") { el.className = "empty"; el.title = "Empty match at " + m.index; }
      else { el.className = i % 2 ? "b" : "a"; el.textContent = m.text; }
      hl.appendChild(el);
      pos = Math.max(pos, m.index + m.text.length);
    });
    if (pos < text.length) hl.appendChild(document.createTextNode(text.slice(pos)));

    // list
    var frag = document.createDocumentFragment();
    ms.forEach(function (m, i) {
      var d = document.createElement("div"); d.className = "m";
      var h = document.createElement("div"); h.className = "h";
      h.textContent = "Match " + (i + 1) + " · index " + m.index + (m.text === "" ? " · empty match" : " · length " + m.text.length);
      var c = document.createElement("code"); c.textContent = m.text === "" ? "(empty)" : m.text;
      d.appendChild(h); d.appendChild(c);
      m.groups.forEach(function (g, gi) {
        var row = document.createElement("div"); row.className = "g";
        var lab = document.createElement("span"); lab.textContent = "Group " + (gi + 1) + ": ";
        var v = document.createElement("code"); v.textContent = g === null ? "undefined" : g === "" ? "(empty)" : g;
        row.appendChild(lab); row.appendChild(v); d.appendChild(row);
      });
      if (m.named) Object.keys(m.named).forEach(function (k) {
        var row = document.createElement("div"); row.className = "g";
        var lab = document.createElement("span"); lab.textContent = "<" + k + ">: ";
        var v = document.createElement("code"); v.textContent = m.named[k] === undefined ? "undefined" : m.named[k];
        row.appendChild(lab); row.appendChild(v); d.appendChild(row);
      });
      frag.appendChild(d);
    });
    box.appendChild(frag);
  }

  var pending = 0;
  function update() {
    var f = flags(), p = $("pattern").value;
    $("flagsShown").textContent = f;
    var text = $("text").value.slice(0, MAX_TEXT);
    if (p === "") {
      $("error").hidden = true; $("notice").hidden = true; $("matches").innerHTML = '<p class="none">Enter a pattern to see matches.</p>';
      $("hl").textContent = text; $("summary").textContent = ""; clearTimeout(timer); return;
    }
    var my = ++pending;
    run({ pattern: p, flags: f, text: text, max: MAX_MATCHES }, function (res) {
      if (my !== pending) return;
      render(res, text);
      window.__lastResult = res;
    });
  }
  var deb;
  function schedule() { clearTimeout(deb); deb = setTimeout(update, 120); }

  $("pattern").oninput = $("text").oninput = schedule;
  document.querySelectorAll("#flags input").forEach(function (c) { c.onchange = update; });

  var st = $("starters");
  STARTERS.forEach(function (s) {
    var b = document.createElement("button");
    b.textContent = s[0];
    b.onclick = function () {
      $("pattern").value = s[1];
      document.querySelectorAll("#flags input").forEach(function (c) { c.checked = s[2].indexOf(c.value) >= 0; });
      update();
    };
    st.appendChild(b);
  });

  function upsell(f) {
    $("mTitle").textContent = f + " – full version";
    $("mText").textContent = {
      "Save to library": "Save your patterns with names and notes in a searchable library. Included in the full version.",
      "Explain this pattern": "Get a plain-English, token-by-token explanation of any pattern. Included in the full version.",
      "Export": "Export your patterns and results. Included in the full version."
    }[f];
    $("modal").hidden = false;
  }
  document.querySelectorAll("button.locked").forEach(function (b) { b.onclick = function () { upsell(b.dataset.feature); }; });
  $("mClose").onclick = function () { $("modal").hidden = true; };

  $("pattern").value = "[\\w.+-]+@[\\w-]+\\.[\\w.-]+";
  update();
})();
