import { eq } from "drizzle-orm";
import { bookCopies, books, fineSettings, permissions, users, webSettings } from "../drizzle/schema";
import { getDb } from "./db";
import { hashPassword } from "./_core/localAuth";

const sampleBooks = [
  { title: "Petualangan Kiko di Hutan Pelangi", author: "Nadia Prameswari", publisher: "Bintang Kecil Press", publicationYear: 2024, ddcCode: "800", ddcLabel: "Sastra", classLevel: "Kelas 1–3", category: "Cerita & Dongeng", description: "Kiko si kelinci kecil belajar tentang keberanian dan menolong teman.", origin: "Pembelian", shelf: "A-03", copies: 12 },
  { title: "Sains Itu Seru!", author: "Bimo Aditya", publisher: "Ilmu Anak Nusantara", publicationYear: 2023, ddcCode: "500", ddcLabel: "Ilmu Pengetahuan Alam dan Matematika", classLevel: "Kelas 3–6", category: "Sains & Alam", description: "Eksperimen sederhana dan fakta menakjubkan tentang dunia sekitar.", origin: "Hibah", shelf: "B-11", copies: 10 },
  { title: "Atlas Dunia untuk Anak", author: "Raka Mahendra", publisher: "Peta Cilik", publicationYear: 2024, ddcCode: "900", ddcLabel: "Geografi dan Sejarah", classLevel: "Kelas 4–6", category: "Pengetahuan", description: "Yuk keliling dunia dan mengenal benua, hewan, makanan, serta budaya.", origin: "Pembelian", shelf: "C-08", copies: 8 },
  { title: "Piko Belajar Menabung", author: "Dewi Lestari", publisher: "Rumah Cerita", publicationYear: 2022, ddcCode: "300", ddcLabel: "Ilmu-Ilmu Sosial", classLevel: "Kelas 1–3", category: "Kehidupan Sehari-hari", description: "Cerita ringan tentang kebiasaan menabung dan berbagi.", origin: "Sumbangan", shelf: "A-12", copies: 9 },
  { title: "Bintang di Dalam Kantong", author: "Maya Rembulan", publisher: "Bintang Kecil Press", publicationYear: 2024, ddcCode: "800", ddcLabel: "Sastra", classLevel: "Kelas 2–4", category: "Cerita & Dongeng", description: "Kisah hangat tentang persahabatan dan imajinasi.", origin: "Hibah", shelf: "A-14", copies: 7 },
  { title: "Ensiklopedia Hewan Hebat", author: "Luna Kartika", publisher: "Pustaka Fauna", publicationYear: 2023, ddcCode: "500", ddcLabel: "Ilmu Pengetahuan Alam dan Matematika", classLevel: "Semua", category: "Sains & Alam", description: "Mengenal hewan-hewan hebat dari berbagai habitat.", origin: "Program sekolah", shelf: "B-04", copies: 11 },
];

const permissionMap = {
  administrator: ["manage_books", "manage_members", "manage_loans", "manage_visits", "manage_suggestions", "manage_settings", "manage_permissions", "manage_accounts"],
  pustakawan: ["manage_books", "manage_members", "manage_loans", "manage_visits", "manage_suggestions", "view_settings"],
  guru: ["view_books", "view_class_activity", "view_class_visits"],
  murid: ["view_books", "borrow_books", "return_own_books", "create_suggestions"],
} as const;

async function main() {
  const db = await getDb();
  if (!db) throw new Error("Database belum tersedia.");
  const settings = await db.select({ id: webSettings.id }).from(webSettings).where(eq(webSettings.singletonKey, "default")).limit(1);
  if (!settings[0]) await db.insert(webSettings).values({ singletonKey: "default" });
  const fines = await db.select({ id: fineSettings.id }).from(fineSettings).where(eq(fineSettings.singletonKey, "default")).limit(1);
  if (!fines[0]) await db.insert(fineSettings).values({ singletonKey: "default", amountPerDay: "2000.00" });

  const initialPassword = process.env.SEED_DEFAULT_PASSWORD || "pustakacilik2024";
  const initialAccounts = [
    { openId: "local-administrator", name: "Administrator Sekolah", email: "admin@pustakacilik.id", role: "administrator" as const },
    { openId: "local-pustakawan", name: "Pustakawan Sekolah", email: "pustakawan@pustakacilik.id", role: "pustakawan" as const },
    { openId: "local-guru", name: "Guru Sekolah", email: "guru@sekolah.id", role: "guru" as const },
    { openId: "local-murid", name: "Murid Contoh", nisn: "0000000001", role: "murid" as const },
  ];
  for (const account of initialAccounts) {
    const existing = await db.select({ id: users.id }).from(users).where(eq(users.openId, account.openId)).limit(1);
    if (!existing[0]) await db.insert(users).values({ ...account, passwordHash: hashPassword(initialPassword), passwordUpdatedAt: new Date(), loginMethod: "school" });
  }

  const existingPermissions = await db.select({ id: permissions.id }).from(permissions).limit(1);
  if (!existingPermissions[0]) {
    const values = Object.entries(permissionMap).flatMap(([role, names]) => names.map((permission) => ({ role: role as keyof typeof permissionMap, permission })));
    await db.insert(permissions).values(values);
  }

  const existingBooks = await db.select({ id: books.id }).from(books).limit(1);
  if (!existingBooks[0]) {
    for (const sample of sampleBooks) {
      const { copies, shelf, ...bookValues } = sample;
      const result = await db.insert(books).values(bookValues);
      const bookId = Number(result[0].insertId);
      await db.insert(bookCopies).values(Array.from({ length: copies }, (_, index) => ({ bookId, inventoryCode: `PC-${bookId}-${String(index + 1).padStart(3, "0")}`, shelf })));
    }
  }
  console.log("Pustaka Cilik seed selesai.");
  process.exit(0);
}

main().catch((error) => { console.error(error); process.exit(1); });
