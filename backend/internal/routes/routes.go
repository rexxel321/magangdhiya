package routes

import (
	"cms-responsaibility/internal/handlers"
	"cms-responsaibility/internal/middleware"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
)

func Setup(r *gin.Engine, frontendURL string) {
	// CORS
	r.Use(cors.New(cors.Config{
		AllowOrigins:     []string{frontendURL},
		AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Authorization"},
		AllowCredentials: true,
	}))

	api := r.Group("/api")

	// ── Public Routes ────────────────────────────────────────
	auth := api.Group("/auth")
	{
		auth.POST("/login", handlers.Login)
		auth.POST("/register", handlers.Register)
	}

	// Blog (public)
	api.GET("/posts", handlers.ListPosts)
	api.GET("/posts/:slug", handlers.GetPost)
	api.GET("/categories", handlers.ListCategories)
	api.GET("/tags", handlers.ListTags)

	// Programs (public)
	api.GET("/programs", handlers.ListPrograms)
	api.GET("/programs/:slug", handlers.GetProgram)

	// Landing (public)
	api.GET("/landing", handlers.ListSections)
	api.GET("/landing/:key", handlers.GetSection)

	// SEO (public)
	api.GET("/seo/:page", handlers.GetSEO)

	// Contact (public submit)
	api.POST("/contact", handlers.SubmitContact)

	// ── Protected Routes (JWT required) ──────────────────────
	admin := api.Group("/admin")
	admin.Use(middleware.AuthRequired())
	{
		// Auth
		admin.POST("/auth/logout", handlers.Logout)
		admin.GET("/auth/me", handlers.Me)

		// Users
		admin.GET("/users", handlers.ListUsers)
		admin.GET("/users/:id", handlers.GetUser)
		admin.POST("/users", handlers.CreateUser)
		admin.PUT("/users/:id", handlers.UpdateUser)
		admin.DELETE("/users/:id", handlers.DeleteUser)

		// Posts
		admin.GET("/posts", handlers.ListAllPosts)
		admin.POST("/posts", handlers.CreatePost)
		admin.PUT("/posts/:id", handlers.UpdatePost)
		admin.DELETE("/posts/:id", handlers.DeletePost)

		// Categories
		admin.POST("/categories", handlers.CreateCategory)
		admin.PUT("/categories/:id", handlers.UpdateCategory)
		admin.DELETE("/categories/:id", handlers.DeleteCategory)

		// Tags
		admin.POST("/tags", handlers.CreateTag)
		admin.PUT("/tags/:id", handlers.UpdateTag)
		admin.DELETE("/tags/:id", handlers.DeleteTag)

		// Landing
		admin.GET("/landing", handlers.ListAllSections)
		admin.PUT("/landing/:key", handlers.UpsertSection)

		// SEO
		admin.PUT("/seo/:page", handlers.UpsertSEO)

		// Programs
		admin.GET("/programs", handlers.ListAllPrograms)
		admin.POST("/programs", handlers.CreateProgram)
		admin.PUT("/programs/:id", handlers.UpdateProgram)
		admin.DELETE("/programs/:id", handlers.DeleteProgram)

		// Contacts
		admin.GET("/contacts", handlers.ListContacts)
		admin.PUT("/contacts/:id/read", handlers.MarkContactRead)
		admin.DELETE("/contacts/:id", handlers.DeleteContact)
	}
}
