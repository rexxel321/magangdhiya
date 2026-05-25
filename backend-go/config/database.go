package config

import (
	"fmt"
	"log"
	"os"
	"time"

	"backend-go/models"
	"gorm.io/driver/mysql"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

var DB *gorm.DB

func ConnectDB() {
	// FIX: Ambil dari environment variable, bukan hardcode
	// Isi nilai-nilai ini di file .env kamu
	dbUser     := getEnv("DB_USER", "root")
	dbPassword := getEnv("DB_PASSWORD", "")
	dbHost     := getEnv("DB_HOST", "127.0.0.1")
	dbPort     := getEnv("DB_PORT", "3306")
	dbName     := getEnv("DB_NAME", "rai_cms_db")

	dsn := fmt.Sprintf(
		"%s:%s@tcp(%s:%s)/%s?charset=utf8mb4&parseTime=True&loc=Local",
		dbUser, dbPassword, dbHost, dbPort, dbName,
	)

	database, err := gorm.Open(mysql.Open(dsn), &gorm.Config{
		// FIX: Tampilkan log SQL saat development agar mudah debug
		Logger: logger.Default.LogMode(logger.Info),
	})
	if err != nil {
		log.Fatal("Gagal terhubung ke database MySQL:", err)
	}

	// FIX: Konfigurasi connection pool agar performa lebih baik
	sqlDB, err := database.DB()
	if err != nil {
		log.Fatal("Gagal mendapatkan instance database:", err)
	}
	sqlDB.SetMaxIdleConns(10)           // maksimal koneksi idle
	sqlDB.SetMaxOpenConns(100)          // maksimal koneksi aktif
	sqlDB.SetConnMaxLifetime(time.Hour) // koneksi di-recycle setiap 1 jam

	// FIX: Tambahkan SEMUA model yang ada di schema.go
	// Sebelumnya banyak tabel yang tidak di-migrate (RevokedToken, PageSection, dll)
	err = database.AutoMigrate(
		// RBAC
		&models.Role{},
		&models.Permission{},
		&models.RolePermission{},
		&models.User{},

		// Auth
		&models.RevokedToken{},

		// Blog / CMS
		&models.Category{},
		&models.Tag{},
		&models.Post{},

		// Landing Page
		&models.PageSection{},
		&models.PageStat{},
		&models.CTA{},
		&models.SeoSetting{},
		&models.SiteSetting{},

		// Programs
		&models.Program{},
		&models.ProgramEnrollment{},

		// Contact
		&models.ContactSubmission{},
	)

	if err != nil {
		log.Fatal("Gagal melakukan migrasi database:", err)
	}

	DB = database
	log.Println("Koneksi dan Migrasi Database MySQL berhasil!")
}

// getEnv mengambil nilai dari environment variable.
// Jika tidak ada, gunakan nilai default.
// Contoh penggunaan: DB_USER=admin go run main.go
// Atau pakai library godotenv untuk load dari file .env otomatis.
func getEnv(key, defaultValue string) string {
	if value, exists := os.LookupEnv(key); exists {
		return value
	}
	return defaultValue
}