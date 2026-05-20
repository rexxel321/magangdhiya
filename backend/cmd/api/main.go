package main

import (
	"fmt"
	"log"

	"cms-responsaibility/internal/config"
	"cms-responsaibility/internal/database"
	"cms-responsaibility/internal/middleware"
	"cms-responsaibility/internal/routes"

	"github.com/gin-gonic/gin"
)

func main() {
	// Load config
	cfg := config.Load()

	// Connect ke database
	database.Connect(cfg)

	// Auto-migrate semua tabel
	database.AutoMigrate()

	// Seed data awal (roles, permissions)
	database.Seed()

	// Init JWT secret
	middleware.InitJWT(cfg)

	// Setup Gin router
	r := gin.Default()

	// Health check
	r.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "ok", "service": "CMS ResponsAIbility API"})
	})

	// Setup semua routes
	routes.Setup(r, cfg.FrontendURL)

	// Jalankan server
	addr := fmt.Sprintf(":%s", cfg.Port)
	log.Printf("🚀 Server berjalan di http://localhost%s", addr)
	if err := r.Run(addr); err != nil {
		log.Fatalf("❌ Server gagal dijalankan: %v", err)
	}
}
