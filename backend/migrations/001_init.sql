-- ============================================================
-- CMS ResponsAIbility — MySQL Schema
-- Jalankan file ini sekali untuk setup database pertama kali
-- atau biarkan GORM AutoMigrate yang handle otomatis
-- ============================================================

CREATE DATABASE IF NOT EXISTS cms_responsaibility
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE cms_responsaibility;

-- ── RBAC ─────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS roles (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS permissions (
  id    INT AUTO_INCREMENT PRIMARY KEY,
  name  VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS role_permissions (
  role_id       INT NOT NULL,
  permission_id INT NOT NULL,
  PRIMARY KEY (role_id, permission_id),
  FOREIGN KEY (role_id)       REFERENCES roles(id)       ON DELETE CASCADE,
  FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS users (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(255) NOT NULL,
  email       VARCHAR(255) NOT NULL UNIQUE,
  password    VARCHAR(255) NOT NULL,
  role_id     INT NOT NULL,
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (role_id) REFERENCES roles(id)
);

-- ── AUTH ─────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS revoked_tokens (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  user_id     INT NOT NULL,
  token_hash  VARCHAR(255) NOT NULL UNIQUE,
  revoked_at  DATETIME NOT NULL,
  expires_at  DATETIME NOT NULL,
  INDEX idx_token_hash (token_hash),
  INDEX idx_expires_at (expires_at),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ── BLOG ─────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS categories (
  id    INT AUTO_INCREMENT PRIMARY KEY,
  name  VARCHAR(100) NOT NULL,
  slug  VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS tags (
  id    INT AUTO_INCREMENT PRIMARY KEY,
  name  VARCHAR(100) NOT NULL,
  slug  VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS posts (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  title       VARCHAR(255) NOT NULL,
  slug        VARCHAR(255) NOT NULL UNIQUE,
  content     TEXT NOT NULL,
  author_id   INT NOT NULL,
  category_id INT,
  status      VARCHAR(20) NOT NULL DEFAULT 'draft',
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (author_id)   REFERENCES users(id),
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS post_tags (
  post_id INT NOT NULL,
  tag_id  INT NOT NULL,
  PRIMARY KEY (post_id, tag_id),
  FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
  FOREIGN KEY (tag_id)  REFERENCES tags(id)  ON DELETE CASCADE
);

-- ── LANDING PAGE ─────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS landing_page_sections (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  section_key VARCHAR(100) NOT NULL UNIQUE,
  title       VARCHAR(255),
  subtitle    TEXT,
  content     JSON,
  is_visible  BOOLEAN DEFAULT TRUE,
  cta_text    VARCHAR(255),
  cta_url     VARCHAR(500),
  order_index INT DEFAULT 0,
  updated_at  DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ── SEO ──────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS seo_settings (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  page_name        VARCHAR(100) NOT NULL UNIQUE,
  meta_title       VARCHAR(255),
  meta_description TEXT,
  meta_keywords    TEXT,
  og_image_url     VARCHAR(500),
  favicon_url      VARCHAR(500),
  updated_at       DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ── PROGRAMS ─────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS programs (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  title       VARCHAR(255) NOT NULL,
  slug        VARCHAR(255) NOT NULL UNIQUE,
  description TEXT,
  start_date  DATE,
  end_date    DATE,
  status      VARCHAR(20) DEFAULT 'upcoming',
  is_active   BOOLEAN DEFAULT TRUE,
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ── CONTACT ──────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS contact_messages (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  sender_name  VARCHAR(255) NOT NULL,
  sender_email VARCHAR(320) NOT NULL,
  subject      VARCHAR(255) NOT NULL,
  message      TEXT NOT NULL,
  is_read      BOOLEAN DEFAULT FALSE,
  created_at   DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ── SEED DATA ────────────────────────────────────────────────

INSERT IGNORE INTO roles (name) VALUES
  ('Super Admin'), ('Editor'), ('Student');

INSERT IGNORE INTO permissions (name) VALUES
  ('create_post'), ('edit_post'), ('delete_post'),
  ('create_program'), ('edit_program'), ('delete_program'),
  ('manage_users'), ('manage_roles'),
  ('edit_landing_page'), ('manage_seo'), ('read_contacts');
