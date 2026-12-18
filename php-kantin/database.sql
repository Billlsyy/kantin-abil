-- Skema Database MySQL untuk Kantin Abil
-- Impor melalui phpMyAdmin, lalu ubah STORAGE_MODE menjadi 'mysql' di config.php

CREATE DATABASE IF NOT EXISTS kantin_selasar
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE kantin_selasar;

CREATE TABLE IF NOT EXISTS menus (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  stall_id VARCHAR(40) NOT NULL,
  category VARCHAR(40) NOT NULL,
  price INT UNSIGNED NOT NULL,
  prep_minutes TINYINT UNSIGNED NOT NULL DEFAULT 5,
  description VARCHAR(255) NOT NULL,
  available TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS orders (
  id VARCHAR(64) PRIMARY KEY,
  code VARCHAR(20) NOT NULL UNIQUE,
  customer_name VARCHAR(80) NOT NULL,
  student_id VARCHAR(60) NOT NULL DEFAULT '',
  pickup_method ENUM('ambil', 'meja') NOT NULL DEFAULT 'ambil',
  table_number VARCHAR(30) NOT NULL DEFAULT '',
  payment_method ENUM('tunai', 'qris') NOT NULL DEFAULT 'qris',
  note VARCHAR(200) NOT NULL DEFAULT '',
  total INT UNSIGNED NOT NULL,
  status ENUM('menunggu', 'disiapkan', 'siap', 'selesai', 'dibatalkan') NOT NULL DEFAULT 'menunggu',
  created_at DATETIME NOT NULL,
  INDEX idx_orders_code (code),
  INDEX idx_orders_status (status)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS order_items (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_id VARCHAR(64) NOT NULL,
  menu_id VARCHAR(64) NOT NULL,
  menu_name VARCHAR(120) NOT NULL,
  unit_price INT UNSIGNED NOT NULL,
  quantity TINYINT UNSIGNED NOT NULL,
  CONSTRAINT fk_order_items_order
    FOREIGN KEY (order_id) REFERENCES orders(id)
    ON DELETE CASCADE
) ENGINE=InnoDB;

INSERT IGNORE INTO menus (id, name, stall_id, category, price, prep_minutes, description, available) VALUES
  ('ayam-geprek', 'Nasi Ayam Geprek Sambal Bawang', 'bu-sari', 'Makanan Berat', 15000, 7, 'Ayam goreng tepung renyah digeprek dengan sambal bawang segar, nasi pulen, tempe goreng, dan lalapan.', 1),
  ('nasi-goreng', 'Nasi Goreng Kampus Spesial', 'bu-sari', 'Makanan Berat', 16000, 8, 'Nasi goreng bumbu kecap manis dengan ayam suwir, telur mata sapi, acar, dan kerupuk.', 1),
  ('mie-ayam-bakso', 'Mie Ayam Bakso Komplit', 'pak-joko', 'Mie & Kuah', 17000, 6, 'Mie telur kenyal dengan topping ayam kecap gurih, sawi hijau, pangsit renyah, dan dua bakso sapi.', 1),
  ('es-kopi-susu', 'Es Kopi Susu Gula Aren', 'kopi-selasar', 'Minuman', 12000, 4, 'Paduan espresso, susu segar dingin, dan sirup gula aren organik.', 1),
  ('risol-mayo', 'Paket Risol Mayo & Tahu Crispy', 'jajan-kampus', 'Cemilan', 10000, 5, 'Dua potong risol mayo isi daging asap dan telur rebus disertai tahu crispy dan cabai rawit.', 1),
  ('nasi-telur-crispy', 'Nasi Telur Dadar Crispy Pontianak', 'bu-sari', 'Makanan Berat', 11000, 5, 'Telur dadar garing disiram kecap bawang putih gurih di atas nasi putih hangat.', 1),
  ('soto-ayam', 'Soto Ayam Lamongan Koya', 'pak-joko', 'Mie & Kuah', 15000, 6, 'Kuah kuning rempah hangat berisi suwiran ayam, soun, telur rebus, jeruk nipis, dan koya.', 1),
  ('es-teh-melati', 'Es Teh Melati Jumbo', 'kopi-selasar', 'Minuman', 5000, 2, 'Seduhan teh melati wangi dengan gula pasir murni dalam gelas besar.', 1),
  ('pisang-goreng', 'Pisang Goreng Keju Cokelat', 'jajan-kampus', 'Cemilan', 11000, 6, 'Pisang kepok goreng renyah dengan taburan keju parut, meses cokelat, dan susu kental manis.', 1);
