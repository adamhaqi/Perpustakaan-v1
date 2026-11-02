# Rencana Produksi — Pustaka Cilik

## Tujuan
Mengubah Pustaka Cilik dari mockup dengan data hard-coded menjadi website perpustakaan SD yang siap diuji untuk produksi, dengan login Manus OAuth, role/permission server-side, database managed, katalog buku, anggota, eksemplar, peminjaman, pengembalian, denda, absen kunjungan, usulan buku, notifikasi, pengaturan web, dan audit log.

## Keputusan arsitektur
- Stack dipertahankan: React + Vite di client, Express + tRPC di server, Drizzle ORM + MySQL managed di database.
- Login menggunakan Manus OAuth bawaan starter. Role aplikasi disimpan pada database, bukan dari URL atau localStorage.
- `protectedProcedure` menjadi dasar semua operasi privat; middleware permission tambahan membatasi Administrator, Pustakawan, Guru, dan Murid.
- Data permanen disimpan di database; file logo/sampul memakai storage proyek atau URL aset yang tervalidasi.
- Satu sekolah/perpustakaan menjadi boundary awal. Struktur data disiapkan agar dapat diperluas ke multi-sekolah tanpa mencampur data anggota.
- Publish tidak dijalankan pada tahap ini. Build/deploy contract disiapkan dan divalidasi; publikasi dilakukan setelah acceptance final.

## Tahap implementasi
1. Fondasi konfigurasi: aktifkan Server + Database, siapkan migrasi, auth hook, error/loading state, dan route guard UX.
2. Model domain: users/roles/permissions, profiles, classes, books, copies, loans, returns, fines, visits, suggestions, notifications, settings, audit logs.
3. API aman: query/mutation tRPC dengan Zod validation, server-side RBAC/scoping, transaksi atomic untuk stok/peminjaman/pengembalian.
4. UI produksi: ganti array hard-coded dengan query API, bangun CRUD buku/anggota, workflow loan/return/fine/visit/suggestion/settings, dan export CSV.
5. Quality: konsistensi angka/DDC, loading/error/empty states, confirmation dialog, accessibility, mobile tables, reduced motion, dan direct-route handling.
6. Validasi: TypeScript, unit/integration tests, build container, health endpoint, manifest route, smoke test role, dan review read-only.
7. Handoff siap publish: checkpoint canonical, config deploy, status blockers, dan persetujuan publikasi terpisah.

## Struktur proyek target
- `client/src/pages/`: halaman publik, dashboard role, katalog, anggota, sirkulasi, kunjungan, pengaturan.
- `client/src/components/`: guard, dialog, table, form, state loading/error/empty, dan komponen aksesibilitas.
- `server/routers.ts`: API tRPC domain dan permission.
- `server/db.ts`: query reusable dan transaction helper.
- `server/_core/`: auth, context, Express, storage, error boundary server.
- `drizzle/schema.ts`, `drizzle/migrations/`: schema domain dan migration history.
- `shared/`: enum, schema input/output, dan konstanta lintas client/server.
- `client/public/manus-routes.json`: manifest seluruh halaman.

## Design yang dipertahankan
- **Design movement:** playful editorial library — perpaduan perpustakaan anak, kartu indeks, dan scrapbook modern.
- **Core principles:** ramah anak tanpa kekanak-kanakan, terbaca untuk guru/pustakawan, data penting selalu terlihat, dan aksi penting selalu memberi feedback.
- **Color philosophy:** coral sebagai energi dan CTA, mint/blue sebagai rasa aman dan status, lilac sebagai eksplorasi; warna tidak menjadi satu-satunya penanda status.
- **Layout paradigm:** full-width workspace dengan batas konten responsif, sidebar role yang stabil, dan panel data yang bernafas.
- **Signature elements:** kartu sampul buku berwarna, chip status berbentuk kapsul, dan aksen bintang/awan yang hanya dipakai pada area publik.
- **Interaction:** aksi yang mengubah data memakai dialog/konfirmasi, optimistic state hanya jika dapat rollback, dan toast selalu menjelaskan hasil nyata.
- **Animation:** ringan, cepat, menghormati `prefers-reduced-motion`; tidak ada gerakan yang mengganggu tabel/form.
- **Typography:** heading editorial bulat dan besar; body sans-serif yang jelas dengan minimum ukuran baca yang layak.
- **Brand essence:** perpustakaan SD yang membuat anak ingin kembali membaca — ceria, hangat, teratur.
- **Brand voice:** mengajak dan jelas, misalnya “Yuk cari cerita berikutnya” dan “Buku sudah kembali ke rak.”
