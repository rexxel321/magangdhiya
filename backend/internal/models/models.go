package models

import (
	"time"

	"gorm.io/datatypes"
)

// ── RBAC ─────────────────────────────────────────────────────

type Role struct {
	ID          uint         `gorm:"primaryKey;autoIncrement" json:"id"`
	Name        string       `gorm:"size:100;not null" json:"name"`
	CreatedAt   time.Time    `json:"created_at"`
	Users       []User       `gorm:"foreignKey:RoleID" json:"-"`
	Permissions []Permission `gorm:"many2many:role_permissions;" json:"permissions,omitempty"`
}

type Permission struct {
	ID    uint   `gorm:"primaryKey;autoIncrement" json:"id"`
	Name  string `gorm:"size:100;not null;uniqueIndex" json:"name"`
	Roles []Role `gorm:"many2many:role_permissions;" json:"-"`
}

type RolePermission struct {
	RoleID       uint `gorm:"primaryKey" json:"role_id"`
	PermissionID uint `gorm:"primaryKey" json:"permission_id"`
}

type User struct {
	ID        uint      `gorm:"primaryKey;autoIncrement" json:"id"`
	Name      string    `gorm:"size:255;not null" json:"name"`
	Email     string    `gorm:"size:255;not null;uniqueIndex" json:"email"`
	Password  string    `gorm:"size:255;not null" json:"-"`
	RoleID    uint      `gorm:"not null" json:"role_id"`
	Role      *Role     `gorm:"foreignKey:RoleID" json:"role,omitempty"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

// ── AUTH ─────────────────────────────────────────────────────

type RevokedToken struct {
	ID        uint      `gorm:"primaryKey;autoIncrement" json:"id"`
	UserID    uint      `gorm:"not null;index" json:"user_id"`
	TokenHash string    `gorm:"size:255;not null;uniqueIndex" json:"token_hash"`
	RevokedAt time.Time `gorm:"not null" json:"revoked_at"`
	ExpiresAt time.Time `gorm:"not null;index" json:"expires_at"`
}

// ── BLOG ─────────────────────────────────────────────────────

type Category struct {
	ID    uint   `gorm:"primaryKey;autoIncrement" json:"id"`
	Name  string `gorm:"size:100;not null" json:"name"`
	Slug  string `gorm:"size:100;not null;uniqueIndex" json:"slug"`
	Posts []Post `gorm:"foreignKey:CategoryID" json:"-"`
}

type Tag struct {
	ID    uint   `gorm:"primaryKey;autoIncrement" json:"id"`
	Name  string `gorm:"size:100;not null" json:"name"`
	Slug  string `gorm:"size:100;not null;uniqueIndex" json:"slug"`
	Posts []Post `gorm:"many2many:post_tags;" json:"-"`
}

type Post struct {
	ID         uint      `gorm:"primaryKey;autoIncrement" json:"id"`
	Title      string    `gorm:"size:255;not null" json:"title"`
	Slug       string    `gorm:"size:255;not null;uniqueIndex" json:"slug"`
	Content    string    `gorm:"type:text;not null" json:"content"`
	AuthorID   uint      `gorm:"not null" json:"author_id"`
	Author     *User     `gorm:"foreignKey:AuthorID" json:"author,omitempty"`
	CategoryID *uint     `json:"category_id"`
	Category   *Category `gorm:"foreignKey:CategoryID" json:"category,omitempty"`
	Status     string    `gorm:"size:20;not null;default:draft" json:"status"`
	Tags       []Tag     `gorm:"many2many:post_tags;" json:"tags,omitempty"`
	CreatedAt  time.Time `json:"created_at"`
	UpdatedAt  time.Time `json:"updated_at"`
}

type PostTag struct {
	PostID uint `gorm:"primaryKey" json:"post_id"`
	TagID  uint `gorm:"primaryKey" json:"tag_id"`
}

// ── LANDING PAGE ─────────────────────────────────────────────

type LandingPageSection struct {
	ID         uint           `gorm:"primaryKey;autoIncrement" json:"id"`
	SectionKey string         `gorm:"size:100;not null;uniqueIndex" json:"section_key"`
	Title      string         `gorm:"size:255" json:"title"`
	Subtitle   string         `gorm:"type:text" json:"subtitle"`
	Content    datatypes.JSON `gorm:"type:json" json:"content"`
	IsVisible  bool           `gorm:"default:true" json:"is_visible"`
	CTAText    string         `gorm:"size:255;column:cta_text" json:"cta_text"`
	CTAUrl     string         `gorm:"size:500;column:cta_url" json:"cta_url"`
	OrderIndex int            `gorm:"default:0" json:"order_index"`
	UpdatedAt  time.Time      `json:"updated_at"`
}

// ── SEO ──────────────────────────────────────────────────────

type SEOSetting struct {
	ID              uint      `gorm:"primaryKey;autoIncrement" json:"id"`
	PageName        string    `gorm:"size:100;not null;uniqueIndex" json:"page_name"`
	MetaTitle       string    `gorm:"size:255" json:"meta_title"`
	MetaDescription string    `gorm:"type:text" json:"meta_description"`
	MetaKeywords    string    `gorm:"type:text" json:"meta_keywords"`
	OGImageURL      string    `gorm:"size:500;column:og_image_url" json:"og_image_url"`
	FaviconURL      string    `gorm:"size:500" json:"favicon_url"`
	UpdatedAt       time.Time `json:"updated_at"`
}

// ── PROGRAMS ─────────────────────────────────────────────────

type Program struct {
	ID          uint       `gorm:"primaryKey;autoIncrement" json:"id"`
	Title       string     `gorm:"size:255;not null" json:"title"`
	Slug        string     `gorm:"size:255;not null;uniqueIndex" json:"slug"`
	Description string     `gorm:"type:text" json:"description"`
	StartDate   *time.Time `gorm:"type:date" json:"start_date"`
	EndDate     *time.Time `gorm:"type:date" json:"end_date"`
	Status      string     `gorm:"size:20;default:upcoming" json:"status"`
	IsActive    bool       `gorm:"default:true" json:"is_active"`
	CreatedAt   time.Time  `json:"created_at"`
	UpdatedAt   time.Time  `json:"updated_at"`
}

// ── CONTACT ──────────────────────────────────────────────────

type ContactMessage struct {
	ID          uint      `gorm:"primaryKey;autoIncrement" json:"id"`
	SenderName  string    `gorm:"size:255;not null" json:"sender_name"`
	SenderEmail string    `gorm:"size:320;not null" json:"sender_email"`
	Subject     string    `gorm:"size:255;not null" json:"subject"`
	Message     string    `gorm:"type:text;not null" json:"message"`
	IsRead      bool      `gorm:"default:false" json:"is_read"`
	CreatedAt   time.Time `json:"created_at"`
}
