/* Keranjang Frogress Shop (localStorage "ec_cart") + pesan WhatsApp */
(function () {
  var WA = "6281213322008", KEY = "ec_cart";
  function $(s, r) { return (r || document).querySelector(s); }
  function load() { try { var a = JSON.parse(localStorage.getItem(KEY) || "[]"); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function save(a) { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {} badge(); }
  function rp(n) { return "Rp" + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, "."); }
  function badge() { var n = load().reduce(function (s, i) { return s + i.q; }, 0); document.querySelectorAll("[data-cn]").forEach(function (b) { b.textContent = n ? n : ""; }); }
  function wa(text) { return "https://wa.me/" + WA + "?text=" + encodeURIComponent(text); }
  function line(i) { return "- " + i.n + (i.o ? " (" + i.o + ")" : "") + " x" + i.q + (i.p ? " = " + rp(i.p * i.q) : " (harga: tanya admin)"); }
  badge();

  /* ===== halaman produk ===== */
  var f = $("#of");
  if (f) {
    var cfg = JSON.parse(f.getAttribute("data-cfg")), sels = [].slice.call(f.querySelectorAll("select")), qty = $("#qty"), msg = $("#sel-msg");
    var pr = $("#pv"), old = $("#pold");
    function price() {
      var v = 0, o = 0;
      if (cfg.t == "e") { var a = +sels[0].value, b = +sels[1].value; v = cfg.p[b][a]; o = cfg.o ? cfg.o[b][a] : 0; }
      else if (cfg.p.length) { var s = sels.length ? +sels[sels.length - 1].value : 0; v = cfg.p[s] || 0; o = cfg.o ? cfg.o[s] : 0; }
      return [v, o];
    }
    function optText() { return sels.map(function (s, i) { return cfg.g[i] + ": " + s.options[s.selectedIndex].text; }).join(", "); }
    function upd() {
      var p = price(), q = Math.max(1, +qty.value || 1);
      if (p[0]) { pr.textContent = rp(p[0]); var pu = $("#pu"); if (pu) pu.textContent = (!sels.length || +sels[sels.length - 1].value == 0) ? (cfg.u || "") : ""; old.textContent = p[1] && p[1] != p[0] ? rp(p[1]) : ""; msg.textContent = q > 1 ? "Total " + q + " pcs: " + rp(p[0] * q) : ""; }
    }
    sels.forEach(function (s) { s.addEventListener("change", upd); });
    qty.addEventListener("input", upd);
    f.querySelectorAll("[data-q]").forEach(function (b) { b.addEventListener("click", function () { qty.value = Math.max(1, (+qty.value || 1) + (+b.getAttribute("data-q"))); upd(); }); });
    function item() { var p = price(); return { id: cfg.id, n: cfg.n, o: optText(), p: p[0], q: Math.max(1, +qty.value || 1), i: cfg.i, s: cfg.s }; }
    var add = $("#add");
    if (add) add.addEventListener("click", function () {
      var a = load(), it = item(), hit = a.filter(function (x) { return x.id == it.id && x.o == it.o; })[0];
      if (hit) hit.q += it.q; else a.push(it);
      save(a); msg.textContent = "Ditambahkan ke keranjang. ";
      var l = document.createElement("a"); l.href = $("#tocart").href; l.textContent = "Lihat keranjang"; msg.appendChild(l);
    });
    var buy = $("#buy");
    if (buy) buy.addEventListener("click", function (e) { e.preventDefault(); var it = item(); window.open(wa("Halo Frogress Shop, saya mau pesan:\n" + line(it) + "\n\nMohon info lanjutannya. Terima kasih."), "_blank", "noopener"); });
    upd();
  }

  /* ===== halaman keranjang ===== */
  var box = $("#cart");
  if (box) {
    function draw() {
      var a = load();
      if (!a.length) { box.innerHTML = '<p>Keranjang masih kosong.</p><div class="cta"><a class="btn" href="' + box.getAttribute("data-shop") + '">Lihat produk</a></div>'; return; }
      var tot = 0, unk = false;
      var h = a.map(function (i, x) {
        if (i.p) tot += i.p * i.q; else unk = true;
        return '<div class="ci"><img src="' + (i.i ? box.getAttribute("data-root") + i.i : "") + '" alt="" width="72" height="72"><div><b><a href="' + box.getAttribute("data-root") + "produk/" + i.s + '.html">' + i.n.replace(/</g, "&lt;") + '</a></b><small>' + i.o.replace(/</g, "&lt;") + '</small><br><small>' + (i.p ? rp(i.p) : "Harga: tanya admin") + '</small></div>' +
          '<div><div class="qt"><button type="button" data-d="-1" data-x="' + x + '" aria-label="Kurangi">-</button><input type="number" min="1" value="' + i.q + '" data-x="' + x + '" aria-label="Jumlah" style="width:48px;border:0;text-align:center;background:transparent;color:inherit"><button type="button" data-d="1" data-x="' + x + '" aria-label="Tambah">+</button></div><br><button class="rm" type="button" data-r="' + x + '">Hapus</button></div></div>';
      }).join("");
      h += '<div class="tot"><span>Total</span><span>' + rp(tot) + (unk ? " + item tanya admin" : "") + '</span></div><label for="cat" style="font-weight:600;font-size:13.5px">Catatan (opsional)</label><textarea id="cat" rows="2" style="width:100%;margin:4px 0 14px;padding:10px;border-radius:12px;border:1px solid var(--bd);background:var(--bg);color:var(--tx);font:inherit"></textarea>' +
        '<div class="cta"><a class="btn" id="co" href="#">Pesan lewat WhatsApp</a><button class="btn o" id="clr" type="button">Kosongkan</button></div><p class="meta">Harga final dan ongkos kirim dikonfirmasi admin lewat WhatsApp. Kirim juga desainmu di chat.</p>';
      box.innerHTML = h;
      $("#co").addEventListener("click", function (e) {
        e.preventDefault(); var c = ($("#cat").value || "").trim();
        window.open(wa("Halo Frogress Shop, saya mau pesan:\n" + a.map(line).join("\n") + "\n\nTotal: " + rp(tot) + (unk ? " + item tanya admin" : "") + (c ? "\nCatatan: " + c : "") + "\n\nTerima kasih."), "_blank", "noopener");
      });
      $("#clr").addEventListener("click", function () { save([]); draw(); });
    }
    box.addEventListener("click", function (e) {
      var t = e.target, a = load();
      if (t.getAttribute("data-r") != null) { a.splice(+t.getAttribute("data-r"), 1); save(a); draw(); }
      else if (t.getAttribute("data-d") != null) { var x = +t.getAttribute("data-x"); a[x].q = Math.max(1, a[x].q + +t.getAttribute("data-d")); save(a); draw(); }
    });
    box.addEventListener("change", function (e) { var t = e.target; if (t.type == "number") { var a = load(); a[+t.getAttribute("data-x")].q = Math.max(1, +t.value || 1); save(a); draw(); } });
    draw();
  }
})();
