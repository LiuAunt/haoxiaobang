-- CreateTable
CREATE TABLE `users` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `open_id` VARCHAR(191) NULL,
    `role` ENUM('owner', 'tenant', 'staff', 'admin') NOT NULL,
    `nickname` VARCHAR(191) NULL,
    `phone` VARCHAR(191) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `users_open_id_key`(`open_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `games` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `code` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `games_code_key`(`code`),
    UNIQUE INDEX `games_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `account_listings` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `owner_id` INTEGER NOT NULL,
    `game_id` INTEGER NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `description` TEXT NULL,
    `platform` VARCHAR(191) NULL,
    `login_method` VARCHAR(191) NULL,
    `status` ENUM('pending_review', 'pending_owner_confirm', 'listed', 'paused', 'removed') NOT NULL DEFAULT 'pending_review',
    `rent_price` DECIMAL(10, 2) NOT NULL DEFAULT 0,
    `deposit_amount` DECIMAL(10, 2) NOT NULL DEFAULT 0,
    `screenshots` JSON NULL,
    `staff_remark` TEXT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `account_listings_owner_id_idx`(`owner_id`),
    INDEX `account_listings_game_id_idx`(`game_id`),
    INDEX `account_listings_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `rental_orders` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `order_no` VARCHAR(191) NOT NULL,
    `listing_id` INTEGER NOT NULL,
    `owner_id` INTEGER NOT NULL,
    `tenant_id` INTEGER NOT NULL,
    `staff_id` INTEGER NULL,
    `status` ENUM('pending_group', 'grouped_pending_confirm', 'pending_payment', 'paid_pending_delivery', 'renting', 'deposit_pending', 'owner_payment_pending', 'completed', 'aftersale', 'cancelled', 'frozen') NOT NULL DEFAULT 'pending_group',
    `rent_amount` DECIMAL(10, 2) NOT NULL DEFAULT 0,
    `deposit_amount` DECIMAL(10, 2) NOT NULL DEFAULT 0,
    `starts_at` DATETIME(3) NULL,
    `ends_at` DATETIME(3) NULL,
    `completed_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `rental_orders_order_no_key`(`order_no`),
    INDEX `rental_orders_listing_id_idx`(`listing_id`),
    INDEX `rental_orders_owner_id_idx`(`owner_id`),
    INDEX `rental_orders_tenant_id_idx`(`tenant_id`),
    INDEX `rental_orders_staff_id_idx`(`staff_id`),
    INDEX `rental_orders_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `order_groups` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `order_id` INTEGER NOT NULL,
    `group_name` VARCHAR(191) NULL,
    `join_qr_url` VARCHAR(191) NULL,
    `join_link` VARCHAR(191) NULL,
    `status` ENUM('not_created', 'waiting_join', 'joined', 'expired') NOT NULL DEFAULT 'not_created',
    `bound_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `order_groups_order_id_key`(`order_id`),
    INDEX `order_groups_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `operation_logs` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `actor_id` INTEGER NULL,
    `target_type` VARCHAR(191) NOT NULL,
    `target_id` INTEGER NOT NULL,
    `action` VARCHAR(191) NOT NULL,
    `remark` TEXT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `operation_logs_actor_id_idx`(`actor_id`),
    INDEX `operation_logs_target_type_target_id_idx`(`target_type`, `target_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `account_listings` ADD CONSTRAINT `account_listings_owner_id_fkey` FOREIGN KEY (`owner_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `account_listings` ADD CONSTRAINT `account_listings_game_id_fkey` FOREIGN KEY (`game_id`) REFERENCES `games`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `rental_orders` ADD CONSTRAINT `rental_orders_listing_id_fkey` FOREIGN KEY (`listing_id`) REFERENCES `account_listings`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `rental_orders` ADD CONSTRAINT `rental_orders_owner_id_fkey` FOREIGN KEY (`owner_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `rental_orders` ADD CONSTRAINT `rental_orders_tenant_id_fkey` FOREIGN KEY (`tenant_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `rental_orders` ADD CONSTRAINT `rental_orders_staff_id_fkey` FOREIGN KEY (`staff_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `order_groups` ADD CONSTRAINT `order_groups_order_id_fkey` FOREIGN KEY (`order_id`) REFERENCES `rental_orders`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `operation_logs` ADD CONSTRAINT `operation_logs_actor_id_fkey` FOREIGN KEY (`actor_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
