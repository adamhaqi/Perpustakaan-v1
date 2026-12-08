import { TRPCError } from "@trpc/server";
import { randomUUID } from "node:crypto";
import { and, asc, desc, eq, gte, inArray, isNull, like, or, sql } from "drizzle-orm";
import { z } from "zod";
import {
  auditLogs,
  bookCopies,
  books,
  classes,
  fineSettings,
  members,
  notifications,
  permissions,
  suggestions,
  type UserRole,
  users,
  visits,
  webSettings,
  loans,
} from "../drizzle/schema";
import { getDb } from "./db";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { clearLocalSession, createLocalSession, hashPassword, LOCAL_SESSION_COOKIE, setLocalSession, verifyPassword } from "./_core/localAuth";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { storagePut } from "./storage";

const roleValues = ["administrator", "pustakawan", "guru", "murid"] as const;
const roleSchema = z.enum(roleValues);
const ddcCodeSchema = z.enum(["000", "100", "200", "300", "400", "500", "600", "700", "800", "900"]);
const bookInput = z.object({
  title: z.string().trim().min(1).max(255),
  author: z.string().trim().min(1).max(180),
  publisher: z.string().trim().max(180).optional().nullable(),
  publicationYear: z.number().int().min(1000).max(3000).optional().nullable(),
  ddcCode: ddcCodeSchema,
  ddcLabel: z.string().trim().min(1).max(120),
  classLevel: z.string().trim().min(1).max(80),
  category: z.string().trim().max(120).optional().nullable(),
  description: z.string().max(5000).optional().nullable(),
  coverUrl: z.string().url().max(1024).optional().nullable(),
  origin: z.string().trim().max(120).optional().nullable(),
});

async function dbOrThrow() {
  const db = await getDb();
  if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database belum tersedia." });
  return db;
}

function assertRole(role: UserRole, allowed: UserRole[]) {
  if (!allowed.includes(role)) throw new TRPCError({ code: "FORBIDDEN", message: "Anda tidak memiliki hak akses untuk aksi ini." });
}

async function assertPermission(ctx: { user: { id: number; role: UserRole } }, permission: string, fallbackRoles: UserRole[]) {
  assertRole(ctx.user.role, fallbackRoles);
  const db = await dbOrThrow();
  const rows = await db.select({ id: permissions.id }).from(permissions).where(and(eq(permissions.role, ctx.user.role), eq(permissions.permission, permission))).limit(1);
  if (!rows[0]) throw new TRPCError({ code: "FORBIDDEN", message: "Permission akun ini belum mengizinkan aksi tersebut." });
}

async function writeAudit(actorUserId: number, action: string, entityType: string, entityId: number | string | null, payload?: unknown) {
  const db = await dbOrThrow();
  await db.insert(auditLogs).values({ actorUserId, action, entityType, entityId: entityId == null ? null : String(entityId), payload: payload ? JSON.stringify(payload) : null });
}

async function notifyStaff(title: string, message: string, href: string, type: string) {
  const db = await dbOrThrow();
  const staff = await db.select({ id: users.id }).from(users).where(inArray(users.role, ["administrator", "pustakawan", "guru"]));
  if (staff.length) {
    await db.insert(notifications).values(staff.map((recipient) => ({ recipientUserId: recipient.id, type, title, message, href })));
  }
}

export const appRouter = router({
  system: systemRouter,
  assets: router({
    uploadLogo: protectedProcedure.input(z.object({ dataUrl: z.string().max(4_500_000), contentType: z.enum(["image/png", "image/jpeg", "image/svg+xml"]) })).mutation(async ({ ctx, input }) => {
      await assertPermission(ctx, "manage_settings", ["administrator"]);
      const match = input.dataUrl.match(/^data:(image\/(?:png|jpeg|svg\+xml));base64,([A-Za-z0-9+/=]+)$/);
      if (!match || match[1] !== input.contentType) throw new TRPCError({ code: "BAD_REQUEST", message: "Format logo tidak valid." });
      const data = Buffer.from(match[2], "base64");
      if (data.byteLength > 3 * 1024 * 1024) throw new TRPCError({ code: "PAYLOAD_TOO_LARGE", message: "Ukuran logo maksimal 3 MB." });
      const uploaded = await storagePut(`pustaka-cilik/logo-${ctx.user.id}`, data, input.contentType);
      await writeAudit(ctx.user.id, "upload", "asset", uploaded.key, { contentType: input.contentType, size: data.byteLength });
      return uploaded;
    }),
  }),
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user ? { ...opts.ctx.user, passwordHash: null } : null),
    login: publicProcedure.input(z.object({ role: roleSchema, identifier: z.string().trim().min(3).max(320), password: z.string().min(8).max(200) })).mutation(async ({ ctx, input }) => {
      const db = await dbOrThrow();
      const field = input.role === "murid" ? users.nisn : users.email;
      const identifier = input.role === "murid" ? input.identifier : input.identifier.toLowerCase();
      const rows = await db.select().from(users).where(and(eq(field, identifier), eq(users.role, input.role))).limit(1);
      const user = rows[0];
      if (!user || !verifyPassword(input.password, user.passwordHash)) throw new TRPCError({ code: "UNAUTHORIZED", message: "Identitas atau password tidak cocok." });
      await db.update(users).set({ lastSignedIn: new Date() }).where(eq(users.id, user.id));
      const sessionToken = createLocalSession(user.id);
      setLocalSession(ctx.res, sessionToken);
      return { user: { ...user, passwordHash: null }, sessionToken } as const;
    }),
    requestPasswordReset: publicProcedure.input(z.object({ role: roleSchema, identifier: z.string().trim().min(3).max(320) })).mutation(async ({ input }) => {
      const db = await dbOrThrow();
      const field = input.role === "murid" ? users.nisn : users.email;
      const identifier = input.role === "murid" ? input.identifier : input.identifier.toLowerCase();
      const target = await db.select({ id: users.id, name: users.name }).from(users).where(and(eq(field, identifier), eq(users.role, input.role))).limit(1);
      const staff = await db.select({ id: users.id }).from(users).where(inArray(users.role, ["administrator", "pustakawan"]));
      if (target[0] && staff.length) await db.insert(notifications).values(staff.map((recipient) => ({ recipientUserId: recipient.id, type: "password_reset_request", title: "Permintaan reset password", message: `${target[0].name ?? "Anggota"} meminta bantuan reset password.`, href: "/admin/pengaturan?tab=accounts" })));
      return { success: true } as const;
    }),
    changePassword: protectedProcedure.input(z.object({ currentPassword: z.string().min(8), newPassword: z.string().min(8).max(200) })).mutation(async ({ ctx, input }) => {
      if (!verifyPassword(input.currentPassword, ctx.user.passwordHash)) throw new TRPCError({ code: "UNAUTHORIZED", message: "Password lama tidak cocok." });
      const db = await dbOrThrow();
      await db.update(users).set({ passwordHash: hashPassword(input.newPassword), passwordUpdatedAt: new Date() }).where(eq(users.id, ctx.user.id));
      return { success: true } as const;
    }),
    resetPassword: protectedProcedure.input(z.object({ userId: z.number().int().positive(), newPassword: z.string().min(8).max(200).optional() })).mutation(async ({ ctx, input }) => {
      const db = await dbOrThrow();
      const target = (await db.select({ role: users.role }).from(users).where(eq(users.id, input.userId)).limit(1))[0];
      if (!target) throw new TRPCError({ code: "NOT_FOUND", message: "Akun tidak ditemukan." });
      if (ctx.user.role !== "administrator" && !(ctx.user.role === "pustakawan" && target.role === "murid") && ctx.user.id !== input.userId) throw new TRPCError({ code: "FORBIDDEN", message: "Anda tidak dapat mereset akun ini." });
      let passwordHash = input.newPassword ? hashPassword(input.newPassword) : undefined;
      if (!passwordHash) {
        const settings = await db.select({ defaultPasswordHash: webSettings.defaultPasswordHash }).from(webSettings).where(eq(webSettings.singletonKey, "default")).limit(1);
        passwordHash = settings[0]?.defaultPasswordHash ?? undefined;
      }
      if (!passwordHash) throw new TRPCError({ code: "PRECONDITION_FAILED", message: "Password default belum diatur administrator." });
      await db.update(users).set({ passwordHash, passwordUpdatedAt: new Date() }).where(eq(users.id, input.userId));
      await writeAudit(ctx.user.id, "reset_password", "user", input.userId);
      return { success: true } as const;
    }),
    setCredentials: protectedProcedure.input(z.object({ userId: z.number().int().positive(), email: z.string().email().optional().nullable(), nisn: z.string().trim().min(4).max(32).optional().nullable(), password: z.string().min(8).max(200).optional() })).mutation(async ({ ctx, input }) => {
      const db = await dbOrThrow();
      const target = (await db.select({ role: users.role }).from(users).where(eq(users.id, input.userId)).limit(1))[0];
      if (!target) throw new TRPCError({ code: "NOT_FOUND", message: "Akun tidak ditemukan." });
      const allowed = ctx.user.id === input.userId || ctx.user.role === "administrator" || (ctx.user.role === "pustakawan" && target.role === "murid");
      if (!allowed) throw new TRPCError({ code: "FORBIDDEN", message: "Anda tidak dapat mengatur credential akun ini." });
      await db.update(users).set({ email: input.email ?? undefined, nisn: input.nisn ?? undefined, passwordHash: input.password ? hashPassword(input.password) : undefined, passwordUpdatedAt: input.password ? new Date() : undefined }).where(eq(users.id, input.userId));
      return { success: true } as const;
    }),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      if (ctx.req.headers.cookie?.includes(`${LOCAL_SESSION_COOKIE}=`)) clearLocalSession(ctx.res);
      return { success: true } as const;
    }),
  }),

  settings: router({
    get: publicProcedure.query(async () => {
      const db = await dbOrThrow();
      const rows = await db.select().from(webSettings).where(eq(webSettings.singletonKey, "default")).limit(1);
      const row = rows[0];
      return row ? { ...row, defaultPasswordHash: undefined, defaultPasswordSet: Boolean(row.defaultPasswordHash) } : { libraryName: "Pustaka Cilik", slogan: "Ruang kecil untuk mimpi-mimpi besar.", logoUrl: null, primaryColor: "#F36F5F", secondaryColor: "#DFF3EB", fontFamily: "Nunito + DM Sans", defaultPasswordSet: false };
    }),
    update: protectedProcedure.input(z.object({ libraryName: z.string().trim().min(1).max(180), slogan: z.string().trim().min(1).max(255), logoUrl: z.string().url().max(1024).optional().nullable(), primaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/), secondaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/), fontFamily: z.string().trim().min(1).max(120), defaultPassword: z.string().min(8).max(200).optional() })).mutation(async ({ ctx, input }) => {
      await assertPermission(ctx, "manage_settings", ["administrator"]);
      const db = await dbOrThrow();
      const { defaultPassword, ...settingsInput } = input;
      const values = { ...settingsInput, ...(defaultPassword ? { defaultPasswordHash: hashPassword(defaultPassword) } : {}), updatedByUserId: ctx.user.id };
      const existing = await db.select({ id: webSettings.id }).from(webSettings).where(eq(webSettings.singletonKey, "default")).limit(1);
      if (existing[0]) await db.update(webSettings).set(values).where(eq(webSettings.id, existing[0].id));
      else await db.insert(webSettings).values({ ...values, singletonKey: "default" });
      await writeAudit(ctx.user.id, "update", "webSettings", existing[0]?.id ?? "default", { ...settingsInput, defaultPasswordChanged: Boolean(defaultPassword) });
      return { success: true } as const;
    }),
    fineRule: protectedProcedure.query(async ({ ctx }) => {
      await assertPermission(ctx, "manage_loans", ["administrator", "pustakawan"]);
      const db = await dbOrThrow();
      const rows = await db.select().from(fineSettings).where(eq(fineSettings.singletonKey, "default")).limit(1);
      return rows[0] ?? { amountPerDay: "2000.00" };
    }),
    updateFineRule: protectedProcedure.input(z.object({ amountPerDay: z.number().min(0).max(1000000) })).mutation(async ({ ctx, input }) => {
      await assertPermission(ctx, "manage_loans", ["administrator", "pustakawan"]);
      const db = await dbOrThrow();
      const existing = await db.select({ id: fineSettings.id }).from(fineSettings).where(eq(fineSettings.singletonKey, "default")).limit(1);
      const amountPerDay = input.amountPerDay.toFixed(2);
      if (existing[0]) await db.update(fineSettings).set({ amountPerDay, updatedByUserId: ctx.user.id }).where(eq(fineSettings.id, existing[0].id));
      else await db.insert(fineSettings).values({ singletonKey: "default", amountPerDay, updatedByUserId: ctx.user.id });
      await writeAudit(ctx.user.id, "update", "fineSettings", existing[0]?.id ?? "default", input);
      return { success: true } as const;
    }),
  }),

  dashboard: router({
    summary: protectedProcedure.query(async ({ ctx }) => {
      assertRole(ctx.user.role, ["administrator", "pustakawan", "guru"]);
      const db = await dbOrThrow();
      const [titleRows, copyRows, memberRows, favoriteRows] = await Promise.all([
        db.select({ count: sql<number>`COUNT(*)` }).from(books).where(eq(books.archived, false)),
        db.select({ count: sql<number>`COUNT(*)` }).from(bookCopies),
        db.select({ count: sql<number>`COUNT(*)` }).from(members).where(eq(members.active, true)),
        db.select({ count: sql<number>`COUNT(*)` }).from(loans).where(gte(loans.borrowedAt, sql`DATE_SUB(NOW(), INTERVAL 7 DAY)`)),
      ]);
      return {
        totalTitles: Number(titleRows[0]?.count ?? 0),
        totalCopies: Number(copyRows[0]?.count ?? 0),
        activeMembers: Number(memberRows[0]?.count ?? 0),
        favoriteBooks: Number(favoriteRows[0]?.count ?? 0),
      };
    }),
  }),

  books: router({
    list: publicProcedure.input(z.object({ search: z.string().trim().max(120).optional(), ddcCode: ddcCodeSchema.optional(), classLevel: z.string().trim().max(80).optional(), includeArchived: z.boolean().default(false) }).optional()).query(async ({ input }) => {
      const db = await dbOrThrow();
      const filters = [input?.includeArchived ? undefined : eq(books.archived, false), input?.ddcCode ? eq(books.ddcCode, input.ddcCode) : undefined, input?.classLevel ? eq(books.classLevel, input.classLevel) : undefined, input?.search ? or(like(books.title, `%${input.search}%`), like(books.author, `%${input.search}%`), like(books.category, `%${input.search}%`)) : undefined].filter(Boolean) as any[];
      const rows = await db.select({ book: books, availableCopies: sql<number>`COALESCE(SUM(CASE WHEN ${bookCopies.status} = 'tersedia' THEN 1 ELSE 0 END), 0)`, totalCopies: sql<number>`COUNT(${bookCopies.id})` }).from(books).leftJoin(bookCopies, eq(bookCopies.bookId, books.id)).where(filters.length ? and(...filters) : undefined).groupBy(books.id).orderBy(asc(books.title));
      return rows;
    }),
    get: publicProcedure.input(z.object({ id: z.number().int().positive() })).query(async ({ input }) => {
      const db = await dbOrThrow();
      const rows = await db.select({ book: books, copy: bookCopies }).from(books).leftJoin(bookCopies, eq(bookCopies.bookId, books.id)).where(eq(books.id, input.id));
      if (!rows[0]) throw new TRPCError({ code: "NOT_FOUND", message: "Buku tidak ditemukan." });
      return { book: rows[0].book, copies: rows.flatMap((row) => row.copy ? [row.copy] : []) };
    }),
    create: protectedProcedure.input(bookInput.extend({ copies: z.number().int().min(0).max(10000).default(0), shelf: z.string().trim().max(80).optional().nullable(), inventoryPrefix: z.string().trim().max(30).default("PC") })).mutation(async ({ ctx, input }) => {
      await assertPermission(ctx, "manage_books", ["administrator", "pustakawan"]);
      const db = await dbOrThrow();
      const { copies, shelf, inventoryPrefix, ...bookValues } = input;
      const result = await db.insert(books).values({ ...bookValues, createdBy: ctx.user.id });
      const bookId = Number(result[0].insertId);
      if (copies > 0) await db.insert(bookCopies).values(Array.from({ length: copies }, (_, index) => ({ bookId, inventoryCode: `${inventoryPrefix}-${bookId}-${String(index + 1).padStart(3, "0")}`, shelf: shelf ?? null })));
      await writeAudit(ctx.user.id, "create", "book", bookId, { ...bookValues, copies });
      return { id: bookId };
    }),
    update: protectedProcedure.input(z.object({ id: z.number().int().positive(), data: bookInput.partial().extend({ archived: z.boolean().optional() }), })).mutation(async ({ ctx, input }) => {
      await assertPermission(ctx, "manage_books", ["administrator", "pustakawan"]);
      const db = await dbOrThrow();
      await db.update(books).set(input.data).where(eq(books.id, input.id));
      await writeAudit(ctx.user.id, "update", "book", input.id, input.data);
      return { success: true } as const;
    }),
    archive: protectedProcedure.input(z.object({ id: z.number().int().positive() })).mutation(async ({ ctx, input }) => {
      await assertPermission(ctx, "manage_books", ["administrator", "pustakawan"]);
      const db = await dbOrThrow();
      await db.update(books).set({ archived: true }).where(eq(books.id, input.id));
      await writeAudit(ctx.user.id, "archive", "book", input.id);
      return { success: true } as const;
    }),
  }),

  users: router({
    create: protectedProcedure.input(z.object({ name: z.string().trim().min(1).max(180), role: z.enum(["pustakawan", "guru", "murid"]), email: z.string().email().optional().nullable(), nisn: z.string().trim().min(4).max(32).optional().nullable(), password: z.string().min(8).max(200), memberNumber: z.string().trim().max(80).optional().nullable(), classId: z.number().int().positive().optional().nullable(), subject: z.string().trim().max(120).optional().nullable() })).mutation(async ({ ctx, input }) => {
      await assertPermission(ctx, "manage_members", ["administrator", "pustakawan"]);
      if (input.role === "murid" && !input.nisn) throw new TRPCError({ code: "BAD_REQUEST", message: "NISN wajib diisi untuk akun Murid." });
      if (input.role !== "murid" && !input.email) throw new TRPCError({ code: "BAD_REQUEST", message: "Email Pengguna wajib diisi untuk akun staf." });
      const db = await dbOrThrow();
      const duplicate = await db.select({ id: users.id }).from(users).where(input.role === "murid" ? eq(users.nisn, input.nisn!) : eq(users.email, input.email!.toLowerCase())).limit(1);
      if (duplicate[0]) throw new TRPCError({ code: "CONFLICT", message: "Email atau NISN sudah digunakan." });
      const userId = await db.transaction(async (tx) => {
        const created = await tx.insert(users).values({ openId: `school-${randomUUID()}`, name: input.name, role: input.role, email: input.email?.toLowerCase() ?? null, nisn: input.nisn ?? null, passwordHash: hashPassword(input.password), passwordUpdatedAt: new Date(), loginMethod: "school" });
        const id = Number(created[0].insertId);
        if (input.role !== "pustakawan") await tx.insert(members).values({ userId: id, memberRole: input.role === "guru" ? "guru" : "murid", memberNumber: input.memberNumber ?? null, classId: input.classId ?? null, subject: input.subject ?? null });
        return id;
      });
      await writeAudit(ctx.user.id, "create", "user", userId, { role: input.role });
      return { success: true, userId } as const;
    }),
    list: protectedProcedure.input(z.object({ search: z.string().trim().max(120).optional(), role: roleSchema.optional() }).optional()).query(async ({ ctx, input }) => {
      assertRole(ctx.user.role, ["administrator", "pustakawan", "guru"]);
      const db = await dbOrThrow();
      const filters = [input?.role ? eq(users.role, input.role) : undefined, input?.search ? or(like(users.name, `%${input.search}%`), like(users.email, `%${input.search}%`)) : undefined].filter(Boolean) as any[];
      if (ctx.user.role === "guru") {
        const teacherMember = await db.select({ classId: members.classId }).from(members).where(eq(members.userId, ctx.user.id)).limit(1);
        if (!teacherMember[0]?.classId) return [];
        filters.push(eq(members.classId, teacherMember[0].classId));
      }
      return db.select({ user: users, member: members, class: classes }).from(users).leftJoin(members, eq(members.userId, users.id)).leftJoin(classes, eq(classes.id, members.classId)).where(filters.length ? and(...filters) : undefined).orderBy(asc(users.name));
    }),
    updateRole: protectedProcedure.input(z.object({ userId: z.number().int().positive(), role: roleSchema })).mutation(async ({ ctx, input }) => {
      await assertPermission(ctx, "manage_members", ["administrator"]);
      const db = await dbOrThrow();
      await db.update(users).set({ role: input.role }).where(eq(users.id, input.userId));
      await writeAudit(ctx.user.id, "update_role", "user", input.userId, { role: input.role });
      return { success: true } as const;
    }),
  }),

  members: router({
    classes: protectedProcedure.query(async ({ ctx }) => {
      assertRole(ctx.user.role, ["administrator", "pustakawan", "guru"]);
      const db = await dbOrThrow();
      return db.select().from(classes).orderBy(asc(classes.name));
    }),
    update: protectedProcedure.input(z.object({ userId: z.number().int().positive(), memberNumber: z.string().trim().max(80).optional().nullable(), classId: z.number().int().positive().optional().nullable(), subject: z.string().trim().max(120).optional().nullable(), active: z.boolean().optional() })).mutation(async ({ ctx, input }) => {
      await assertPermission(ctx, "manage_members", ["administrator", "pustakawan"]);
      const db = await dbOrThrow();
      await db.update(members).set({ memberNumber: input.memberNumber, classId: input.classId, subject: input.subject, active: input.active }).where(eq(members.userId, input.userId));
      await writeAudit(ctx.user.id, "update", "member", input.userId, input);
      return { success: true } as const;
    }),
  }),

  loans: router({
    mine: protectedProcedure.query(async ({ ctx }) => {
      const db = await dbOrThrow();
      return db.select({ loan: loans, book: books, copy: bookCopies }).from(loans).innerJoin(bookCopies, eq(bookCopies.id, loans.copyId)).innerJoin(books, eq(books.id, bookCopies.bookId)).where(eq(loans.borrowerUserId, ctx.user.id)).orderBy(desc(loans.borrowedAt));
    }),
    list: protectedProcedure.input(z.object({ status: z.enum(["dipinjam", "dikembalikan", "terlambat", "hilang"]).optional() }).optional()).query(async ({ ctx, input }) => {
      assertRole(ctx.user.role, ["administrator", "pustakawan", "guru"]);
      const db = await dbOrThrow();
      const filters = [input?.status ? eq(loans.status, input.status) : undefined].filter(Boolean) as any[];
      if (ctx.user.role === "guru") {
        const teacherMember = await db.select({ classId: members.classId }).from(members).where(eq(members.userId, ctx.user.id)).limit(1);
        if (!teacherMember[0]?.classId) return [];
        return db.select({ loan: loans, book: books, copy: bookCopies, borrower: users }).from(loans).innerJoin(bookCopies, eq(bookCopies.id, loans.copyId)).innerJoin(books, eq(books.id, bookCopies.bookId)).innerJoin(users, eq(users.id, loans.borrowerUserId)).innerJoin(members, eq(members.userId, users.id)).where(and(eq(members.classId, teacherMember[0].classId), ...filters)).orderBy(desc(loans.borrowedAt));
      }
      return db.select({ loan: loans, book: books, copy: bookCopies, borrower: users }).from(loans).innerJoin(bookCopies, eq(bookCopies.id, loans.copyId)).innerJoin(books, eq(books.id, bookCopies.bookId)).innerJoin(users, eq(users.id, loans.borrowerUserId)).where(filters.length ? and(...filters) : undefined).orderBy(desc(loans.borrowedAt));
    }),
    borrow: protectedProcedure.input(z.object({ bookId: z.number().int().positive(), days: z.union([z.literal(3), z.literal(7), z.literal(14)]) })).mutation(async ({ ctx, input }) => {
      await assertPermission(ctx, "borrow_books", ["murid"]);
      const db = await dbOrThrow();
      const borrowedAt = new Date();
      const dueAt = new Date(borrowedAt.getTime() + input.days * 24 * 60 * 60 * 1000);
      const result = await db.transaction(async (tx) => {
        const available = await tx.select().from(bookCopies).where(and(eq(bookCopies.bookId, input.bookId), eq(bookCopies.status, "tersedia"))).limit(1);
        const copy = available[0];
        if (!copy) throw new TRPCError({ code: "CONFLICT", message: "Semua eksemplar buku sedang dipinjam." });
        const loanResult = await tx.insert(loans).values({ copyId: copy.id, borrowerUserId: ctx.user.id, dueAt, status: "dipinjam" });
        const updateResult = await tx.update(bookCopies).set({ status: "dipinjam" }).where(and(eq(bookCopies.id, copy.id), eq(bookCopies.status, "tersedia")));
        if (Number(updateResult[0].affectedRows) !== 1) throw new TRPCError({ code: "CONFLICT", message: "Eksemplar baru saja dipinjam orang lain." });
        return loanResult;
      });
      await notifyStaff("Peminjaman baru", `${ctx.user.name ?? "Murid"} meminjam buku.`, "/admin/peminjaman", "loan_created");
      await writeAudit(ctx.user.id, "borrow", "loan", Number(result[0].insertId), { bookId: input.bookId, days: input.days });
      return { success: true, id: Number(result[0].insertId), dueAt };
    }),
    record: protectedProcedure.input(z.object({ bookId: z.number().int().positive(), borrowerUserId: z.number().int().positive(), dueAt: z.coerce.date() })).mutation(async ({ ctx, input }) => {
      await assertPermission(ctx, "manage_loans", ["administrator", "pustakawan"]);
      if (input.dueAt <= new Date()) throw new TRPCError({ code: "BAD_REQUEST", message: "Tanggal pengembalian harus setelah hari ini." });
      const db = await dbOrThrow();
      const result = await db.transaction(async (tx) => {
        const borrower = await tx.select({ id: users.id, role: users.role, active: members.active }).from(users).leftJoin(members, eq(members.userId, users.id)).where(eq(users.id, input.borrowerUserId)).limit(1);
        if (!borrower[0] || borrower[0].role !== "murid" || borrower[0].active === false) throw new TRPCError({ code: "BAD_REQUEST", message: "Peminjam harus merupakan murid aktif." });
        const available = await tx.select().from(bookCopies).where(and(eq(bookCopies.bookId, input.bookId), eq(bookCopies.status, "tersedia"))).limit(1);
        if (!available[0]) throw new TRPCError({ code: "CONFLICT", message: "Tidak ada eksemplar tersedia." });
        const loanResult = await tx.insert(loans).values({ copyId: available[0].id, borrowerUserId: input.borrowerUserId, recordedByUserId: ctx.user.id, dueAt: input.dueAt });
        const updateResult = await tx.update(bookCopies).set({ status: "dipinjam" }).where(and(eq(bookCopies.id, available[0].id), eq(bookCopies.status, "tersedia")));
        if (Number(updateResult[0].affectedRows) !== 1) throw new TRPCError({ code: "CONFLICT", message: "Eksemplar baru saja dipinjam orang lain." });
        return loanResult;
      });
      await notifyStaff("Peminjaman dicatat", "Pustakawan atau administrator mencatat peminjaman baru.", "/admin/peminjaman", "loan_created");
      await writeAudit(ctx.user.id, "record", "loan", Number(result[0].insertId), input);
      return { success: true, id: Number(result[0].insertId) };
    }),
    returnBook: protectedProcedure.input(z.object({ loanId: z.number().int().positive(), returnedCondition: z.enum(["baik", "rusak_ringan", "rusak_berat", "hilang"]).default("baik") })).mutation(async ({ ctx, input }) => {
      const db = await dbOrThrow();
      const current = await db.select().from(loans).where(eq(loans.id, input.loanId)).limit(1);
      const loan = current[0];
      if (!loan) throw new TRPCError({ code: "NOT_FOUND", message: "Peminjaman tidak ditemukan." });
      if (ctx.user.role === "murid" && loan.borrowerUserId !== ctx.user.id) throw new TRPCError({ code: "FORBIDDEN", message: "Anda hanya dapat mengembalikan pinjaman sendiri." });
      if (ctx.user.role === "murid") await assertPermission(ctx, "return_own_books", ["murid"]);
      else await assertPermission(ctx, "manage_loans", ["administrator", "pustakawan"]);
      const now = new Date();
      if (!["dipinjam", "terlambat"].includes(loan.status)) throw new TRPCError({ code: "CONFLICT", message: "Peminjaman ini sudah selesai diproses." });
      const lateDays = Math.max(0, Math.ceil((now.getTime() - loan.dueAt.getTime()) / 86400000));
      const fineRows = await db.select().from(fineSettings).where(eq(fineSettings.singletonKey, "default")).limit(1);
      const finePerDay = Number(fineRows[0]?.amountPerDay ?? "2000");
      const fineAmount = lateDays * finePerDay;
      await db.transaction(async (tx) => {
        const loanUpdate = await tx.update(loans).set({ returnedAt: now, returnedCondition: input.returnedCondition, status: input.returnedCondition === "hilang" ? "hilang" : "dikembalikan", fineAmount: fineAmount.toFixed(2) }).where(and(eq(loans.id, loan.id), eq(loans.status, loan.status)));
        if (Number(loanUpdate[0].affectedRows) !== 1) throw new TRPCError({ code: "CONFLICT", message: "Peminjaman baru saja diproses oleh pengguna lain." });
        await tx.update(bookCopies).set({ status: input.returnedCondition === "hilang" ? "hilang" : "tersedia", condition: input.returnedCondition }).where(eq(bookCopies.id, loan.copyId));
      });
      await notifyStaff("Buku dikembalikan", "Sebuah buku telah dikembalikan dan menunggu pemeriksaan.", "/admin/peminjaman", "loan_returned");
      await writeAudit(ctx.user.id, "return", "loan", loan.id, { returnedCondition: input.returnedCondition, fineAmount });
      return { success: true, fineAmount };
    }),
    payFine: protectedProcedure.input(z.object({ loanId: z.number().int().positive() })).mutation(async ({ ctx, input }) => {
      await assertPermission(ctx, "manage_loans", ["administrator", "pustakawan"]);
      const db = await dbOrThrow();
      await db.update(loans).set({ finePaid: true }).where(eq(loans.id, input.loanId));
      await writeAudit(ctx.user.id, "pay_fine", "loan", input.loanId);
      return { success: true } as const;
    }),
  }),

  visits: router({
    list: protectedProcedure.input(z.object({ activeOnly: z.boolean().default(false) }).optional()).query(async ({ ctx, input }) => {
      assertRole(ctx.user.role, ["administrator", "pustakawan", "guru"]);
      const db = await dbOrThrow();
      const filters = input?.activeOnly ? [isNull(visits.checkOutAt)] : [];
      if (ctx.user.role === "guru") {
        const teacherMember = await db.select({ classId: members.classId }).from(members).where(eq(members.userId, ctx.user.id)).limit(1);
        if (!teacherMember[0]?.classId) return [];
        const teacherClass = await db.select({ name: classes.name }).from(classes).where(eq(classes.id, teacherMember[0].classId)).limit(1);
        if (!teacherClass[0]) return [];
        filters.push(eq(visits.classLabel, teacherClass[0].name));
      }
      const rows = await db.select().from(visits).where(filters.length ? and(...filters) : undefined).orderBy(desc(visits.checkInAt));
      return rows;
    }),
    record: protectedProcedure.input(z.object({ visitorUserId: z.number().int().positive().optional().nullable(), visitorName: z.string().trim().min(1).max(180), visitorRole: z.string().trim().max(80).optional().nullable(), classLabel: z.string().trim().max(80).optional().nullable(), purpose: z.string().trim().min(1).max(120) })).mutation(async ({ ctx, input }) => {
      await assertPermission(ctx, "manage_visits", ["administrator", "pustakawan"]);
      const db = await dbOrThrow();
      if (input.visitorUserId) {
        const active = await db.select({ id: visits.id }).from(visits).where(and(eq(visits.visitorUserId, input.visitorUserId), isNull(visits.checkOutAt))).limit(1);
        if (active[0]) throw new TRPCError({ code: "CONFLICT", message: "Anggota masih tercatat berada di dalam perpustakaan." });
      }
      const result = await db.insert(visits).values({ ...input, recordedByUserId: ctx.user.id });
      await writeAudit(ctx.user.id, "check_in", "visit", Number(result[0].insertId), input);
      return { success: true, id: Number(result[0].insertId) };
    }),
    checkOut: protectedProcedure.input(z.object({ visitId: z.number().int().positive() })).mutation(async ({ ctx, input }) => {
      await assertPermission(ctx, "manage_visits", ["administrator", "pustakawan"]);
      const db = await dbOrThrow();
      const updateResult = await db.update(visits).set({ checkOutAt: new Date() }).where(and(eq(visits.id, input.visitId), isNull(visits.checkOutAt)));
      if (Number(updateResult[0].affectedRows) !== 1) throw new TRPCError({ code: "CONFLICT", message: "Kunjungan sudah selesai atau tidak ditemukan." });
      await writeAudit(ctx.user.id, "check_out", "visit", input.visitId);
      return { success: true } as const;
    }),
  }),

  suggestions: router({
    mine: protectedProcedure.query(async ({ ctx }) => {
      const db = await dbOrThrow();
      return db.select().from(suggestions).where(eq(suggestions.proposerUserId, ctx.user.id)).orderBy(desc(suggestions.createdAt));
    }),
    list: protectedProcedure.query(async ({ ctx }) => {
      await assertPermission(ctx, "manage_suggestions", ["administrator", "pustakawan"]);
      const db = await dbOrThrow();
      return db.select({ suggestion: suggestions, proposer: users }).from(suggestions).innerJoin(users, eq(users.id, suggestions.proposerUserId)).orderBy(desc(suggestions.createdAt));
    }),
    create: protectedProcedure.input(z.object({ title: z.string().trim().min(2).max(255), reason: z.string().trim().max(2000).optional() })).mutation(async ({ ctx, input }) => {
      await assertPermission(ctx, "create_suggestions", ["murid"]);
      const db = await dbOrThrow();
      const result = await db.insert(suggestions).values({ proposerUserId: ctx.user.id, ...input });
      await notifyStaff("Usul judul buku baru", `${ctx.user.name ?? "Murid"} mengusulkan judul buku baru.`, "/admin/usulan", "suggestion_created");
      await writeAudit(ctx.user.id, "create", "suggestion", Number(result[0].insertId), input);
      return { success: true, id: Number(result[0].insertId) };
    }),
    review: protectedProcedure.input(z.object({ id: z.number().int().positive(), status: z.enum(["ditinjau", "disetujui", "ditolak", "dibeli"]), reviewNote: z.string().trim().max(2000).optional() })).mutation(async ({ ctx, input }) => {
      await assertPermission(ctx, "manage_suggestions", ["administrator", "pustakawan"]);
      const db = await dbOrThrow();
      await db.update(suggestions).set({ status: input.status, reviewNote: input.reviewNote, reviewedByUserId: ctx.user.id, reviewedAt: new Date() }).where(eq(suggestions.id, input.id));
      await writeAudit(ctx.user.id, "review", "suggestion", input.id, input);
      return { success: true } as const;
    }),
  }),

  notifications: router({
    mine: protectedProcedure.query(async ({ ctx }) => {
      const db = await dbOrThrow();
      return db.select().from(notifications).where(eq(notifications.recipientUserId, ctx.user.id)).orderBy(desc(notifications.createdAt));
    }),
    markRead: protectedProcedure.input(z.object({ id: z.number().int().positive() })).mutation(async ({ ctx, input }) => {
      const db = await dbOrThrow();
      await db.update(notifications).set({ readAt: new Date() }).where(and(eq(notifications.id, input.id), eq(notifications.recipientUserId, ctx.user.id)));
      return { success: true } as const;
    }),
  }),

  permissions: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      await assertPermission(ctx, "manage_permissions", ["administrator"]);
      const db = await dbOrThrow();
      return db.select().from(permissions).orderBy(asc(permissions.role), asc(permissions.permission));
    }),
    replace: protectedProcedure.input(z.object({ role: roleSchema, permissions: z.array(z.string().trim().min(1).max(120)).max(100) })).mutation(async ({ ctx, input }) => {
      await assertPermission(ctx, "manage_permissions", ["administrator"]);
      const db = await dbOrThrow();
      await db.delete(permissions).where(eq(permissions.role, input.role));
      if (input.permissions.length) await db.insert(permissions).values(input.permissions.map((permission) => ({ role: input.role, permission })));
      await writeAudit(ctx.user.id, "replace", "permissions", input.role, input.permissions);
      return { success: true } as const;
    }),
  }),
});

export type AppRouter = typeof appRouter;
