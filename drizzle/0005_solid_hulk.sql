CREATE TABLE `shirt_orders` (
	`id` int AUTO_INCREMENT NOT NULL,
	`orderId` varchar(40) NOT NULL,
	`buyerName` varchar(255) NOT NULL,
	`church` varchar(255) NOT NULL,
	`lines` text NOT NULL,
	`totalCents` int NOT NULL,
	`pixCode` text NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `shirt_orders_id` PRIMARY KEY(`id`),
	CONSTRAINT `shirt_orders_orderId_unique` UNIQUE(`orderId`)
);
--> statement-breakpoint
CREATE INDEX `shirt_orders_created_at_idx` ON `shirt_orders` (`createdAt`);