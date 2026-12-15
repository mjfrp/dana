CREATE TABLE `limits` (
	`bucket` text PRIMARY KEY NOT NULL,
	`attempts` integer NOT NULL,
	`until` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `players` (
	`id` text PRIMARY KEY NOT NULL,
	`owner` text NOT NULL,
	`grade` text NOT NULL,
	`handle` text NOT NULL,
	`display` text NOT NULL,
	`verifier` text NOT NULL,
	`payload` text NOT NULL,
	`revision` integer DEFAULT 0 NOT NULL,
	`updated` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `player_identity` ON `players` (`owner`,`grade`,`handle`);--> statement-breakpoint
CREATE TABLE `tickets` (
	`digest` text PRIMARY KEY NOT NULL,
	`player` text NOT NULL,
	`expires` integer NOT NULL
);
