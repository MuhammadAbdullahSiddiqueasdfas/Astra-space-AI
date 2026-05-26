CREATE TABLE `laptop_specs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`laptopId` int NOT NULL,
	`overallScore` int NOT NULL,
	`gamingScore` int NOT NULL,
	`productivityScore` int NOT NULL,
	`aiMlScore` int NOT NULL,
	`portabilityScore` int NOT NULL,
	`thermalScore` int NOT NULL,
	`batteryOfficeWork` decimal(4,1) NOT NULL,
	`batteryGaming` decimal(4,1) NOT NULL,
	`batteryProgramming` decimal(4,1) NOT NULL,
	`batteryAiMl` decimal(4,1) NOT NULL,
	`thermalLightLoad` int NOT NULL,
	`thermalMediumLoad` int NOT NULL,
	`thermalHeavyLoad` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `laptop_specs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `laptops` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`brand` varchar(100) NOT NULL,
	`model` varchar(100) NOT NULL,
	`category` enum('gaming','ultrabook','workstation','budget') NOT NULL,
	`price` decimal(10,2) NOT NULL,
	`cpu` varchar(255) NOT NULL,
	`gpu` varchar(255) NOT NULL,
	`ram` int NOT NULL,
	`storage` int NOT NULL,
	`storageType` varchar(50) NOT NULL,
	`displaySize` decimal(4,2) NOT NULL,
	`displayResolution` varchar(50) NOT NULL,
	`refreshRate` int NOT NULL,
	`weight` decimal(5,2) NOT NULL,
	`thermalEfficiency` int NOT NULL,
	`coolingScore` int NOT NULL,
	`fanNoiseLevel` varchar(50) NOT NULL,
	`imageUrl` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `laptops_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `wishlist` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`laptopId` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `wishlist_id` PRIMARY KEY(`id`)
);
