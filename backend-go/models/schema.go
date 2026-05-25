package models

import (
	"time"
)

// ==========================================
// MODUL RBAC
// ==========================================

type Role struct {
	ID          uint         `gorm:"primaryKey;autoIncrement"`
	Name        string       `gorm:"type:varchar(50);unique;not null"`
	Description string       `gorm:"type:text"`
	CreatedAt   time.Time
	Users       []User       `gorm:"foreignKey:RoleID"`
	Permissions []Permission `gorm:"many2many:role_permissions;"`
}

type Permission struct {
	ID          uint   `gorm:"primaryKey;autoIncrement"`
	Name        string `gorm:"type:varchar(100);unique;not null"`
	Description string `gorm:"type:text"`
}

// Tabel pivot role_permissions — GORM auto-generate, tapi kita definisikan
// agar bisa dikontrol jika perlu query manual
type RolePermission struct {
	RoleID       uint `gorm:"primaryKey"`
	PermissionID uint `gorm:"primaryKey"`
}

type User struct {
	ID           uint      `gorm:"primaryKey;autoIncrement"`
	RoleID       uint      `gorm:"not null"`
	Username     string    `gorm:"type:varchar(80);unique;not null"`
	Email        string    `gorm:"type:varchar(150);unique;not null"`
	PasswordHash string    `gorm:"type:varchar(255);not null"`
	IsActive     bool      `gorm:"default:true"` // FIX: field ini ada di ERD tapi belum ada di schema
	CreatedAt    time.Time
	UpdatedAt    time.Time
	Posts        []Post    `gorm:"foreignKey:AuthorID"`
}

// ==========================================
// MODUL AUTENTIKASI — JWT Revoke
// ==========================================

// FIX: Model ini belum ada sama sekali padahal sudah ada di ERD
// Dipakai untuk mencatat token yang sudah logout agar tidak bisa dipakai lagi
type RevokedToken struct {
	ID        uint      `gorm:"primaryKey;autoIncrement"`
	UserID    uint      `gorm:"not null;index"`
	// jti = JWT ID, diambil dari claim "jti" di dalam token
	// Lebih efisien daripada hash seluruh token
	JTI       string    `gorm:"type:varchar(255);unique;not null;index:idx_revoked_jti"`
	RevokedAt time.Time `gorm:"not null"`
	ExpiresAt time.Time `gorm:"not null;index:idx_revoked_expires_at"` // untuk cleanup job
	User      User      `gorm:"foreignKey:UserID"`
}

// ==========================================
// MODUL CMS — Blog / Artikel
// ==========================================

type Category struct {
	ID          uint   `gorm:"primaryKey;autoIncrement"`
	Name        string `gorm:"type:varchar(100);not null"`
	Slug        string `gorm:"type:varchar(120);unique;not null"`
	Description string `gorm:"type:text"`
	Posts       []Post `gorm:"foreignKey:CategoryID"`
}

type Tag struct {
	ID    uint   `gorm:"primaryKey;autoIncrement"`
	Name  string `gorm:"type:varchar(80);not null"`
	Slug  string `gorm:"type:varchar(100);unique;not null"`
	Posts []Post `gorm:"many2many:post_tags;"` // FIX: relasi balik ke Post perlu ada
}

type Post struct {
	ID             uint      `gorm:"primaryKey;autoIncrement"`
	AuthorID       uint      `gorm:"not null"`
	CategoryID     uint
	Title          string    `gorm:"type:varchar(255);not null"`
	Slug           string    `gorm:"type:varchar(280);unique;not null"`
	Content        string    `gorm:"type:text"`
	Status         string    `gorm:"type:varchar(20);default:'draft'"` // draft, published, archived
	// FIX: Kolom SEO per artikel — belum ada di schema lama
	SeoTitle       string    `gorm:"type:varchar(70)"`
	SeoDescription string    `gorm:"type:varchar(160)"`
	SeoKeywords    string    `gorm:"type:text"`
	OgImageURL     string    `gorm:"type:varchar(500)"`
	PublishedAt    *time.Time // pointer agar bisa null (belum tentu langsung publish)
	CreatedAt      time.Time
	UpdatedAt      time.Time
	Tags           []Tag     `gorm:"many2many:post_tags;"`
}

// ==========================================
// MODUL LANDING PAGE & CMS DINAMIS
// ==========================================

// FIX: Semua model di bawah ini belum ada sama sekali di schema lama

// PageSection = bagian-bagian di landing page (hero, about, vision, dll)
type PageSection struct {
	ID        uint        `gorm:"primaryKey;autoIncrement"`
	Key       string      `gorm:"type:varchar(60);unique;not null"` // contoh: "hero", "about", "stats"
	Title     string      `gorm:"type:varchar(255)"`
	Subtitle  string      `gorm:"type:text"`
	Body      string      `gorm:"type:text"`
	IsVisible bool        `gorm:"default:true"`
	SortOrder int
	UpdatedAt time.Time
	UpdatedBy *uint       // FK ke users, pakai pointer agar bisa null
	Stats     []PageStat  `gorm:"foreignKey:PageSectionID"`
	CTAs      []CTA       `gorm:"foreignKey:PageSectionID"`
}

// PageStat = angka-angka statistik di landing page (100+ Countries, 50K+ Students, dll)
type PageStat struct {
	ID            uint   `gorm:"primaryKey;autoIncrement"`
	PageSectionID uint   `gorm:"not null"` // terhubung ke section mana
	Icon          string `gorm:"type:varchar(20)"`
	Value         string `gorm:"type:varchar(20);not null"`
	Label         string `gorm:"type:varchar(80);not null"`
	SortOrder     int
	IsVisible     bool   `gorm:"default:true"`
}

// CTA = tombol ajakan bertindak (Get Started, Learn More, dll)
type CTA struct {
	ID            uint   `gorm:"primaryKey;autoIncrement"`
	PageSectionID uint
	Label         string `gorm:"type:varchar(100);not null"`
	URL           string `gorm:"type:varchar(500);not null"`
	Target        string `gorm:"type:varchar(20)"` // _blank atau _self
	Style         string `gorm:"type:varchar(30)"` // primary, secondary, outline
	IsVisible     bool   `gorm:"default:true"`
	SortOrder     int
}

// SeoSetting = pengaturan SEO per halaman statis (home, about, programs)
type SeoSetting struct {
	ID              uint      `gorm:"primaryKey;autoIncrement"`
	PageKey         string    `gorm:"type:varchar(60);unique;not null"` // contoh: "home", "about"
	MetaTitle       string    `gorm:"type:varchar(70)"`
	MetaDescription string    `gorm:"type:varchar(160)"`
	MetaKeywords    string    `gorm:"type:text"`
	OgTitle         string    `gorm:"type:varchar(100)"`
	OgDescription   string    `gorm:"type:varchar(200)"`
	OgImageURL      string    `gorm:"type:varchar(500)"`
	FaviconURL      string    `gorm:"type:varchar(500)"`
	UpdatedAt       time.Time
	UpdatedBy       *uint
}

// SiteSetting = pengaturan umum situs (nama situs, tagline, dsb) dalam format key-value
type SiteSetting struct {
	ID        uint      `gorm:"primaryKey;autoIncrement"`
	Key       string    `gorm:"type:varchar(60);unique;not null"`
	Value     string    `gorm:"type:text"`
	UpdatedAt time.Time
}

// ==========================================
// MODUL PROGRAMS / BOOTCAMP
// ==========================================

// FIX: Model ini juga belum ada
type Program struct {
	ID                   uint      `gorm:"primaryKey;autoIncrement"`
	Title                string    `gorm:"type:varchar(200);not null"`
	Slug                 string    `gorm:"type:varchar(220);unique;not null"`
	Description          string    `gorm:"type:text"`
	Type                 string    `gorm:"type:varchar(30)"`
	StartDate            *time.Time
	EndDate              *time.Time
	RegistrationDeadline *time.Time
	Location             string    `gorm:"type:varchar(200)"`
	Capacity             int
	Status               string    `gorm:"type:varchar(20)"` // upcoming, ongoing, completed
	Thumbnail            string    `gorm:"type:varchar(500)"`
	// Kolom SEO per program (sama seperti Post)
	SeoTitle             string    `gorm:"type:varchar(70)"`
	SeoDescription       string    `gorm:"type:varchar(160)"`
	SeoKeywords          string    `gorm:"type:text"`
	OgImageURL           string    `gorm:"type:varchar(500)"`
	CreatedBy            uint
	CreatedAt            time.Time
	UpdatedAt            time.Time
	Enrollments          []ProgramEnrollment `gorm:"foreignKey:ProgramID"`
}

// ProgramEnrollment = data pendaftaran user ke program
type ProgramEnrollment struct {
	ID         uint      `gorm:"primaryKey;autoIncrement"`
	ProgramID  uint      `gorm:"not null;uniqueIndex:uq_enrollment"`
	UserID     uint      `gorm:"not null;uniqueIndex:uq_enrollment"` // 1 user tidak bisa daftar program yang sama 2x
	EnrolledAt time.Time
	Status     string    `gorm:"type:varchar(20)"` // pending, confirmed, cancelled
	Program    Program   `gorm:"foreignKey:ProgramID"`
	User       User      `gorm:"foreignKey:UserID"`
}

// ==========================================
// MODUL CONTACT / FORM SUBMISSIONS
// ==========================================

// FIX: Model ini juga belum ada
type ContactSubmission struct {
	ID        uint      `gorm:"primaryKey;autoIncrement"`
	Name      string    `gorm:"type:varchar(120);not null"`
	Email     string    `gorm:"type:varchar(150);not null"`
	Subject   string    `gorm:"type:varchar(200)"`
	Message   string    `gorm:"type:text;not null"`
	Status    string    `gorm:"type:varchar(20);default:'unread'"` // unread, read, replied
	CreatedAt time.Time
	ReadAt    *time.Time // pointer agar bisa null
	ReadBy    *uint      // FK ke users, null kalau belum dibaca
}