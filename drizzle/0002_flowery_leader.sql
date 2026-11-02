CREATE TABLE `fineSettings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`singletonKey` varchar(40) NOT NULL DEFAULT 'default',
	`amountPerDay` decimal(12,2) NOT NULL DEFAULT '2000.00',
	`updatedByUserId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `fineSettings_id` PRIMARY KEY(`id`),
	CONSTRAINT `fine_settings_singleton_unique` UNIQUE(`singletonKey`)
);
--> statement-breakpoint
ALTER TABLE `fineSettings` ADD CONSTRAINT `fineSettings_updatedByUserId_users_id_fk` FOREIGN KEY (`updatedByUserId`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;