-- AlterTable
ALTER TABLE `rental_orders` ADD COLUMN `owner_payout_amount` DECIMAL(10, 2) NOT NULL DEFAULT 0;
