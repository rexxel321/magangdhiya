package main

import (
	"backend-go/config"
	"backend-go/controllers"
	"backend-go/middlewares"
	"net/http"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
)

func main() {
	config.ConnectDB()

	r := gin.Default()

	// Pasang CORS di sini agar semua API bisa diakses dari frontend
	// Gunakan konfigurasi ini agar browser berhenti memblokir request Next.js
	r.Use(cors.New(cors.Config{
		AllowAllOrigins:  true, // Mengizinkan akses dari localhost, IP Wi-Fi, dll
		AllowMethods:     []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Accept", "Authorization"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
	}))

	r.GET("/", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"message": "Welcome to rAi CMS API!"})
	})

	r.GET("/ping", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"message": "pong"})
	})

	// === ROUTE UNTUK ROLE ===
	api := r.Group("/api")
	{
		api.GET("/roles", controllers.GetRoles)
		api.POST("/roles", controllers.CreateRole)

		// === ROUTE UNTUK USER ===
		api.POST("/register", controllers.RegisterUser) // Tambahkan baris ini
		api.POST("/login", controllers.LoginUser)
	}

	// === ROUTE TERPROTEKSI (Wajib Login) ===
	protected := r.Group("/api")
	protected.Use(middlewares.RequireAuth()) // Pasang "satpam" di sini
	{
		// Coba buat endpoint untuk mengecek profil user yang sedang login
		protected.GET("/profile", func(c *gin.Context) {
			// Ambil user_id yang tadi disimpan oleh middleware
			userID := c.MustGet("user_id")
			roleID := c.MustGet("role_id")

			c.JSON(http.StatusOK, gin.H{
				"message": "Selamat, Anda berhasil masuk ke area terproteksi!",
				"user_id": userID,
				"role_id": roleID,
			})
		})

		// === ROUTE UNTUK POSTS (ARTIKEL) ===
		protected.GET("/posts", controllers.GetPosts)
		protected.POST("/posts", controllers.CreatePost)
		r.PUT("/api/posts/:id", controllers.UpdatePost)
		r.DELETE("/api/posts/:id", controllers.DeletePost)
		r.GET("/api/categories", controllers.GetCategories)
		r.POST("/api/categories", controllers.CreateCategory)
		r.PUT("/api/categories/:id", controllers.UpdateCategory)
		r.DELETE("/api/categories/:id", controllers.DeleteCategory)
	}

	r.Run(":8080")
}
