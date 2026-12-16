/* Frogress Shop x 7Merch: tema, carousel, tab produk, pencarian */
(function () {
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function cur() { try { return localStorage.getItem("ec_theme") == "dark" ? "dark" : "light"; } catch (e) { return "light"; } }
  var tb = $("#th");
  var show = function (m) { document.documentElement.setAttribute("data-theme", m); if (tb) { var t = m == "dark" ? "Tema gelap" : "Tema terang"; tb.title = t; tb.setAttribute("aria-label", t + ", klik untuk ganti"); } };
  show(cur());
  if (tb) tb.addEventListener("click", function () { var n = cur() == "dark" ? "light" : "dark"; try { localStorage.setItem("ec_theme", n); } catch (e) {} show(n); });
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
  /* pencarian di produk.html (?q=) : produk + video */
  var q = $("#cari");
  if (q) {
    var h = $("#hasil"), it = $$(".grid .pc"), vs = $$("#vsec .rc"), vsec = $("#vsec");
    var f = function () {
      var v = q.value.trim().toLowerCase(), c = 0, cv = 0;
      it.forEach(function (x) { var ok = !v || x.textContent.toLowerCase().indexOf(v) > -1; x.hidden = !ok; if (ok) c++; });
      vs.forEach(function (x) { var ok = v && x.textContent.toLowerCase().indexOf(v) > -1; x.hidden = !ok; if (ok) cv++; });
      if (vsec) vsec.hidden = !cv;
      h.textContent = v ? (c || cv ? c + " produk dan " + cv + " video ditemukan" : "Tidak ada yang cocok. Coba kata lain atau tanya admin lewat WhatsApp.") : "";
    };
    try { var m = /[?&]q=([^&]*)/.exec(location.search); if (m) q.value = decodeURIComponent(m[1].replace(/\+/g, " ")); } catch (e) {}
    q.addEventListener("input", f); f();
  }
  /* saran pencarian di header */
  var hf = $(".sf-form"), hi = hf && $("input", hf), sg = $("#sg");
  if (hf && hi && sg && window.SIDX) {
    var root = hf.getAttribute("data-root") || "", sel = -1;
    var render = function () {
      var v = hi.value.trim().toLowerCase(); sel = -1;
      if (v.length < 2) { sg.hidden = true; return; }
      var r = window.SIDX.filter(function (x) { return (x[1] + " " + (x[5] || "")).toLowerCase().indexOf(v) > -1; }), p = r.filter(function (x) { return x[0] == "p"; }).slice(0, 5), vd = r.filter(function (x) { return x[0] == "v"; }).slice(0, 3);
      var all = p.concat(vd);
      sg.innerHTML = all.length ? all.map(function (x) {
        var img = x[3].indexOf("http") == 0 ? x[3] : root + x[3];
        return '<a href="' + root + x[2] + '"><img src="' + esc(img) + '" alt="" width="38" height="38" loading="lazy"><span>' + esc(x[1]) + '</span><em class="' + x[0] + '">' + (x[0] == "p" ? (x[4] || "Produk") : "Video") + "</em></a>";
      }).join("") : "<p>Tidak ada yang cocok. Tekan Enter untuk mencari di semua produk.</p>";
      sg.hidden = false;
    };
    hi.addEventListener("input", render);
    hi.addEventListener("keydown", function (e) {
      var as = $$("a", sg); if (!as.length) return;
      if (e.key == "ArrowDown" || e.key == "ArrowUp") { e.preventDefault(); sel = (sel + (e.key == "ArrowDown" ? 1 : -1) + as.length) % as.length; as.forEach(function (a, i) { a.classList.toggle("on", i == sel); }); }
      else if (e.key == "Enter" && sel > -1) { e.preventDefault(); location.href = as[sel].href; }
      else if (e.key == "Escape") sg.hidden = true;
    });
    document.addEventListener("click", function (e) { if (!hf.contains(e.target)) sg.hidden = true; });
  }
  /* kerangka isi: data-isi.js */
  var X = window.ISI || {}, prev = /[?&]kerangka=1/.test(location.search);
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

  /* tombol WA melayang: notif bergantian + emoji */
  var wfw = $("#wfw");
  if (wfw) {
    var WT = [["Konsultasi Desain", "saya mau konsultasi desain."], ["Buat desain preview", "saya mau buat desain preview."], ["Bisa kita cek dulu filenya..", ""], ["Cetak ID Card bisa di Emoney ka ?", ""], ["Bisa lewat Offline agar lebih Murah ?", ""], ["Kamu udah makan belum ? \ud83d\ude42", ""], ["Saya share di sosmed hasilnya, bisa dapat potongan ?", ""], ["Saya Jual lagi bisa dapat harga Reseller ?", ""]];
    var STK = ["\ud83d\ude06", "\ud83e\udd70", "\ud83d\ude0e", "\ud83e\udd29", "\ud83d\ude1c", "\ud83e\udd17", "\ud83d\ude0d", "\ud83e\udd79", "\ud83d\ude3a", "\ud83d\udc38", "\ud83d\udc25", "\ud83d\udc3c", "\ud83e\udd8a", "\ud83d\udc30", "\ud83d\ude48", "\ud83e\uddf8", "\ud83d\udc7b", "\ud83e\udd2a"];
    var wb = $("#wb"), pk = $("#pk"), bag = [], si = 0, WAN2 = "628561361446";
    var shuf = function (a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
    STK = shuf(STK);
    var tick = function () {
      if (document.hidden || document.body.classList.contains("feed")) return;
      if (!bag.length) bag = shuf(WT.map(function (x, i) { return i; }));
      var w = WT[bag.pop()];
      wb.textContent = w[0]; wb.href = "https://wa.me/" + WAN2 + "?text=" + encodeURIComponent("Halo Frogress Shop, " + (w[1] || w[0]));
      wb.classList.add("on"); setTimeout(function () { wb.classList.remove("on"); }, 4600);
    };
    var pop = function () {
      if (document.hidden || document.body.classList.contains("feed") || pk.classList.contains("go")) return;
      pk.textContent = STK[si++ % STK.length]; var up = Math.random() < .6;
      pk.style.setProperty("--dx", "-40px"); pk.style.setProperty("--dy", (up ? -38 : 38) + "px"); pk.style.setProperty("--r", (Math.random() < .5 ? -14 : 14) + "deg");
      pk.classList.add("go"); setTimeout(function () { pk.classList.remove("go"); }, 3600);
    };
    setTimeout(function () { tick(); setInterval(tick, 6000); }, 1500);
    setTimeout(function () { pop(); setInterval(pop, 8500); }, 4000);
  }
  /* RealPict: feed video layar penuh, scroll ke bawah untuk video berikutnya */
  var rcs = $$(".rc[data-v]");
  if (rcs.length) {
    var vo, cu = 0, mute = true, io, last, fbt, fbi = 0, WAN = "628561361446";
    var FBT = ["Suka dengan video ini chat ya", "Mau seperti ini hasilnya ? chat ya !", "Masih kurang puas ? chat saja.."], FBM = ["saya suka dengan video ini", "saya mau hasil seperti video ini", "saya masih belum puas dan mau tanya"];
    var waS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.300c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.3 0 .5l-.3.5-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.1 1 2.1 1.3 2.4 1.4.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.7-.1l1.9.9c.3.1.5.2.5.3.1.2.1.8-.1 1.400z"/></svg>';
    var cmd = function (f, fn, a) { try { f.contentWindow.postMessage(JSON.stringify({ event: "command", func: fn, args: a || [] }), "*"); } catch (e) {} };
    var slides = function () { return $$(".vsl", vo); };
    var load = function (s) {
      var f = $("iframe", s); if (f) return f;
      var id = s.getAttribute("data-id"); f = document.createElement("iframe");
      f.src = "https://www.youtube.com/embed/" + id + "?autoplay=1&mute=" + (mute ? 1 : 0) + "&loop=1&playlist=" + id + "&controls=0&playsinline=1&rel=0&modestbranding=1&enablejsapi=1";
      f.allow = "autoplay; encrypted-media; fullscreen"; f.title = s.getAttribute("data-t");
      f.addEventListener("load", function () { f.classList.add("rd"); cmd(f, mute ? "mute" : "unMute"); cmd(f, "playVideo"); });
      $(".vs", s).insertBefore(f, $(".fo", s)); return f;
    };
    var unload = function (s) { var f = $("iframe", s); if (f) f.remove(); s._p = false; };
    var fb = function () {
      var s = slides()[cu]; if (!s) return; var b = $(".vfb", vo), k = fbi++ % 3;
      b.textContent = FBT[k]; b.href = "https://wa.me/" + WAN + "?text=" + encodeURIComponent("Halo Frogress Shop, " + FBM[k] + ": " + s.getAttribute("data-t"));
      b.classList.add("on"); setTimeout(function () { b.classList.remove("on"); }, 4200);
    };
    var activate = function (n) {
      cu = n; var ss = slides();
      ss.forEach(function (s, i) { if (Math.abs(i - n) <= 0) load(s); else unload(s); });
      var s = ss[n]; $(".wa", vo).href = "https://wa.me/" + WAN + "?text=" + encodeURIComponent("Halo Frogress Shop, saya suka video ini: " + s.getAttribute("data-t"));
      $(".yt2", vo).href = "https://www.youtube.com/watch?v=" + s.getAttribute("data-id");
      $(".vfb", vo).classList.remove("on"); clearInterval(fbt); setTimeout(fb, 1200); fbt = setInterval(fb, 6500);
    };
    var close = function () {
      if (!vo) return; clearInterval(fbt); io.disconnect(); vo.remove(); vo = null; document.body.classList.remove("feed"); document.body.style.overflow = ""; document.removeEventListener("keydown", key);
      if (last) last.focus(); if (/#v=/.test(location.hash)) history.replaceState(null, "", location.pathname + location.search);
    };
    var go = function (d) { var ss = slides(), n = Math.max(0, Math.min(ss.length - 1, cu + d)); ss[n].scrollIntoView({ behavior: "smooth" }); };
    var key = function (e) { if (e.key == "Escape") close(); else if (e.key == "ArrowDown" || e.key == "PageDown") { e.preventDefault(); go(1); } else if (e.key == "ArrowUp" || e.key == "PageUp") { e.preventDefault(); go(-1); } };
    var open = function (n) {
      if (vo) return;
      vo = document.createElement("div"); vo.className = "vo"; vo.setAttribute("role", "dialog"); vo.setAttribute("aria-modal", "true"); vo.setAttribute("aria-label", "Video RealPict");
      var h = '<div class="vf">';
      rcs.forEach(function (a) { var id = a.getAttribute("data-v"), t = a.getAttribute("data-t"); h += '<div class="vsl" data-id="' + id + '" data-t="' + esc(t) + '"><div class="vs"><img class="pt" src="https://i.ytimg.com/vi/' + id + '/hqdefault.jpg" alt=""><button class="fo" type="button" aria-label="Putar atau jeda"></button></div><div class="vt">' + esc(t) + "</div></div>"; });
      h += '</div><button class="vx" type="button" aria-label="Tutup">\u00d7</button><div class="vnv"><button type="button" class="up" aria-label="Sebelumnya"><svg viewBox="0 0 24 24"><path d="M6 15l6-6 6 6"/></svg></button><button type="button" class="dn" aria-label="Berikutnya"><svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></button></div>' +
        '<div class="vsd"><span><button type="button" class="sd" aria-label="Suara">Suara</button></span><span><a class="vb yt2" target="_blank" rel="noopener" aria-label="Buka di YouTube">YT</a>YouTube</span><span><a class="vb wa" target="_blank" rel="noopener" aria-label="Chat WhatsApp">' + waS + "</a>Chat</span></div><a class=\"vfb\" target=\"_blank\" rel=\"noopener\"></a>";
      vo.innerHTML = h; document.body.appendChild(vo); document.body.classList.add("feed"); document.body.style.overflow = "hidden"; document.addEventListener("keydown", key);
      $(".vx", vo).onclick = close; $(".up", vo).onclick = function () { go(-1); }; $(".dn", vo).onclick = function () { go(1); };
      $(".sd", vo).onclick = function () { mute = !mute; this.textContent = mute ? "Suara" : "Bisu"; var f = $("iframe", slides()[cu]); if (f) cmd(f, mute ? "mute" : "unMute"); };
      vo.addEventListener("click", function (e) {
        if (e.target.classList.contains("fo")) { var s = e.target.closest(".vsl"), f = $("iframe", s); if (f) { s._p = !s._p; cmd(f, s._p ? "pauseVideo" : "playVideo"); } }
      });
      var ss = slides(); ss[n].scrollIntoView({ behavior: "instant" in window ? "instant" : "auto" }); $(".vf", vo).scrollTop = n * $(".vf", vo).clientHeight;
      io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting && x.intersectionRatio > .6) activate(ss.indexOf(x.target)); }); }, { root: $(".vf", vo), threshold: [.6] });
      ss.forEach(function (s) { io.observe(s); }); activate(n); $(".vx", vo).focus();
    };
    rcs.forEach(function (a, i) { a.addEventListener("click", function (e) { e.preventDefault(); last = a; open(i); }); });
    var hm = /#v=([\w-]{11})/.exec(location.hash);
    if (hm) { var ix = rcs.findIndex(function (a) { return a.getAttribute("data-v") == hm[1]; }); if (ix > -1) setTimeout(function () { open(ix); }, 200); }
  }

  /* galeri produk: geser ala Instagram, animasi petunjuk, zoom mouse */
  var pg = $(".pg");
  if (pg && pg.children.length) {
    var imgs = [].slice.call(pg.querySelectorAll("img")), n = imgs.length, gal = document.createElement("div"), cur2 = 0, userMoved = false;
    gal.className = "gal"; pg.parentNode.insertBefore(gal, pg); gal.appendChild(pg);
    imgs.forEach(function (im) { var s = document.createElement("div"); s.className = "gs"; pg.insertBefore(s, im); s.appendChild(im); });
    var slides = $$(".gs", pg);
    if (n > 1) {
      var ch = function (d) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>'; };
      var pb = document.createElement("button"), nb = document.createElement("button"), ct = document.createElement("span"), dd = document.createElement("div");
      pb.type = nb.type = "button"; pb.className = "gn p"; nb.className = "gn n"; pb.setAttribute("aria-label", "Foto sebelumnya"); nb.setAttribute("aria-label", "Foto berikutnya");
      pb.innerHTML = ch("M15 5l-7 7 7 7"); nb.innerHTML = ch("M9 5l7 7-7 7"); ct.className = "gc"; ct.setAttribute("aria-live", "polite"); dd.className = "gd"; dd.setAttribute("aria-hidden", "true");
      for (var q2 = 0; q2 < n; q2++) dd.appendChild(document.createElement("i"));
      gal.appendChild(pb); gal.appendChild(nb); gal.appendChild(ct); gal.appendChild(dd);
      var upd2 = function () {
        cur2 = Math.max(0, Math.min(n - 1, Math.round(pg.scrollLeft / pg.clientWidth)));
        ct.textContent = (cur2 + 1) + "/" + n; pb.hidden = cur2 == 0; nb.hidden = cur2 == n - 1;
        [].forEach.call(dd.children, function (d, i) { d.className = i == cur2 ? "on" : ""; });
      };
      var to = function (i, smooth) { pg.scrollTo({ left: i * pg.clientWidth, behavior: smooth === false ? "auto" : "smooth" }); };
      pb.onclick = function () { userMoved = true; to(cur2 - 1); }; nb.onclick = function () { userMoved = true; to(cur2 + 1); };
      pg.addEventListener("scroll", upd2, { passive: true });
      pg.tabIndex = 0; pg.setAttribute("aria-label", "Galeri foto produk, geser untuk melihat foto lain");
      pg.addEventListener("keydown", function (e) { if (e.key == "ArrowRight") { e.preventDefault(); to(cur2 + 1); } else if (e.key == "ArrowLeft") { e.preventDefault(); to(cur2 - 1); } });
      ["pointerdown", "wheel", "touchstart", "keydown"].forEach(function (ev) { pg.addEventListener(ev, function () { userMoved = true; }, { passive: true }); });
      window.addEventListener("resize", function () { to(cur2, false); upd2(); });
      upd2();
      /* animasi petunjuk: geser ke foto 2 lalu kembali ke foto 1 (sekali tiap halaman dibuka) */
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setTimeout(function () {
          if (userMoved) return; to(1);
          setTimeout(function () { if (userMoved) return; to(0); }, 1100);
        }, 900);
      }
    } else { var o = $(".gc", gal); }

    /* lightbox: klik foto -> terbuka layar penuh dengan animasi, miring 3D, geser */
    (function () {
      var zoom = { s: 1, x: 0, y: 0 }, reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches, lb, fl, card, cimg, gl, bg, ctr, thumbs = [], idx = 0, busy = false, lastF = null;
      function ico(d) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>'; }
      function src(i) { var im = $("img", slides[i]); return im.currentSrc || im.src; }
      function fit(w, h) { var m = innerWidth < 700, s = Math.min(innerWidth * (m ? .94 : .78) / w, innerHeight * (m ? .62 : .76) / h); return { w: Math.round(w * s), h: Math.round(h * s) }; }
      function applyZ(smooth) { if (!cimg) return; cimg.style.transition = smooth && !reduce ? "transform .25s ease" : "none"; cimg.style.transform = "translate(" + zoom.x + "px," + zoom.y + "px) scale(" + zoom.s + ")"; card.style.cursor = zoom.s > 1 ? "grab" : ""; }
      function resetZ(smooth) { zoom.s = 1; zoom.x = 0; zoom.y = 0; applyZ(smooth); }
      function setSize(im) { var d = fit(im.naturalWidth || 1, im.naturalHeight || 1); card.style.width = d.w + "px"; card.style.height = d.h + "px"; }
      function ui() {
        ctr.textContent = (idx + 1) + "/" + n;
        thumbs.forEach(function (t, k) { t.className = k == idx ? "on" : ""; t.setAttribute("aria-current", k == idx ? "true" : "false"); });
        $(".lb-p", lb).hidden = idx == 0; $(".lb-nx", lb).hidden = idx == n - 1;
      }
      function show(i, dir) {
        if (busy || i < 0 || i >= n || i == idx) return; busy = true;
        var im = new Image(); im.src = src(i);
        var go = function () {
          var finish = function (a) {
            if (a) a.cancel(); resetZ(); setSize(im); cimg.src = im.src; idx = i; ui();
            if (!reduce) fl.animate([{ opacity: 0, transform: "translateX(" + dir * 70 + "px)" }, { opacity: 1, transform: "none" }], { duration: 280, easing: "cubic-bezier(.2,.8,.2,1)" });
            busy = false;
          };
          if (reduce) return finish();
          var a = fl.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateX(" + (-dir * 70) + "px)" }], { duration: 160, easing: "ease-in", fill: "forwards" });
          a.onfinish = function () { finish(a); };
        };
        if (im.complete) go(); else { im.onload = im.onerror = go; }
      }
      function open(i) {
        var thumb = $("img", slides[i]); if (lb) return;
        lastF = document.activeElement; idx = i; zoom = { s: 1, x: 0, y: 0 }; if (pg._tip) pg._tip.classList.remove("on");
        lb = document.createElement("div"); lb.className = "lb"; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true"); lb.setAttribute("aria-label", "Foto produk diperbesar");
        lb.innerHTML = '<div class="lb-bg"></div><button type="button" class="lb-x" aria-label="Tutup">' + ico("M6 6l12 12M18 6L6 18") + '</button><span class="lb-ct" aria-live="polite"></span>' +
          '<button type="button" class="lb-n lb-p" aria-label="Foto sebelumnya">' + ico("M15 5l-7 7 7 7") + '</button><button type="button" class="lb-n lb-nx" aria-label="Foto berikutnya">' + ico("M9 5l7 7-7 7") + '</button>' +
          '<div class="lb-st"><div class="lb-fl"><div class="lb-card"><img alt=""><i class="lb-gl"></i></div></div></div><div class="lb-th"></div>';
        document.body.appendChild(lb);
        fl = $(".lb-fl", lb); card = $(".lb-card", lb); cimg = $("img", card); gl = $(".lb-gl", lb); bg = $(".lb-bg", lb); ctr = $(".lb-ct", lb);
        cimg.alt = thumb.alt || "Foto produk"; cimg.src = src(i); setSize(thumb);
        var th = $(".lb-th", lb);
        if (n < 2) { th.hidden = true; $(".lb-p", lb).hidden = $(".lb-nx", lb).hidden = true; ctr.hidden = true; }
        else for (var k = 0; k < n; k++) (function (k) { var b = document.createElement("button"), im = document.createElement("img"); b.type = "button"; b.setAttribute("aria-label", "Foto " + (k + 1)); im.src = src(k); im.alt = ""; b.appendChild(im); b.onclick = function () { show(k, k > idx ? 1 : -1); }; th.appendChild(b); thumbs.push(b); })(k);
        if (n > 1) ui();
        document.documentElement.classList.add("lb-open");
        $(".lb-x", lb).focus({ preventScroll: true });
        if (!reduce) {
          var tr = thumb.getBoundingClientRect(), fr = fl.getBoundingClientRect(), s = tr.width / fr.width;
          fl.animate([{ transform: "translate(" + (tr.left + tr.width / 2 - fr.left - fr.width / 2) + "px," + (tr.top + tr.height / 2 - fr.top - fr.height / 2) + "px) scale(" + s + ")" }, { transform: "none" }], { duration: 520, easing: "cubic-bezier(.2,.85,.2,1)" });
          bg.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: "ease-out" });
          [].forEach.call(lb.querySelectorAll(".lb-x,.lb-ct,.lb-n,.lb-th"), function (e, q) { e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 260 + q * 40, easing: "ease-out", fill: "backwards" }); });
        }
        $(".lb-p", lb).onclick = function () { show(idx - 1, -1); }; $(".lb-nx", lb).onclick = function () { show(idx + 1, 1); };
        $(".lb-x", lb).onclick = close;
        var st = $(".lb-st", lb), ptr = {}, np = 0, x0 = null, pin0 = null, lastTap = 0, lx = 0, ly = 0;
        function clampZ(sm) { var w = card.clientWidth, h = card.clientHeight; zoom.s = Math.max(1, Math.min(4, zoom.s)); zoom.x = Math.min(0, Math.max(w * (1 - zoom.s), zoom.x)); zoom.y = Math.min(0, Math.max(h * (1 - zoom.s), zoom.y)); applyZ(sm); }
        function dist() { var k = Object.keys(ptr); return Math.hypot(ptr[k[0]].x - ptr[k[1]].x, ptr[k[0]].y - ptr[k[1]].y) || 1; }
        function mid() { var k = Object.keys(ptr); return { x: (ptr[k[0]].x + ptr[k[1]].x) / 2, y: (ptr[k[0]].y + ptr[k[1]].y) / 2 }; }
        st.addEventListener("pointerdown", function (e) {
          ptr[e.pointerId] = { x: e.clientX, y: e.clientY }; np++; try { st.setPointerCapture(e.pointerId); } catch (_) {}
          if (np == 2) { var r = card.getBoundingClientRect(), m = mid(); pin0 = { d: dist(), s: zoom.s, px: (m.x - r.left - zoom.x) / zoom.s, py: (m.y - r.top - zoom.y) / zoom.s }; x0 = null; }
          else if (np == 1) { x0 = e.clientX; lx = e.clientX; ly = e.clientY; }
        });
        st.addEventListener("pointermove", function (e) {
          if (!ptr[e.pointerId]) return;
          var pv = ptr[e.pointerId]; ptr[e.pointerId] = { x: e.clientX, y: e.clientY };
          if (np == 2 && pin0) { var r = card.getBoundingClientRect(), m = mid(); zoom.s = Math.max(1, Math.min(4, pin0.s * dist() / pin0.d)); zoom.x = m.x - r.left - pin0.px * zoom.s; zoom.y = m.y - r.top - pin0.py * zoom.s; clampZ(); }
          else if (np == 1 && zoom.s > 1) { zoom.x += e.clientX - pv.x; zoom.y += e.clientY - pv.y; clampZ(); }
        });
        st.addEventListener("pointerup", function (e) {
          if (!ptr[e.pointerId]) return; delete ptr[e.pointerId]; np = Math.max(0, np - 1);
          if (pin0 && np < 2) { pin0 = null; if (zoom.s < 1.05) resetZ(true); x0 = null; return; }
          if (x0 === null) return; var dx = e.clientX - x0; x0 = null;
          if (zoom.s > 1) return;
          if (dx < -50) show(idx + 1, 1); else if (dx > 50) show(idx - 1, -1);
          else if (Math.abs(dx) < 6 && Math.abs(e.clientY - ly) < 6) {
            var cr = card.getBoundingClientRect();
            if (e.clientX >= cr.left && e.clientX <= cr.right && e.clientY >= cr.top && e.clientY <= cr.bottom) {
              var t = Date.now();
              if (t - lastTap < 320 && e.pointerType != "mouse") { var r = card.getBoundingClientRect(); zoom.s = 2.6; zoom.x = -(e.clientX - r.left) * 1.6; zoom.y = -(e.clientY - r.top) * 1.6; clampZ(true); lastTap = 0; } else lastTap = t;
            } else close();
          }
        });
        st.addEventListener("pointercancel", function (e) { delete ptr[e.pointerId]; np = Math.max(0, np - 1); x0 = null; pin0 = null; });
        st.addEventListener("dblclick", function (e) { if (e.pointerType === "mouse" || !("ontouchstart" in window)) { if (zoom.s > 1) resetZ(true); } });
        bg.onclick = close;
        st.addEventListener("pointermove", function (e) {
          if (e.pointerType == "touch" || reduce) return;
          var r = card.getBoundingClientRect(), px = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), py = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
          card.style.transform = "perspective(900px) rotateY(" + ((px - .5) * 18) + "deg) rotateX(" + ((.5 - py) * 18) + "deg) scale(1.02)";
          gl.style.background = "radial-gradient(circle at " + px * 100 + "% " + py * 100 + "%, rgba(255,255,255,.42), rgba(255,255,255,0) 55%)"; gl.style.opacity = 1;
        });
        st.addEventListener("pointerleave", function () { card.style.transform = ""; gl.style.opacity = 0; });
        document.addEventListener("keydown", key);
      }
      function key(e) {
        if (!lb) return;
        if (e.key == "Escape") close();
        else if (e.key == "ArrowRight") show(idx + 1, 1);
        else if (e.key == "ArrowLeft") show(idx - 1, -1);
        else if (e.key == "Tab") { var f = [].filter.call(lb.querySelectorAll("button"), function (b) { return !b.hidden && b.offsetParent; }); if (!f.length) return; var a = f.indexOf(document.activeElement); if (e.shiftKey && a <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && a == f.length - 1) { e.preventDefault(); f[0].focus(); } }
      }
      function close() {
        if (!lb || lb.closing) return; lb.closing = true;
        var l = lb, done = function () { l.remove(); lb = null; thumbs = []; busy = false; document.documentElement.classList.remove("lb-open"); document.removeEventListener("keydown", key); if (lastF && lastF.focus) lastF.focus({ preventScroll: true }); };
        if (reduce) return done();
        pg.scrollTo({ left: idx * pg.clientWidth, behavior: "auto" });
        var thumb = $("img", slides[idx]), tr = thumb.getBoundingClientRect(), fr = fl.getBoundingClientRect(), s = tr.width / fr.width;
        card.style.transform = ""; gl.style.opacity = 0; resetZ();
        var a = fl.animate([{ transform: "none" }, { transform: "translate(" + (tr.left + tr.width / 2 - fr.left - fr.width / 2) + "px," + (tr.top + tr.height / 2 - fr.top - fr.height / 2) + "px) scale(" + s + ")" }], { duration: 360, easing: "cubic-bezier(.5,0,.2,1)", fill: "forwards" });
        bg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 360, fill: "forwards" });
        [].forEach.call(l.querySelectorAll(".lb-x,.lb-ct,.lb-n,.lb-th"), function (e) { e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: "forwards" }); });
        a.onfinish = done;
      }
      slides.forEach(function (s, i) { s.addEventListener("click", function () { open(i); }); });
    })();
    /* petunjuk klik saat mouse di atas foto (desktop): tanpa zoom */
    if (window.matchMedia("(hover:hover) and (pointer:fine)").matches) {
      var tip = document.createElement("div"); tip.className = "gtip"; tip.setAttribute("aria-hidden", "true");
      tip.innerHTML = '<span class="gtip-i"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5M11 8v6M8 11h6"/></svg><b>Klik untuk perbesar</b></span>';
      document.body.appendChild(tip); pg._tip = tip;
      slides.forEach(function (s) {
        s.addEventListener("mouseenter", function (e) { tip.style.transform = "translate(" + (e.clientX + 16) + "px," + (e.clientY + 18) + "px)"; tip.classList.add("on"); });
        s.addEventListener("mouseleave", function () { tip.classList.remove("on"); });
        s.addEventListener("mousemove", function (e) { tip.style.transform = "translate(" + (e.clientX + 16) + "px," + (e.clientY + 18) + "px)"; });
        s.addEventListener("click", function () { tip.classList.remove("on"); });
      });
    }
  }
})();
