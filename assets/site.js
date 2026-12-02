/* Frogress Shop x 7Merch: tema, carousel, tab produk, pencarian */
(function () {
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  var order = ["light", "dark", "system"];
  function cur() { try { return localStorage.getItem("ec_theme") || "light"; } catch (e) { return "light"; } }
  var tb = $("#th");
  if (tb) {
    var nm = { light: "Tema terang", dark: "Tema gelap", system: "Tema sistem" };
    var show = function (m) { document.documentElement.setAttribute("data-theme", m); tb.title = nm[m]; tb.setAttribute("aria-label", nm[m] + ", klik untuk ganti"); tb.setAttribute("data-m", m); };
    show(cur());
    tb.addEventListener("click", function () {
      var n = order[(order.indexOf(cur()) + 1) % 3];
      try { localStorage.setItem("ec_theme", n); } catch (e) {}
      show(n);
    });
  }
  /* carousel */
  var cr = $(".cr");
  if (cr) {
    var t = $(".crt", cr), sl = t.children, dots = $(".cd", cr), i = 0, timer;
    for (var k = 0; k < sl.length; k++) { (function (k) { var b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-label", "Slide " + (k + 1)); b.onclick = function () { go(k, true); }; dots.appendChild(b); })(k); }
    function mark() { $$("button", dots).forEach(function (b, j) { if (j == i) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); }); }
    function go(n, user) { i = (n + sl.length) % sl.length; t.scrollTo({ left: i * t.clientWidth, behavior: "smooth" }); mark(); if (user) restart(); }
    function restart() { clearInterval(timer); timer = setInterval(function () { go(i + 1); }, 5000); }
    t.addEventListener("scroll", function () { var n = Math.round(t.scrollLeft / t.clientWidth); if (n != i) { i = n; mark(); } }, { passive: true });
    var p = $(".cn.p", cr), n = $(".cn.n", cr);
    if (p) p.onclick = function () { go(i - 1, true); };
    if (n) n.onclick = function () { go(i + 1, true); };
    mark(); restart();
  }
  /* tab produk */
  var tabs = $(".tabs");
  if (tabs) {
    var cards = $$("#pilihan .pc"), more = $("#pilihan-more"), lim = 8;
    var apply = function (key) {
      var c = 0;
      cards.forEach(function (x) {
        var ok = key == "all" || (" " + x.getAttribute("data-t") + " ").indexOf(" " + key + " ") > -1;
        var vis = ok && c < lim; if (ok) c++;
        x.hidden = !vis;
      });
      $$("button", tabs).forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-k") == key ? "true" : "false"); });
    };
    tabs.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) apply(b.getAttribute("data-k")); });
    apply("all");
  }
  /* pencarian di produk.html (?q=) */
  var q = $("#cari");
  if (q) {
    var h = $("#hasil"), it = $$(".grid .pc");
    var f = function () {
      var v = q.value.trim().toLowerCase(), c = 0;
      it.forEach(function (x) { var ok = !v || x.textContent.toLowerCase().indexOf(v) > -1; x.hidden = !ok; if (ok) c++; });
      h.textContent = v ? (c ? c + " produk ditemukan" : "Tidak ada produk yang cocok. Coba kata lain atau tanya admin lewat WhatsApp.") : "";
    };
    try { var m = /[?&]q=([^&]*)/.exec(location.search); if (m) q.value = decodeURIComponent(m[1].replace(/\+/g, " ")); } catch (e) {}
    q.addEventListener("input", f); f();
  }
  /* kerangka isi: data-isi.js */
  var X = window.ISI || {}, prev = /[?&]kerangka=1/.test(location.search);
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function fill(id, data, render, hint) {
    var el = document.getElementById(id); if (!el) return;
    var ok = data && (Array.isArray(data) ? data.length : true);
    if (ok) { el.querySelector(".isi-b").innerHTML = render(data); el.classList.add("on"); }
    else if (prev) { el.querySelector(".isi-b").innerHTML = '<div class="phd">' + hint + "</div>"; el.classList.add("on", "kosong"); }
  }
  fill("isi-flash", X.FLASH, function (d) { return '<p><b>' + esc(d.judul || "Flash Sale") + '</b> ' + esc(d.info || "") + '</p>'; }, "Isi FLASH = {judul, info, berakhir}.");
  fill("isi-review", X.REVIEWS, function (d) {
    return '<div class="rv">' + d.map(function (r) { return '<figure><div class="st" aria-label="' + esc(r.bintang || 5) + ' bintang">' + "★".repeat(+r.bintang || 5) + '</div><blockquote>' + esc(r.isi) + '</blockquote><figcaption>' + esc(r.nama) + (r.produk ? " - " + esc(r.produk) : "") + '</figcaption></figure>'; }).join("") + "</div>";
  }, "Isi REVIEWS = [{nama, isi, bintang, produk}] dengan ulasan pelanggan yang asli.");
  fill("isi-klien", X.KLIEN, function (d) { return '<div class="lgs">' + d.map(function (k) { return '<img src="' + esc(k.logo) + '" alt="' + esc(k.nama) + '" loading="lazy">'; }).join("") + "</div>"; }, "Isi KLIEN = [{nama, logo}] logo klien / komunitas yang pernah memesan.");
  fill("isi-bayar", X.BAYAR, function (d) { return '<div class="lgs">' + d.map(function (k) { return '<img src="' + esc(k.logo) + '" alt="' + esc(k.nama) + '" loading="lazy">'; }).join("") + "</div>"; }, "Isi BAYAR = [{nama, logo}] logo metode pembayaran yang diterima.");
  /* terjual + rating di kartu produk (hanya jika EXTRA diisi) */
  var E = X.EXTRA || {};
  $$(".pc[data-id]").forEach(function (c) {
    var e = E[c.getAttribute("data-id")]; if (!e) return;
    var s = []; if (e.rating) s.push("★ " + e.rating); if (e.terjual) s.push(e.terjual + " terjual");
    if (s.length) { var d = document.createElement("span"); d.className = "mt"; d.textContent = s.join(" · "); c.querySelector(".tx").appendChild(d); }
  });

  /* RealPict: viewer video layar penuh */
  var rcs = $$(".rc[data-v]");
  if (rcs.length) {
    var vo, cu = 0, WAN = "6281213322008";
    var waS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.3 0 .5l-.3.5-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.1 1 2.1 1.3 2.4 1.4.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.7-.1l1.9.9c.3.1.5.2.5.3.1.2.1.8-.1 1.4z"/></svg>';
    var close = function () { if (!vo) return; vo.remove(); vo = null; document.body.style.overflow = ""; document.removeEventListener("keydown", key); if (last) last.focus(); };
    var last, key = function (e) { if (e.key == "Escape") close(); else if (e.key == "ArrowRight") open(cu + 1); else if (e.key == "ArrowLeft") open(cu - 1); };
    var open = function (n) {
      cu = (n + rcs.length) % rcs.length;
      var a = rcs[cu], id = a.getAttribute("data-v"), t = a.getAttribute("data-t");
      if (!vo) {
        vo = document.createElement("div"); vo.className = "vo"; vo.setAttribute("role", "dialog"); vo.setAttribute("aria-modal", "true"); vo.setAttribute("aria-label", "Video RealPict");
        vo.innerHTML = '<div class="vs"><iframe allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen title="Video"></iframe></div><div class="vt"></div>' +
          '<button class="vx" type="button" aria-label="Tutup">\u00d7</button><button class="vn p" type="button" aria-label="Sebelumnya">\u2039</button><button class="vn n" type="button" aria-label="Berikutnya">\u203a</button>' +
          '<div class="vsd"><span><button type="button" class="sd" aria-label="Suara">Suara</button></span><span><a class="vb yt2" target="_blank" rel="noopener" aria-label="Buka di YouTube">YT</a>YouTube</span><span><a class="vb wa" target="_blank" rel="noopener" aria-label="Chat WhatsApp">' + waS + '</a>Chat</span></div><div class="vbb">Suka dengan video ini chat ya</div>';
        document.body.appendChild(vo); document.body.style.overflow = "hidden"; document.addEventListener("keydown", key);
        vo.querySelector(".vx").onclick = close; vo.querySelector(".p").onclick = function () { open(cu - 1); }; vo.querySelector(".n").onclick = function () { open(cu + 1); };
        vo.querySelector(".sd").onclick = function () { var f = vo.querySelector("iframe"); try { f.contentWindow.postMessage(JSON.stringify({ event: "command", func: "unMute", args: [] }), "*"); f.contentWindow.postMessage(JSON.stringify({ event: "command", func: "setVolume", args: [100] }), "*"); } catch (e) {} this.textContent = "On"; };
        vo.addEventListener("click", function (e) { if (e.target == vo) close(); });
        vo.querySelector(".vx").focus();
      }
      vo.querySelector(".sd").textContent = "Suara";
      vo.querySelector("iframe").src = "https://www.youtube.com/embed/" + id + "?autoplay=1&mute=1&playsinline=1&rel=0&modestbranding=1&enablejsapi=1&loop=1&playlist=" + id;
      vo.querySelector(".vt").textContent = t;
      vo.querySelector(".yt2").href = "https://www.youtube.com/watch?v=" + id;
      vo.querySelector(".wa").href = "https://wa.me/" + WAN + "?text=" + encodeURIComponent("Halo Frogress Shop, saya suka video ini: " + t);
    };
    rcs.forEach(function (a, i) { a.addEventListener("click", function (e) { e.preventDefault(); last = a; open(i); }); });
  }
})();
