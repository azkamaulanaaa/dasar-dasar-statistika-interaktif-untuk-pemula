# Dasar-Dasar Statistika

Situs pembelajaran interaktif berbahasa Indonesia untuk RPS Statistika EKU60004. Peta minggu, topik, dan sumber tersedia di halaman **Referensi**. Empat tingkat kesulitan tersedia di tiap bab. Data pada contoh dan simulasi dibuat untuk pembelajaran.

## Membuka situs

Buka `index.html` di browser modern, atau jalankan server lokal dari direktori proyek.

```sh
python3 -m http.server 8000
```

Buka <http://localhost:8000>. Situs memakai HTML, CSS, JavaScript, serta Canvas. Tidak diperlukan instalasi paket atau langkah build. Progres disimpan per browser. Jika membuka lewat `file://`, ketersediaan penyimpanan progres bergantung pada browser.

## Publikasi gratis melalui GitHub Pages

1. Buat repositori **publik** di GitHub. Unggah **isi** direktori proyek ke root cabang `main`. Pastikan `index.html` dan folder `assets/` tersedia di root.
2. Pada repositori, buka **Settings → Pages**. Pada **Build and deployment**, pilih **Deploy from a branch**, cabang `main`, dan folder `/(root)`. Simpan.
3. Setelah deployment berhasil, buka **Visit site** dari pengaturan Pages. Tautan bab memakai hash dan aset memakai jalur relatif agar proyek dapat berjalan dari subjalur repositori.

Lihat [konfigurasi sumber publikasi GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## Berkas utama

| Berkas | Isi |
| --- | --- |
| `index.html` | Struktur utama situs |
| `assets/materi.js` | Teks bab, soal, dan rujukan |
| `assets/hitung.js` | Fungsi statistik numerik |
| `assets/lab.js` | Simulasi, kalkulator, dan grafik |
| `assets/app.js` | Navigasi, pencarian, dan progres |
| `assets/style.css` | Tampilan desktop dan ponsel |

Untuk mengubah materi, sunting `materi.js` dan periksa visualisasi terkait di `lab.js`. Rujukan dicantumkan di dalam situs.

## Rumus dan dokumen Word

Halaman bab menampilkan rumus teori dan perhitungan soal sebagai MathML. Setiap persamaan disertai keterangan notasi di bawahnya. Tautan **Unduh rumus Word (OMML)** memberikan dokumen dengan objek persamaan yang dapat diedit.

Setelah menyunting TeX di `assets/materi.js`, perbarui keterangan persamaan terkait di `scripts/notasi.json`, lalu jalankan `python3 scripts/build-rumus.py` untuk memperbarui `assets/rumus.js` dan `assets/Rumus-Statistika-OMML.docx`. Gunakan opsi `--web-only` bila perubahan hanya pada keterangan web. Langkah pembaruan ini memerlukan Node.js, Pandoc, dan `python-docx`. Publikasi dari paket yang sudah dibuat menggunakan berkas statis yang tersedia di `assets/`.

## Praktik UAS dan rumus spreadsheet

Buka menu **Praktik UAS** untuk memilih Paket 21 atau 33 dan menyalin rumus sesuai sel. Setiap bab juga memiliki panel **Rumus Google Sheets dan Excel** dengan contoh rentang generik. Pilih aplikasi dan pemisah argumen di panel rumus. Panduan menggunakan alamat sel dari paket. Data responden dan data lembar latihan diisi dari berkas latihan masing-masing.

## Tabel Distribusi

Buka **Tabel Distribusi** dari navigasi samping atau beranda. Tabel Z menampilkan peluang kumulatif kiri. Tabel t dan χ² memakai peluang ekor kanan. Tabel F dapat menampilkan ekor kanan atau kiri dengan kolom untuk derajat kebebasan pembilang dan baris untuk penyebut. Hasil diperbarui saat parameter diubah atau tombol pencarian ditekan. Peluang dapat ditulis sebagai desimal atau persen. Pencarian menandai sel yang sesuai bila tersedia dan menghitung hasil untuk parameter di luar kisi tabel dalam rentang yang tercantum.

Panduan dan 20 soal beserta langkah penyelesaian disimpan di `assets/distribusi-materi.js`. Setelah mengubah persamaan atau notasinya, jalankan kembali `python3 scripts/build-rumus.py` untuk membangun MathML dan Word OMML.
