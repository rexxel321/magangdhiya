package database

import (
	"fmt"
	"log"

	"cms-responsaibility/internal/config"
	"cms-responsaibility/internal/models"

	"gorm.io/driver/mysql"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

var DB *gorm.DB

func Connect(cfg *config.Config) {
	dsn := fmt.Sprintf(
		"%s:%s@tcp(%s:%s)/%s?charset=utf8mb4&parseTime=True&loc=Local",
		cfg.DBUser, cfg.DBPassword, cfg.DBHost, cfg.DBPort, cfg.DBName,
	)

	db, err := gorm.Open(mysql.Open(dsn), &gorm.Config{
		Logger: logger.Default.LogMode(logger.Info),
	})
	if err != nil {
		log.Fatalf("❌ Gagal koneksi ke database: %v", err)
	}

	log.Println("✅ Database MySQL terhubung")
	DB = db
}

func AutoMigrate() {
	err := DB.AutoMigrate(
		&models.Role{},
		&models.Permission{},
		&models.RolePermission{},
		&models.User{},
		&models.RevokedToken{},
		&models.Category{},
		&models.Tag{},
		&models.Post{},
		&models.PostTag{},
		&models.LandingPageSection{},
		&models.SEOSetting{},
		&models.Program{},
		&models.ContactMessage{},
	)
	if err != nil {
		log.Fatalf("❌ Gagal auto-migrate: %v", err)
	}
	log.Println("✅ Tabel database berhasil dimigrasikan")
}

// Seed mengisi data awal yang wajib ada agar aplikasi bisa berjalan.
// Fungsi ini aman dijalankan berulang kali (idempotent).
func Seed() {
	// ── Roles ──────────────────────────────────────────────────
	roles := []models.Role{
		{ID: 1, Name: "Super Admin"},
		{ID: 2, Name: "Editor"},
		{ID: 3, Name: "Student"},
	}
	for _, r := range roles {
		// FirstOrCreate: hanya insert jika belum ada
		DB.FirstOrCreate(&models.Role{}, models.Role{ID: r.ID, Name: r.Name})
	}
	log.Println("✅ Seed roles selesai")

	// ── Permissions ────────────────────────────────────────────
	permissions := []string{
		"create_post", "edit_post", "delete_post",
		"create_program", "edit_program", "delete_program",
		"manage_users", "manage_roles",
		"edit_landing_page", "manage_seo", "read_contacts",
	}
	for _, p := range permissions {
		DB.FirstOrCreate(&models.Permission{}, models.Permission{Name: p})
	}
	log.Println("✅ Seed permissions selesai")
}
