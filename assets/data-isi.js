/* =====================================================================
   DATA ISI TOKO - kerangka kosong. Isi sendiri dengan data ASLI, lalu upload.
   Bagian yang masih kosong TIDAK tampil di website.
   Untuk melihat letak kerangkanya: buka halaman utama dengan  ?kerangka=1
   (contoh: emoneycustom.biz.id/?kerangka=1)
   ===================================================================== */
window.ISI = {

  // Ulasan pelanggan (isi dengan ulasan asli dari Shopee/TikTok/WhatsApp).
  // contoh: {nama:"Budi", isi:"Kartunya bagus, cetakan tajam.", bintang:5, produk:"Emoney Naruto"}
  REVIEWS: [],

  // Flash sale. contoh: {judul:"Flash Sale Akhir Pekan", info:"Diskon tambahan untuk e-money anime", berakhir:"2026-12-31"}
  FLASH: null,

  // Logo klien / komunitas yang pernah memesan. contoh: {nama:"Komunitas X", logo:"images/klien/x.png"}
  KLIEN: [],

  // Logo metode pembayaran. contoh: {nama:"BCA", logo:"images/bayar/bca.png"}
  BAYAR: [],

  // Terjual dan rating per produk, kunci = ID produk (angka di data katalog).
  // contoh: 12: {terjual: 150, rating: 4.9}
  EXTRA: {}
};
