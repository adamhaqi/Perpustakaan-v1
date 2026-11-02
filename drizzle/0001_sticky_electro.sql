CREATE TABLE `auditLogs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`actorUserId` int,
	`action` varchar(120) NOT NULL,
	`entityType` varchar(120) NOT NULL,
	`entityId` varchar(80),
	`payload` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `auditLogs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `bookCopies` (
	`id` int AUTO_INCREMENT NOT NULL,
	`bookId` int NOT NULL,
	`inventoryCode` varchar(80) NOT NULL,
	`shelf` varchar(80),
	`condition` enum('baik','rusak_ringan','rusak_berat','hilang') NOT NULL DEFAULT 'baik',
	`status` enum('tersedia','dipinjam','diperbaiki','hilang') NOT NULL DEFAULT 'tersedia',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `bookCopies_id` PRIMARY KEY(`id`),
	CONSTRAINT `book_copies_inventory_unique` UNIQUE(`inventoryCode`)
);
--> statement-breakpoint
CREATE TABLE `books` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(255) NOT NULL,
	`author` varchar(180) NOT NULL,
	`publisher` varchar(180),
	`publicationYear` int,
	`ddcCode` varchar(3) NOT NULL DEFAULT '000',
	`ddcLabel` varchar(120) NOT NULL DEFAULT 'Karya Umum',
	`classLevel` varchar(80) NOT NULL DEFAULT 'Semua',
	`category` varchar(120),
	`description` text,
	`coverUrl` varchar(1024),
	`origin` varchar(120),
	`archived` boolean NOT NULL DEFAULT false,
	`createdBy` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `books_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `classes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(80) NOT NULL,
	`grade` varchar(20) NOT NULL,
	`homeroomTeacherId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `classes_id` PRIMARY KEY(`id`),
	CONSTRAINT `classes_name_unique` UNIQUE(`name`)
);
--> statement-breakpoint
CREATE TABLE `loans` (
	`id` int AUTO_INCREMENT NOT NULL,
	`copyId` int NOT NULL,
	`borrowerUserId` int NOT NULL,
	`recordedByUserId` int,
	`borrowedAt` timestamp NOT NULL DEFAULT (now()),
	`dueAt` timestamp NOT NULL,
	`returnedAt` timestamp,
	`returnedCondition` enum('baik','rusak_ringan','rusak_berat','hilang'),
	`status` enum('dipinjam','dikembalikan','terlambat','hilang') NOT NULL DEFAULT 'dipinjam',
	`fineAmount` decimal(12,2) NOT NULL DEFAULT '0.00',
	`finePaid` boolean NOT NULL DEFAULT false,
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `loans_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `members` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`memberRole` enum('guru','wali_kelas','murid') NOT NULL,
	`memberNumber` varchar(80),
	`classId` int,
	`subject` varchar(120),
	`active` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `members_id` PRIMARY KEY(`id`),
	CONSTRAINT `members_user_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
CREATE TABLE `notifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`recipientUserId` int NOT NULL,
	`type` varchar(80) NOT NULL,
	`title` varchar(180) NOT NULL,
	`message` text NOT NULL,
	`href` varchar(512),
	`readAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `notifications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `permissions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`role` enum('administrator','pustakawan','guru','murid') NOT NULL,
	`permission` varchar(120) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `permissions_id` PRIMARY KEY(`id`),
	CONSTRAINT `permissions_role_permission_unique` UNIQUE(`role`,`permission`)
);
--> statement-breakpoint
CREATE TABLE `suggestions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`proposerUserId` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`reason` text,
	`status` enum('diajukan','ditinjau','disetujui','ditolak','dibeli') NOT NULL DEFAULT 'diajukan',
	`reviewedByUserId` int,
	`reviewNote` text,
	`reviewedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `suggestions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `visits` (
	`id` int AUTO_INCREMENT NOT NULL,
	`visitorUserId` int,
	`visitorName` varchar(180) NOT NULL,
	`visitorRole` varchar(80),
	`classLabel` varchar(80),
	`purpose` varchar(120) NOT NULL,
	`checkInAt` timestamp NOT NULL DEFAULT (now()),
	`checkOutAt` timestamp,
	`recordedByUserId` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `visits_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `webSettings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`singletonKey` varchar(40) NOT NULL DEFAULT 'default',
	`libraryName` varchar(180) NOT NULL DEFAULT 'Pustaka Cilik',
	`slogan` varchar(255) NOT NULL DEFAULT 'Ruang kecil untuk mimpi-mimpi besar.',
	`logoUrl` varchar(1024),
	`primaryColor` varchar(20) NOT NULL DEFAULT '#F36F5F',
	`secondaryColor` varchar(20) NOT NULL DEFAULT '#DFF3EB',
	`fontFamily` varchar(120) NOT NULL DEFAULT 'Nunito + DM Sans',
	`updatedByUserId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `webSettings_id` PRIMARY KEY(`id`),
	CONSTRAINT `web_settings_singleton_unique` UNIQUE(`singletonKey`)
);
--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `role` enum('administrator','pustakawan','guru','murid') NOT NULL DEFAULT 'murid';--> statement-breakpoint
ALTER TABLE `auditLogs` ADD CONSTRAINT `auditLogs_actorUserId_users_id_fk` FOREIGN KEY (`actorUserId`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `bookCopies` ADD CONSTRAINT `bookCopies_bookId_books_id_fk` FOREIGN KEY (`bookId`) REFERENCES `books`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `books` ADD CONSTRAINT `books_createdBy_users_id_fk` FOREIGN KEY (`createdBy`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `loans` ADD CONSTRAINT `loans_copyId_bookCopies_id_fk` FOREIGN KEY (`copyId`) REFERENCES `bookCopies`(`id`) ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `loans` ADD CONSTRAINT `loans_borrowerUserId_users_id_fk` FOREIGN KEY (`borrowerUserId`) REFERENCES `users`(`id`) ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `loans` ADD CONSTRAINT `loans_recordedByUserId_users_id_fk` FOREIGN KEY (`recordedByUserId`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `members` ADD CONSTRAINT `members_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `members` ADD CONSTRAINT `members_classId_classes_id_fk` FOREIGN KEY (`classId`) REFERENCES `classes`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `notifications` ADD CONSTRAINT `notifications_recipientUserId_users_id_fk` FOREIGN KEY (`recipientUserId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `suggestions` ADD CONSTRAINT `suggestions_proposerUserId_users_id_fk` FOREIGN KEY (`proposerUserId`) REFERENCES `users`(`id`) ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `suggestions` ADD CONSTRAINT `suggestions_reviewedByUserId_users_id_fk` FOREIGN KEY (`reviewedByUserId`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `visits` ADD CONSTRAINT `visits_visitorUserId_users_id_fk` FOREIGN KEY (`visitorUserId`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `visits` ADD CONSTRAINT `visits_recordedByUserId_users_id_fk` FOREIGN KEY (`recordedByUserId`) REFERENCES `users`(`id`) ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `webSettings` ADD CONSTRAINT `webSettings_updatedByUserId_users_id_fk` FOREIGN KEY (`updatedByUserId`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `audit_logs_actor_idx` ON `auditLogs` (`actorUserId`);--> statement-breakpoint
CREATE INDEX `audit_logs_entity_idx` ON `auditLogs` (`entityType`,`entityId`);--> statement-breakpoint
CREATE INDEX `book_copies_book_idx` ON `bookCopies` (`bookId`);--> statement-breakpoint
CREATE INDEX `books_title_idx` ON `books` (`title`);--> statement-breakpoint
CREATE INDEX `books_ddc_idx` ON `books` (`ddcCode`);--> statement-breakpoint
CREATE INDEX `loans_borrower_idx` ON `loans` (`borrowerUserId`);--> statement-breakpoint
CREATE INDEX `loans_status_idx` ON `loans` (`status`);--> statement-breakpoint
CREATE INDEX `loans_due_idx` ON `loans` (`dueAt`);--> statement-breakpoint
CREATE INDEX `members_class_idx` ON `members` (`classId`);--> statement-breakpoint
CREATE INDEX `notifications_recipient_idx` ON `notifications` (`recipientUserId`);--> statement-breakpoint
CREATE INDEX `suggestions_proposer_idx` ON `suggestions` (`proposerUserId`);--> statement-breakpoint
CREATE INDEX `suggestions_status_idx` ON `suggestions` (`status`);--> statement-breakpoint
CREATE INDEX `visits_visitor_idx` ON `visits` (`visitorUserId`);--> statement-breakpoint
CREATE INDEX `visits_check_in_idx` ON `visits` (`checkInAt`);--> statement-breakpoint
CREATE INDEX `users_email_idx` ON `users` (`email`);