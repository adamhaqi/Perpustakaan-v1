# TODO — Pustaka Cilik Production Readiness

## Fondasi platform dan autentikasi
- [x] Server dan managed database diaktifkan pada project configuration; deployment contract memakai Dockerfile dan health endpoint.
- [x] Login menggunakan Manus OAuth bawaan starter dan tidak lagi menganggap query string atau localStorage sebagai autentikasi.
- [ ] Sesi login, logout, loading, error, sesi kedaluwarsa, dan state logged-out tersedia pada UI.
- [x] Setiap pengguna dapat masuk sebagai Administrator, Pustakawan, Guru, atau Murid berdasarkan role database yang tervalidasi server; Administrator dapat menetapkan role melalui Data Anggota.
- [x] URL langsung ke halaman atau mutation terlarang ditolak oleh server, bukan hanya disembunyikan dari sidebar.

## Role dan hak akses
- [x] Administrator dapat mengelola katalog, anggota, peminjaman, pengembalian, denda, kunjungan, usulan, notifikasi, web, akun role, dan hak akses server; upload logo serta pengelolaan credential masih terbuka.
- [x] Pustakawan dapat mengelola katalog, anggota, peminjaman, pengembalian, denda, kunjungan, dan usulan, tetapi tidak dapat mengatur password atau hak akses.
- [x] Guru hanya dapat melihat koleksi, aktivitas, peminjaman, dan kunjungan yang relevan dengan kelas binaannya pada query server; tampilan aktivitas masih memakai sebagian data contoh.
- [x] Murid hanya dapat melihat profil, pinjaman, denda, pengembalian, dan usul judul miliknya sendiri; Murid tidak melihat dashboard admin.
- [x] Perubahan hak akses disimpan dan dicatat pada audit log.

## Katalog buku dan DDC
- [ ] Buku menyimpan judul, penulis, penerbit, tahun terbit, kode DDC, kategori DDC, kelas pembaca, deskripsi, asal buku, dan cover.
- [x] Judul buku dan eksemplar buku dipisahkan; setiap eksemplar memiliki kode inventaris, kondisi, rak, dan status.
- [ ] Kategori filter memakai 000 Karya Umum, 100 Filsafat dan Psikologi, 200 Agama, 300 Ilmu-Ilmu Sosial, 400 Bahasa, 500 Ilmu Pengetahuan Alam dan Matematika, 600 Teknologi dan Ilmu-Ilmu Terapan, 700 Seni/Hiburan/Olahraga, 800 Sastra, dan 900 Geografi dan Sejarah.
- [ ] DDC disimpan sebagai data buku dan tidak hanya ditebak dari kata pada judul.
- [ ] Pencarian, filter DDC, filter kelas, status ketersediaan, sorting, pagination, debounce, dan URL query bekerja konsisten dengan jumlah hasil aktual; sebagian filter masih perlu disinkronkan penuh ke URL.
- [ ] Administrator/Pustakawan dapat tambah, ubah, arsipkan, dan melihat detail buku dengan validasi server.
- [ ] Ekspor buku menghasilkan CSV/XLSX dengan kolom Judul Buku, Penulis, Penerbit, Jumlah Eksemplar, Asal Buku, dan Tahun Terbit, mengikuti filter aktif dan encoding Excel yang benar.

## Anggota, kelas, dan akun
- [ ] Profil anggota memiliki identitas, email, role, status aktif, nomor induk bila relevan, kelas, dan relasi wali kelas.
- [ ] Guru dapat melihat nama, wali kelas, bidang ajar, serta murid kelas binaannya.
- [ ] Murid dapat melihat nama dan kelas serta hanya data transaksinya sendiri.
- [ ] Administrator/Pustakawan dapat mencari, memfilter, menambah, mengubah, menonaktifkan, dan melihat riwayat anggota sesuai permission.
- [ ] Setiap pengguna dapat mengganti email dan password sendiri dengan validasi password lama.
- [ ] Administrator dapat mereset akun lain melalui flow aman dengan password sementara/token sekali pakai; password tidak ditampilkan sebagai plaintext.
- [ ] Lupa password, reset token kedaluwarsa, rate limit, dan konfirmasi akun tersedia.

## Peminjaman, pengembalian, dan denda
- [x] Murid dapat memilih durasi pinjam 3, 7, atau 14 hari dari detail buku; sistem memilih eksemplar yang tersedia.
- [x] Peminjaman menyimpan anggota, eksemplar, tanggal pinjam, jatuh tempo, status, dan aktor pencatat.
- [x] Administrator/Pustakawan dapat mencatat peminjaman, melihat kondisi buku, peminjam, batas pengembalian, dan denda melalui API.
- [ ] Murid dapat melihat tabel tanggal pinjam, tanggal kembali, judul, denda, status, dan aksi pengembalian miliknya sendiri.
- [x] Pengembalian menyimpan waktu server, kondisi buku saat kembali, stok, aktor, dan riwayat status.
- [x] Denda dihitung berdasarkan keterlambatan dan aturan denda tersimpan; pembayaran/penghapusan denda belum memiliki flow terpisah.
- [x] Transaksi stok dan peminjaman atomic sehingga stok tidak minus dan eksemplar terakhir tidak dipinjam dua kali.
- [x] Notifikasi peminjaman baru dan usulan disimpan ke database serta tampil di topbar; notifikasi pengembalian/keterlambatan masih perlu dilengkapi.

## Absen kunjungan
- [ ] Administrator/Pustakawan dapat mencari anggota dan mencatat kunjungan beserta keperluan.
- [x] Kunjungan baru berstatus Di Dalam; tombol Absen Keluar mengubahnya menjadi Selesai dan menyimpan waktu keluar.
- [x] Sistem mencegah kunjungan aktif ganda untuk orang yang sama.
- [ ] Riwayat dapat difilter berdasarkan tanggal, peran, kelas, status, dan anggota.
- [ ] Tersedia rekap harian/mingguan/bulanan serta ekspor laporan kunjungan.
- [ ] Guru hanya melihat rekap kunjungan kelas yang menjadi tanggung jawabnya.

## Usul judul dan notifikasi
- [x] Murid dapat mengusulkan judul dari tampilan publik setelah login.
- [ ] Murid hanya dapat melihat usulan miliknya; agregat publik tidak membocorkan identitas murid.
- [x] Administrator/Pustakawan dapat meninjau, menyetujui, dan mengubah status usulan melalui API; penolakan/catatan perlu diuji lebih lanjut di UI.
- [ ] Notifikasi memiliki penerima, status dibaca, waktu, tipe, dan tautan ke data terkait; tidak memakai satu key localStorage global.

## Pengaturan web dan admin
- [ ] Administrator dapat mengubah nama perpustakaan, slogan, primary color, secondary color, dan font; logo belum memakai upload storage produksi.
- [ ] Upload logo memvalidasi MIME, ukuran, dimensi, storage, fallback, dan revocation object URL.
- [ ] Password default hanya berada di Pengaturan Administrator dan menggunakan flow aman, bukan plaintext.
- [ ] Pusat Bantuan memiliki konten, kontak, dan arahan eskalasi per role.
- [ ] Dashboard menampilkan angka dari database: total judul, total eksemplar, anggota aktif, buku favorit, transaksi, pengunjung, dan usulan.
- [ ] Tanggal dashboard mengikuti timezone sekolah/perangkat secara konsisten.
- [ ] Semua card pengingat membuka detail yang benar dan memiliki state kosong/error.

## UX, aksesibilitas, dan responsivitas
- [ ] Semua halaman memiliki loading, empty, error, retry, success, validation, dan offline/error handling yang sesuai.
- [ ] Aksi hapus, reset password, ubah role, ubah permission, pengembalian, penghapusan denda, dan perubahan data penting memiliki confirmation dialog.
- [ ] Tabel memiliki caption, scope header, keyboard access, dan alternatif card pada mobile.
- [ ] Semua control icon-only memiliki aria-label; menu/filter memiliki aria-expanded/controls; focus trap dan Escape tersedia pada drawer/dialog.
- [ ] Kontras memenuhi WCAG AA, status tidak hanya mengandalkan warna, font minimum nyaman dibaca, dan reduced motion didukung.
- [ ] Tidak ada angka hard-coded yang bertentangan dengan database, `alert()` yang mengganggu, atau timer/object URL yang bocor.

## Keamanan, operasi, dan kualitas
- [ ] Input inti sudah divalidasi server-side dengan Zod; CSP/security headers, rate limit, CSRF strategy, sanitasi file, dan upload ACL perlu hardening sebelum publish.
- [ ] Password di-hash, session cookie mengikuti kontrak Preview `webdev_app_session` dengan `SameSite=None; Secure`, dan server memvalidasi identitas Manus.
- [ ] Foreign key, unique/index constraint, migration, seed, audit retention, backup/export, error tracking, structured logging, dan health check tersedia.
- [ ] Data anak diminimalkan dan memiliki kebijakan retensi, consent/wali bila diperlukan, masking PII, dan prosedur penghapusan/export.
- [ ] Unit test backend lulus; test e2e role, direct URL, stok race, denda/timezone, export, upload, mobile keyboard/focus, dan accessibility masih perlu ditambahkan.
- [x] `pnpm check`, `pnpm test`, `pnpm build`, migration, health endpoint, dan route manifest lulus; smoke test empat role serta build container/publish masih harus dilakukan.
- [ ] Checkpoint produksi siap; publish publik dilakukan hanya setelah acceptance final pengguna.
