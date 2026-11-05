import {
  boolean,
  decimal,
  index,
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/mysql-core";

export const userRoles = ["administrator", "pustakawan", "guru", "murid"] as const;
export type UserRole = (typeof userRoles)[number];

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
	  openId: varchar("openId", { length: 64 }).notNull().unique(),
	  name: text("name"),
	  email: varchar("email", { length: 320 }),
	  nisn: varchar("nisn", { length: 32 }),
	  passwordHash: varchar("passwordHash", { length: 255 }),
	  passwordUpdatedAt: timestamp("passwordUpdatedAt"),
	  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", userRoles).default("murid").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
}, (table) => ({
	  emailIdx: index("users_email_idx").on(table.email),
	  nisnIdx: uniqueIndex("users_nisn_unique").on(table.nisn),
}));

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

export const classes = mysqlTable("classes", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 80 }).notNull(),
  grade: varchar("grade", { length: 20 }).notNull(),
  homeroomTeacherId: int("homeroomTeacherId"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  nameUnique: uniqueIndex("classes_name_unique").on(table.name),
}));

export const members = mysqlTable("members", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  memberRole: mysqlEnum("memberRole", ["guru", "wali_kelas", "murid"]).notNull(),
  memberNumber: varchar("memberNumber", { length: 80 }),
  classId: int("classId").references(() => classes.id, { onDelete: "set null" }),
  subject: varchar("subject", { length: 120 }),
  active: boolean("active").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userUnique: uniqueIndex("members_user_unique").on(table.userId),
  classIdx: index("members_class_idx").on(table.classId),
}));

export const books = mysqlTable("books", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  author: varchar("author", { length: 180 }).notNull(),
  publisher: varchar("publisher", { length: 180 }),
  publicationYear: int("publicationYear"),
  ddcCode: varchar("ddcCode", { length: 3 }).notNull().default("000"),
  ddcLabel: varchar("ddcLabel", { length: 120 }).notNull().default("Karya Umum"),
  classLevel: varchar("classLevel", { length: 80 }).notNull().default("Semua"),
  category: varchar("category", { length: 120 }),
  description: text("description"),
  coverUrl: varchar("coverUrl", { length: 1024 }),
  origin: varchar("origin", { length: 120 }),
  archived: boolean("archived").default(false).notNull(),
  createdBy: int("createdBy").references(() => users.id, { onDelete: "set null" }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  titleIdx: index("books_title_idx").on(table.title),
  ddcIdx: index("books_ddc_idx").on(table.ddcCode),
}));

export const bookCopies = mysqlTable("bookCopies", {
  id: int("id").autoincrement().primaryKey(),
  bookId: int("bookId").notNull().references(() => books.id, { onDelete: "cascade" }),
  inventoryCode: varchar("inventoryCode", { length: 80 }).notNull(),
  shelf: varchar("shelf", { length: 80 }),
  condition: mysqlEnum("condition", ["baik", "rusak_ringan", "rusak_berat", "hilang"]).default("baik").notNull(),
  status: mysqlEnum("status", ["tersedia", "dipinjam", "diperbaiki", "hilang"]).default("tersedia").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  inventoryUnique: uniqueIndex("book_copies_inventory_unique").on(table.inventoryCode),
  bookIdx: index("book_copies_book_idx").on(table.bookId),
}));

export const loans = mysqlTable("loans", {
  id: int("id").autoincrement().primaryKey(),
  copyId: int("copyId").notNull().references(() => bookCopies.id, { onDelete: "restrict" }),
  borrowerUserId: int("borrowerUserId").notNull().references(() => users.id, { onDelete: "restrict" }),
  recordedByUserId: int("recordedByUserId").references(() => users.id, { onDelete: "set null" }),
  borrowedAt: timestamp("borrowedAt").defaultNow().notNull(),
  dueAt: timestamp("dueAt").notNull(),
  returnedAt: timestamp("returnedAt"),
  returnedCondition: mysqlEnum("returnedCondition", ["baik", "rusak_ringan", "rusak_berat", "hilang"]),
  status: mysqlEnum("status", ["dipinjam", "dikembalikan", "terlambat", "hilang"]).default("dipinjam").notNull(),
  fineAmount: decimal("fineAmount", { precision: 12, scale: 2 }).default("0.00").notNull(),
  finePaid: boolean("finePaid").default(false).notNull(),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  borrowerIdx: index("loans_borrower_idx").on(table.borrowerUserId),
  statusIdx: index("loans_status_idx").on(table.status),
  dueIdx: index("loans_due_idx").on(table.dueAt),
}));

export const fineSettings = mysqlTable("fineSettings", {
  id: int("id").autoincrement().primaryKey(),
  singletonKey: varchar("singletonKey", { length: 40 }).notNull().default("default"),
  amountPerDay: decimal("amountPerDay", { precision: 12, scale: 2 }).notNull().default("2000.00"),
  updatedByUserId: int("updatedByUserId").references(() => users.id, { onDelete: "set null" }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  singletonUnique: uniqueIndex("fine_settings_singleton_unique").on(table.singletonKey),
}));

export const visits = mysqlTable("visits", {
  id: int("id").autoincrement().primaryKey(),
  visitorUserId: int("visitorUserId").references(() => users.id, { onDelete: "set null" }),
  visitorName: varchar("visitorName", { length: 180 }).notNull(),
  visitorRole: varchar("visitorRole", { length: 80 }),
  classLabel: varchar("classLabel", { length: 80 }),
  purpose: varchar("purpose", { length: 120 }).notNull(),
  checkInAt: timestamp("checkInAt").defaultNow().notNull(),
  checkOutAt: timestamp("checkOutAt"),
  recordedByUserId: int("recordedByUserId").notNull().references(() => users.id, { onDelete: "restrict" }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  visitorIdx: index("visits_visitor_idx").on(table.visitorUserId),
  checkInIdx: index("visits_check_in_idx").on(table.checkInAt),
}));

export const suggestions = mysqlTable("suggestions", {
  id: int("id").autoincrement().primaryKey(),
  proposerUserId: int("proposerUserId").notNull().references(() => users.id, { onDelete: "restrict" }),
  title: varchar("title", { length: 255 }).notNull(),
  reason: text("reason"),
  status: mysqlEnum("status", ["diajukan", "ditinjau", "disetujui", "ditolak", "dibeli"]).default("diajukan").notNull(),
  reviewedByUserId: int("reviewedByUserId").references(() => users.id, { onDelete: "set null" }),
  reviewNote: text("reviewNote"),
  reviewedAt: timestamp("reviewedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  proposerIdx: index("suggestions_proposer_idx").on(table.proposerUserId),
  statusIdx: index("suggestions_status_idx").on(table.status),
}));

export const notifications = mysqlTable("notifications", {
  id: int("id").autoincrement().primaryKey(),
  recipientUserId: int("recipientUserId").notNull().references(() => users.id, { onDelete: "cascade" }),
  type: varchar("type", { length: 80 }).notNull(),
  title: varchar("title", { length: 180 }).notNull(),
  message: text("message").notNull(),
  href: varchar("href", { length: 512 }),
  readAt: timestamp("readAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  recipientIdx: index("notifications_recipient_idx").on(table.recipientUserId),
}));

export const webSettings = mysqlTable("webSettings", {
  id: int("id").autoincrement().primaryKey(),
  singletonKey: varchar("singletonKey", { length: 40 }).notNull().default("default"),
  libraryName: varchar("libraryName", { length: 180 }).notNull().default("Pustaka Cilik"),
  slogan: varchar("slogan", { length: 255 }).notNull().default("Ruang kecil untuk mimpi-mimpi besar."),
  logoUrl: varchar("logoUrl", { length: 1024 }),
  primaryColor: varchar("primaryColor", { length: 20 }).notNull().default("#F36F5F"),
  secondaryColor: varchar("secondaryColor", { length: 20 }).notNull().default("#DFF3EB"),
  fontFamily: varchar("fontFamily", { length: 120 }).notNull().default("Nunito + DM Sans"),
  defaultPasswordHash: varchar("defaultPasswordHash", { length: 255 }),
  updatedByUserId: int("updatedByUserId").references(() => users.id, { onDelete: "set null" }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  singletonUnique: uniqueIndex("web_settings_singleton_unique").on(table.singletonKey),
}));

export const permissions = mysqlTable("permissions", {
  id: int("id").autoincrement().primaryKey(),
  role: mysqlEnum("role", userRoles).notNull(),
  permission: varchar("permission", { length: 120 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  rolePermissionUnique: uniqueIndex("permissions_role_permission_unique").on(table.role, table.permission),
}));

export const auditLogs = mysqlTable("auditLogs", {
  id: int("id").autoincrement().primaryKey(),
  actorUserId: int("actorUserId").references(() => users.id, { onDelete: "set null" }),
  action: varchar("action", { length: 120 }).notNull(),
  entityType: varchar("entityType", { length: 120 }).notNull(),
  entityId: varchar("entityId", { length: 80 }),
  payload: text("payload"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  actorIdx: index("audit_logs_actor_idx").on(table.actorUserId),
  entityIdx: index("audit_logs_entity_idx").on(table.entityType, table.entityId),
}));
