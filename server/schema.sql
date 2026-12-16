-- NGWATANO — The Kilifi Kamba Community
-- MySQL / MariaDB Schema for HostAfrica cPanel phpMyAdmin
-- Compatible with MySQL 8.0+ and MariaDB 10.4+ (utf8mb4, InnoDB).
-- Select your target database in phpMyAdmin before importing this file.

SET NAMES utf8mb4;
SET time_zone = '+00:00';
SET foreign_key_checks = 0;

CREATE TABLE IF NOT EXISTS `aspirants` (
  `id` VARCHAR(128) NOT NULL,
  `slug` VARCHAR(160) NOT NULL,
  `full_name` VARCHAR(140) NOT NULL,
  `seat` VARCHAR(40) NOT NULL,
  `constituency` VARCHAR(80) NOT NULL DEFAULT 'Countywide',
  `ward` VARCHAR(80) NULL DEFAULT NULL,
  `home_roots` VARCHAR(160) NULL DEFAULT NULL,
  `party_or_coalition` VARCHAR(140) NOT NULL DEFAULT 'Ngwatano Unity Slate',
  `endorsed_status` VARCHAR(40) NOT NULL DEFAULT 'Community Candidate',
  `featured` TINYINT(1) NOT NULL DEFAULT 0,
  `tagline` VARCHAR(280) NOT NULL,
  `bio` TEXT NOT NULL,
  `message_to_kilifi` TEXT NOT NULL,
  `portrait_url` VARCHAR(500) NOT NULL DEFAULT '',
  `gallery_urls` JSON NULL DEFAULT NULL,
  `credentials` JSON NULL DEFAULT NULL,
  `phone` VARCHAR(32) NULL DEFAULT NULL,
  `whatsapp_number` VARCHAR(32) NULL DEFAULT NULL,
  `manifesto_pillars` JSON NOT NULL,
  `policy_commitments` JSON NULL DEFAULT NULL,
  `sort_order` INT NOT NULL DEFAULT 1000,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_aspirants_slug` (`slug`),
  KEY `idx_aspirants_seat` (`seat`),
  KEY `idx_aspirants_constituency` (`constituency`),
  KEY `idx_aspirants_featured` (`featured`),
  KEY `idx_aspirants_sort` (`sort_order`, `created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `videos` (
  `id` VARCHAR(128) NOT NULL,
  `aspirant_id` VARCHAR(128) NOT NULL,
  `title` VARCHAR(180) NOT NULL,
  `url` VARCHAR(500) NOT NULL,
  `published_at` VARCHAR(32) NOT NULL,
  `duration` VARCHAR(24) NULL DEFAULT NULL,
  `description` VARCHAR(400) NULL DEFAULT NULL,
  `thumbnail_url` VARCHAR(500) NULL DEFAULT NULL,
  `sort_order` INT NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_videos_aspirant_id` (`aspirant_id`),
  KEY `idx_videos_sort` (`aspirant_id`, `sort_order`, `created_at`),
  CONSTRAINT `fk_videos_aspirant`
    FOREIGN KEY (`aspirant_id`) REFERENCES `aspirants` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `events` (
  `id` VARCHAR(128) NOT NULL,
  `title` VARCHAR(180) NOT NULL,
  `category` VARCHAR(40) NOT NULL DEFAULT 'Baraza',
  `event_date` DATE NOT NULL,
  `end_date` DATE NULL DEFAULT NULL,
  `time_label` VARCHAR(40) NOT NULL DEFAULT '10:00 A.M.',
  `venue` VARCHAR(160) NOT NULL,
  `constituency` VARCHAR(80) NOT NULL DEFAULT 'Countywide',
  `ward` VARCHAR(80) NULL DEFAULT NULL,
  `chairperson_or_host` VARCHAR(140) NULL DEFAULT NULL,
  `summary` TEXT NOT NULL,
  `poster_url` VARCHAR(500) NULL DEFAULT NULL,
  `featured` TINYINT(1) NOT NULL DEFAULT 0,
  `is_major_announcement` TINYINT(1) NOT NULL DEFAULT 0,
  `status` VARCHAR(40) NOT NULL DEFAULT 'Upcoming',
  `sort_order` INT NOT NULL DEFAULT 1000,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_events_date` (`event_date`),
  KEY `idx_events_constituency` (`constituency`),
  KEY `idx_events_status` (`status`),
  KEY `idx_events_sort` (`sort_order`, `event_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `announcements` (
  `id` VARCHAR(64) NOT NULL,
  `enabled` TINYINT(1) NOT NULL DEFAULT 1,
  `text` VARCHAR(280) NOT NULL DEFAULT '',
  `link_label` VARCHAR(60) NOT NULL DEFAULT 'View Schedule',
  `link_to` VARCHAR(120) NOT NULL DEFAULT '/events',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `committee_members` (
  `id` VARCHAR(128) NOT NULL,
  `name` VARCHAR(120) NOT NULL,
  `role` VARCHAR(120) NOT NULL,
  `category` VARCHAR(64) NOT NULL DEFAULT 'Executive',
  `chapter` VARCHAR(100) NOT NULL DEFAULT 'Kilifi Countywide',
  `contact` VARCHAR(40) NULL DEFAULT NULL,
  `responsibility` VARCHAR(500) NOT NULL,
  `sort_order` INT NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_committee_sort` (`sort_order`, `created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `ward_registrations` (
  `id` VARCHAR(128) NOT NULL,
  `full_name` VARCHAR(120) NOT NULL,
  `phone` VARCHAR(32) NOT NULL,
  `email` VARCHAR(160) NULL DEFAULT NULL,
  `constituency` VARCHAR(80) NOT NULL,
  `ward` VARCHAR(80) NOT NULL,
  `interest` VARCHAR(64) NOT NULL DEFAULT 'General Member',
  `notes` VARCHAR(500) NULL DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_registrations_constituency` (`constituency`),
  KEY `idx_registrations_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `resident_inquiries` (
  `id` VARCHAR(128) NOT NULL,
  `aspirant_id` VARCHAR(128) NOT NULL,
  `aspirant_name` VARCHAR(140) NOT NULL,
  `inquiry_type` VARCHAR(32) NOT NULL DEFAULT 'Question',
  `sender_name` VARCHAR(120) NOT NULL,
  `sender_role` VARCHAR(120) NULL DEFAULT NULL,
  `sender_phone` VARCHAR(40) NOT NULL,
  `sender_email` VARCHAR(160) NULL DEFAULT NULL,
  `sender_ward` VARCHAR(80) NOT NULL,
  `question` VARCHAR(1000) NOT NULL,
  `co_sign_count` INT NOT NULL DEFAULT 0,
  `status` VARCHAR(32) NOT NULL DEFAULT 'New',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_inquiries_aspirant` (`aspirant_id`),
  KEY `idx_inquiries_type` (`inquiry_type`),
  KEY `idx_inquiries_status` (`status`),
  KEY `idx_inquiries_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `app_settings` (
  `setting_key` VARCHAR(64) NOT NULL,
  `setting_value` TEXT NOT NULL,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`setting_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET foreign_key_checks = 1;
