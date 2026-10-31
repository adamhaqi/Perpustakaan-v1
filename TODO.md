# TODO — Pustaka Cilik Mockup

## Filter, login, dan navigasi publik
- [x] Filter koleksi sudah bisa digunakan berdasarkan kategori umum.
- [x] Filter Kategori menggunakan kode DDC dan nama bidang: 000 Karya Umum, 100 Filsafat dan Psikologi, 200 Agama, 300 Ilmu-Ilmu Sosial, 400 Bahasa, 500 Ilmu Pengetahuan Alam dan Matematika, 600 Teknologi dan Ilmu-Ilmu Terapan, 700 Seni/Hiburan/Olahraga, 800 Sastra, dan 900 Geografi dan Sejarah.
- [x] Tombol di kanan atas website publik diberi label Masuk.
- [x] Login menggunakan satu dropdown untuk memilih Administrator, Pustakawan, Guru, atau Murid.
- [x] Setiap role dapat login dan diarahkan ke area sesuai perannya.
- [x] Setelah login, Murid melihat tampilan publik Pustaka Cilik dengan menu Daftar pinjam buku dan Usul judul buku di header.
- [x] Menu Denda terpisah dihapus; denda tampil di dalam daftar pinjam buku.

## Dashboard dan pengingat
- [x] Dashboard Administrator menghilangkan tombol Tambah Buku.
- [x] Dashboard Administrator menampilkan Total Judul Buku, Total Eksemplar, Anggota Aktif, dan Buku Favorit.
- [x] Tanggal Dashboard mengikuti kalender perangkat secara otomatis.
- [x] Card Pengembalian pada Pengingat membuka menu Peminjaman dan menampilkan data terkait.
- [x] Card Buku Baru Menunggu membuka menu Daftar Usul Buku dan menampilkan data usulan.
- [x] Card Pesan Anggota dihilangkan dari Pengingat.
- [x] Tautan Lihat semua pada aktivitas Dashboard membuka menu Peminjaman.

## Buku dan anggota
- [x] Menu Kelola Buku memiliki tombol eksport data dengan kolom Judul Buku, Penulis, Penerbit, Jumlah Eksemplar, Asal Buku, dan Tahun Terbit; tombol berada di ujung kanan toolbar setelah pencarian dan filter status.
- [x] Data contoh buku memiliki metadata penerbit, eksemplar, asal buku, dan kode DDC agar eksport serta filter dapat diperagakan.
- [x] Data Anggota dapat menampilkan informasi sekilas anggota yang dipilih: Guru menampilkan nama, wali kelas, dan bidang guru; Siswa menampilkan nama dan kelas.
- [x] Administrator dan Pustakawan memiliki menu Absen Kunjungan untuk mencatat pengunjung dan melihat log kunjungan harian.
- [x] Kunjungan berstatus Di Dalam dapat diubah menjadi Selesai melalui tombol Absen Keluar; waktu keluar ikut tercatat.
- [x] Margin dan padding halaman Absen Kunjungan dirapikan untuk desktop dan mobile.

## Peminjaman dan denda
- [x] Tombol Catat Peminjaman dapat membuka dan menyimpan simulasi pencatatan peminjaman.
- [x] Murid dapat memilih durasi pinjam 3, 7, atau 14 hari dari detail buku, lalu masuk ke daftar pinjaman publik.
- [x] Murid dapat mengembalikan buku dari daftar pinjaman; tabel memuat tanggal pinjam, tanggal kembali, judul buku, denda, status, dan aksi.
- [x] Peminjaman memiliki pengaturan denda berdasarkan keterlambatan pengembalian.

## Pengaturan akun dan informasi web
- [x] Informasi Web menyediakan upload logo dan preview logo yang digunakan.
- [x] Setiap akun dapat mengatur email dan password masing-masing.
- [x] Administrator dapat mengatur email/password semua akun serta meresetnya ke default.
- [x] Notifikasi mockup peminjaman, pengembalian, dan usul judul disimpan untuk diteruskan ke Administrator, Pustakawan, dan Guru.

## Fondasi mockup sebelumnya
- [x] Empat role: Administrator, Pustakawan, Guru, dan Murid.
- [x] Dashboard menggantikan Ringkasan pada sidebar role.
- [x] Administrator/Pustakawan memiliki Peminjaman; Murid dapat meminjam dan mengusulkan buku; Guru dapat melihat aktivitas murid.
- [x] Usul judul Murid menggunakan tampilan website publik, bukan layout Dashboard admin.
- [x] Password Default hanya berada di Pengaturan Administrator; Import Data tidak tampil sebagai menu sidebar.
- [x] Form buku memiliki DDC otomatis, kelas, penerbit, eksemplar, dan asal buku.
- [x] Layout full-width dengan batas max-width dan margin yang rapi.
- [ ] Semua perubahan masih berupa simulasi mockup sampai disetujui untuk dibuat menjadi website produksi dengan backend.
