// Download-Seite: aktuelle Version holen und Hinweis nach dem Download-Knopf.
// Eigene Datei, damit die Seite Skripte nur aus „self“ erlaubt (keine Inline-Skripte).
// Holt beim Öffnen das aktuellste Release von GitHub und setzt den Knopf auf den direkten APK-Link.
(function () {
  var REPO = "arthurtschik/Watschik";
  var btn = document.getElementById("dl");
  var meta = document.getElementById("meta");
  // Release-Notizen (Markdown-Auszug) → einfache Blöcke.
  function parseNotes(md) {
    var blocks = [], list = null;
    String(md || "").replace(/\r/g, "").split("\n").forEach(function (line) {
      line = line.trim();
      if (!line) { list = null; return; }
      var m;
      if ((m = line.match(/^#{1,6}\s+(.*)$/))) { list = null; blocks.push({ t: "h", text: m[1] }); }
      else if ((m = line.match(/^[-*]\s+(.*)$/))) {
        if (!list) { list = { t: "ul", items: [] }; blocks.push(list); }
        list.items.push(m[1]);
      } else { list = null; blocks.push({ t: "p", text: line }); }
    });
    return blocks;
  }
  // Fetter Text (**so**) als <strong>; alles andere nur als Text (kein innerHTML).
  function inline(parent, text) {
    text.split(/(\*\*[^*]+\*\*)/).forEach(function (part) {
      if (/^\*\*[^*]+\*\*$/.test(part)) {
        var s = document.createElement("strong"); s.textContent = part.slice(2, -2); parent.appendChild(s);
      } else if (part) { parent.appendChild(document.createTextNode(part)); }
    });
  }
  function showNews(rel) {
    var blocks = parseNotes(rel.body);
    if (blocks.length && blocks[0].t === "h") blocks.shift(); // Titel steht schon in der Zeile
    blocks = blocks.filter(function (b) { return !(b.t === "p" && /^Dieses Update kommt/.test(b.text)); });
    if (!blocks.length) return;
    var body = document.getElementById("newsBody");
    blocks.forEach(function (b) {
      var el;
      if (b.t === "ul") {
        el = document.createElement("ul");
        b.items.forEach(function (it) { var li = document.createElement("li"); inline(li, it); el.appendChild(li); });
      } else {
        el = document.createElement(b.t === "h" ? "h3" : "p");
        inline(el, b.text);
      }
      body.appendChild(el);
    });
    document.getElementById("newsTitle").textContent =
      "Was ist neu in Version " + String(rel.tag_name || "").replace(/^v/i, "") + "?";
    document.getElementById("news").hidden = false;
  }
  fetch("https://api.github.com/repos/" + REPO + "/releases/latest", { headers: { Accept: "application/vnd.github+json" } })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (rel) {
      var apk = (rel.assets || []).filter(function (a) { return /\.apk$/i.test(a.name); })[0];
      if (!apk) throw new Error("keine APK");
      btn.href = apk.browser_download_url;
      var mb = (apk.size / 1048576).toFixed(1).replace(".", ",");
      var date = rel.published_at ? new Date(rel.published_at).toLocaleDateString("de-DE") : "";
      meta.textContent = "Version " + String(rel.tag_name || "").replace(/^v/i, "") + " · " + mb + " MB" + (date ? " · " + date : "");
      showNews(rel);
    })
    .catch(function () {
      meta.textContent = "Die aktuelle Version findest du über den Knopf.";
    });
})();

// Hinweis nach dem Druck auf den Download-Knopf (der Download selbst läuft ganz normal weiter; es wird nichts gespeichert).
(function () {
  var modal = document.getElementById("hintModal");
  var dl = document.getElementById("dl");
  var ok = document.getElementById("hintOk");
  function open() { modal.hidden = false; modal.classList.add("open"); ok.focus(); }
  function close() { modal.classList.remove("open"); modal.hidden = true; dl.focus(); }
  dl.addEventListener("click", function () { setTimeout(open, 250); });
  ok.addEventListener("click", close);
  modal.addEventListener("click", function (e) { if (e.target === modal) close(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && modal.classList.contains("open")) close(); });
})();
