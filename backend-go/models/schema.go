package models

import (
	"time"
)

// ==========================================
// MODUL RBAC (Role-Based Access Control)
// ==========================================

type Role struct {
	ID          uint         `gorm:"primaryKey"`
	Name        string       `gorm:"type:varchar(50);unique;not null"`
	Description string       `gorm:"type:text"`
	CreatedAt   time.Time
	// Relasi ke User (One-to-Many)
	Users       []User       `gorm:"foreignKey:RoleID"`
	// Relasi ke Permission (Many-to-Many). GORM akan otomatis buat tabel "role_permissions"
	Permissions []Permission `gorm:"many2many:role_permissions;"`
}

type Permission struct {
	ID          uint   `gorm:"primaryKey"`
	Name        string `gorm:"type:varchar(50);unique;not null"`
	Description string `gorm:"type:text"`
}

type User struct {
	ID           uint      `gorm:"primaryKey"`
	RoleID       uint      // Foreign Key ke tabel Roles
	Username     string    `gorm:"type:varchar(100);unique;not null"`
	Email        string    `gorm:"type:varchar(100);unique;not null"`
	PasswordHash string    `gorm:"type:varchar(255);not null"`
	CreatedAt    time.Time
	UpdatedAt    time.Time
	// Relasi ke Post (One-to-Many, 1 User bisa buat banyak Post)
	Posts        []Post    `gorm:"foreignKey:AuthorID"`
}

// ==========================================
// MODUL CMS (Content Management System)
// ==========================================

type Category struct {
	ID          uint   `gorm:"primaryKey"`
	Name        string `gorm:"type:varchar(100);not null"`
	Slug        string `gorm:"type:varchar(100);unique;not null"`
	Description string `gorm:"type:text"`
	// Relasi ke Post (One-to-Many)
	Posts       []Post `gorm:"foreignKey:CategoryID"`
}

type Tag struct {
	ID    uint   `gorm:"primaryKey"`
	Name  string `gorm:"type:varchar(50);not null"`
	Slug  string `gorm:"type:varchar(50);unique;not null"`
}

type Post struct {
	ID         uint      `gorm:"primaryKey"`
	AuthorID   uint      // Foreign Key ke tabel Users
	CategoryID uint      // Foreign Key ke tabel Categories
	Title      string    `gorm:"type:varchar(255);not null"`
	Slug       string    `gorm:"type:varchar(255);unique;not null"`
	Content    string    `gorm:"type:text;not null"`
	Status     string    `gorm:"type:enum('draft','published');default:'draft'"`
	CreatedAt  time.Time
	UpdatedAt  time.Time
	// Relasi ke Tag (Many-to-Many). GORM akan otomatis buat tabel "post_tags"
	Tags       []Tag     `gorm:"many2many:post_tags;"`
}