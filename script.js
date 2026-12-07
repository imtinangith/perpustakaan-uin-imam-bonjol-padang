//  DATA KOLEKSI CONTOH 
const koleksi = [
 id: 1, judul: "Siti Nurbaya", penulis: "Marah Rusli", kategori: "Sastra Klasik", tahun: 1922 },
  { id: 2, judul: "Tenggelamnya Kapal Van Der Wijck", penulis: "Hamka", kategori: "Sastra Klasik", tahun: 1938 },
  { id: 3, judul: "Ronggeng Dukuh Paruk", penulis: "Ahmad Tohari", kategori: "Novel", tahun: 1982 },
  { id: 4, judul: "Cantik Itu Luka", penulis: "Eka Kurniawan", kategori: "Novel", tahun: 2002 },
  { id: 5, judul: "Hujan", penulis: "Tere Liye", kategori: "Novel", tahun: 2016 }
];

const KUNCI = "pinjamanUinib";
const LAMA_PINJAM_HARI = 7;

let kataCari = "";
let kategoriDipilih = "";

//  PENYIMPANAN (localStorage)
function ambilPinjaman() {
  try {
    return JSON.parse(localStorage.getItem(KUNCI)) || [];
  } catch (e) {
    return [];
  }
}

function simpanPinjaman(data) {
  try {
    localStorage.setItem(KUNCI, JSON.stringify(data));
  } catch (e) {
    alert("Data tidak dapat disimpan di browser ini.");
  }
}

function sedangDipinjam(idBuku) {
  return ambilPinjaman().some(function (p) {
    return p.idBuku === idBuku && !p.kembali;
  });
}

function cariBuku(id) {
  return koleksi.find(function (b) { return b.id === id; });
}

//  FUNGSI BANTU
function buatEl(tag, teks, kelas) {
  var e = document.createElement(tag);
  if (teks !== undefined) e.textContent = teks;
  if (kelas) e.className = kelas;
  return e;
}

function hariIni() {
  var d = new Date();
  var bln = String(d.getMonth() + 1).padStart(2, "0");
  var tgl = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + bln + "-" + tgl;
}

function formatTanggal(str) {
  var p = str.split("-");
  return new Date(p[0], p[1] - 1, p[2]).toLocaleDateString("id-ID", {
    day: "numeric", month: "long", year: "numeric"
  });
}

function terlambat(p) {
  if (p.kembali) return false;
  var q = p.tanggalPinjam.split("-");
  var tempo = new Date(q[0], q[1] - 1, +q[2] + LAMA_PINJAM_HARI);
  return new Date() > tempo;
}

// AKSI
function pinjamBuku(idBuku, nama, nim, tanggal) {
  var data = ambilPinjaman();
  data.push({
    kode: Date.now() + "-" + idBuku,
    idBuku: idBuku,
    nama: nama,
    nim: nim,
    tanggalPinjam: tanggal,
    kembali: false
  });
  simpanPinjaman(data);
  segarkan();
}

function kembalikanBuku(kode) {
  var data = ambilPinjaman();
  data.forEach(function (p) {
    if (p.kode === kode) p.kembali = true;
  });
  simpanPinjaman(data);
  segarkan();
}

function hapusSemuaData() {
  if (!confirm("Hapus semua data peminjaman di browser ini?")) return;
  try {
    localStorage.removeItem(KUNCI);
  } catch (e) {}
  segarkan();
}

//  TAMPILAN 
function tampilStatistik() {
  var total = koleksi.length;
  var dipinjam = koleksi.filter(function (b) { return sedangDipinjam(b.id); }).length;
  document.getElementById("statTotal").textContent = total;
  document.getElementById("statDipinjam").textContent = dipinjam;
  document.getElementById("statTersedia").textContent = total - dipinjam;
}

function tampilKoleksi() {
  var wadah = document.getElementById("daftarKoleksi");
  wadah.textContent = "";

  var kata = kataCari.toLowerCase();
  var hasil = koleksi.filter(function (b) {
    var cocokKata = (b.judul + " " + b.penulis + " " + b.kategori).toLowerCase().indexOf(kata) !== -1;
    var cocokKategori = kategoriDipilih === "" || b.kategori === kategoriDipilih;
    return cocokKata && cocokKategori;
  });

  if (hasil.length === 0) {
    wadah.appendChild(buatEl("p", "Koleksi tidak ditemukan."));
    return;
  }

  hasil.forEach(function (b) {
    var kartu = buatEl("div", undefined, "kartu-buku");
    kartu.appendChild(buatEl("h4", b.judul));
    kartu.appendChild(buatEl("p", b.penulis + " (" + b.tahun + ")"));
    kartu.appendChild(buatEl("p", "Kategori: " + b.kategori));

    var tombol = buatEl("button");
    tombol.type = "button";
    if (sedangDipinjam(b.id)) {
      tombol.textContent = "Sedang dipinjam";
      tombol.disabled = true;
    } else {
      tombol.textContent = "Pinjam";
      tombol.addEventListener("click", function () {
        document.getElementById("pilihBuku").value = b.id;
        document.getElementById("peminjaman").scrollIntoView();
        document.getElementById("nama").focus();
      });
    }
    kartu.appendChild(tombol);
    wadah.appendChild(kartu);
  });
}

function isiPilihanBuku() {
  var pilih = document.getElementById("pilihBuku");
  pilih.textContent = "";

  var tersedia = koleksi.filter(function (b) { return !sedangDipinjam(b.id); });
  if (tersedia.length === 0) {
    var kosong = buatEl("option", "Semua buku sedang dipinjam");
    kosong.value = "";
    pilih.appendChild(kosong);
    return;
  }

  tersedia.forEach(function (b) {
    var o = buatEl("option", b.judul + " - " + b.penulis);
    o.value = b.id;
    pilih.appendChild(o);
  });
}

function tampilPinjaman() {
  var isi = document.getElementById("isiTabel");
  isi.textContent = "";

  var data = ambilPinjaman();
  if (data.length === 0) {
    var baris0 = buatEl("tr");
    var sel0 = buatEl("td", "Belum ada data peminjaman.");
    sel0.colSpan = 5;
    baris0.appendChild(sel0);
    isi.appendChild(baris0);
    return;
  }

  data.slice().reverse().forEach(function (p) {
    var buku = cariBuku(p.idBuku);
    var telat = terlambat(p);
    var status = p.kembali ? "Dikembalikan" : (telat ? "Terlambat" : "Dipinjam");

    var baris = buatEl("tr");
    baris.appendChild(buatEl("td", buku ? buku.judul : "(buku tidak ditemukan)"));
    baris.appendChild(buatEl("td", p.nama + " (" + p.nim + ")"));
    baris.appendChild(buatEl("td", formatTanggal(p.tanggalPinjam)));
    baris.appendChild(buatEl("td", status, telat ? "terlambat" : ""));

    var aksi = buatEl("td");
    if (!p.kembali) {
      var tombol = buatEl("button", "Kembalikan");
      tombol.type = "button";
      tombol.addEventListener("click", function () { kembalikanBuku(p.kode); });
      aksi.appendChild(tombol);
    }
    baris.appendChild(aksi);
    isi.appendChild(baris);
  });
}

function segarkan() {
  tampilStatistik();
  tampilKoleksi();
  isiPilihanBuku();
  tampilPinjaman();
}

//  STATUS BUKA / TUTUP (WIB) 
function tampilStatusBuka() {
  var layanan = document.querySelector("#layanan");
  var sekarang = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Jakarta" }));
  var hari = sekarang.getDay();
  var jam = sekarang.getHours() + sekarang.getMinutes() / 60;
  var buka = hari >= 1 && hari <= 5 && jam >= 7 && jam < 17;

  var status = buatEl("p", buka ? "Status saat ini: BUKA" : "Status saat ini: TUTUP");
  status.style.fontWeight = "bold";
  status.style.color = buka ? "#1f7a4d" : "#b3261e";
  layanan.querySelector("h2").insertAdjacentElement("afterend", status);
}

//  MENU AKTIF SAAT SCROLL
function aktifkanMenuScroll() {
  var linkMenu = document.querySelectorAll("nav a");
  var daftar = [];

  linkMenu.forEach(function (link) {
    var target = document.querySelector(link.getAttribute("href"));
    if (target) daftar.push({ link: link, el: target });
  });

  function tandai() {
    var posisi = window.scrollY + 80;
    var aktif = null;
    daftar.forEach(function (item) {
      if (item.el.offsetTop <= posisi) aktif = item;
    });
    linkMenu.forEach(function (l) { l.classList.remove("aktif"); });
    if (aktif) aktif.link.classList.add("aktif");
  }

  window.addEventListener("scroll", tandai);
  tandai();
}

//  TOMBOL KEMBALI KE ATAS 
function buatTombolAtas() {
  var tombol = buatEl("button", "↑");
  tombol.type = "button";
  tombol.setAttribute("aria-label", "Kembali ke atas");
  tombol.style.cssText =
    "position:fixed;right:20px;bottom:20px;width:44px;height:44px;" +
    "border-radius:50%;font-size:1.2rem;display:none;z-index:100;padding:0;";
  document.body.appendChild(tombol);

  tombol.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  window.addEventListener("scroll", function () {
    tombol.style.display = window.scrollY > 300 ? "block" : "none";
  });
}

//  JALANKAN SAAT HALAMAN SIAP 
document.addEventListener("DOMContentLoaded", function () {

  // Isi pilihan kategori
  var pilihKategori = document.getElementById("pilihKategori");
  var kategoriUnik = [];
  koleksi.forEach(function (b) {
    if (kategoriUnik.indexOf(b.kategori) === -1) kategoriUnik.push(b.kategori);
  });
  kategoriUnik.forEach(function (k) {
    var o = buatEl("option", k);
    o.value = k;
    pilihKategori.appendChild(o);
  });

  // Pencarian dan filter
  var inputCari = document.getElementById("inputCari");
  document.getElementById("formCari").addEventListener("submit", function (e) {
    e.preventDefault();
    kataCari = inputCari.value.trim();
    tampilKoleksi();
  });
  inputCari.addEventListener("input", function () {
    kataCari = inputCari.value.trim();
    tampilKoleksi();
  });
  pilihKategori.addEventListener("change", function () {
    kategoriDipilih = pilihKategori.value;
    tampilKoleksi();
  });

  // Formulir peminjaman
  var tanggal = document.getElementById("tanggal");
  tanggal.value = hariIni();

  document.getElementById("formPinjam").addEventListener("submit", function (e) {
    e.preventDefault();
    var pesan = document.getElementById("pesanForm");
    var idBuku = parseInt(document.getElementById("pilihBuku").value, 10);
    var nama = document.getElementById("nama").value.trim();
    var nim = document.getElementById("nim").value.trim();

    pesan.style.color = "#b3261e";
    if (!idBuku || sedangDipinjam(idBuku)) {
      pesan.textContent = "Pilih buku yang tersedia terlebih dahulu.";
      return;
    }
    if (nama === "") {
      pesan.textContent = "Nama wajib diisi.";
      return;
    }
    if (!/^[0-9]{6,15}$/.test(nim)) {
      pesan.textContent = "NIM harus berupa angka (6-15 digit).";
      return;
    }
    if (tanggal.value === "") {
      pesan.textContent = "Tanggal pinjam wajib diisi.";
      return;
    }

    pinjamBuku(idBuku, nama, nim, tanggal.value);
    pesan.style.color = "#1f7a4d";
    pesan.textContent = "Peminjaman berhasil dicatat.";
    document.getElementById("nama").value = "";
    document.getElementById("nim").value = "";
    tanggal.value = hariIni();
  });