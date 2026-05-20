package handlers

import (
	"net/http"

	"cms-responsaibility/internal/database"
	"cms-responsaibility/internal/models"

	"github.com/gin-gonic/gin"
)

type postInput struct {
	Title      string `json:"title" binding:"required"`
	Slug       string `json:"slug" binding:"required"`
	Content    string `json:"content" binding:"required"`
	CategoryID *uint  `json:"category_id"`
	Status     string `json:"status"`
	TagIDs     []uint `json:"tag_ids"`
}

// ListPosts GET /api/posts (public, only published)
func ListPosts(c *gin.Context) {
	var posts []models.Post
	database.DB.Preload("Author").Preload("Category").Preload("Tags").
		Where("status = ?", "published").
		Order("created_at desc").
		Find(&posts)
	c.JSON(http.StatusOK, posts)
}

// GetPost GET /api/posts/:slug (public)
func GetPost(c *gin.Context) {
	var post models.Post
	if err := database.DB.Preload("Author").Preload("Category").Preload("Tags").
		Where("slug = ?", c.Param("slug")).First(&post).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Post tidak ditemukan"})
		return
	}
	c.JSON(http.StatusOK, post)
}

// ListAllPosts GET /api/admin/posts (auth, semua status)
func ListAllPosts(c *gin.Context) {
	var posts []models.Post
	database.DB.Preload("Author").Preload("Category").Preload("Tags").
		Order("created_at desc").Find(&posts)
	c.JSON(http.StatusOK, posts)
}

// CreatePost POST /api/admin/posts
func CreatePost(c *gin.Context) {
	var input postInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	authorID, _ := c.Get("user_id")
	status := input.Status
	if status == "" {
		status = "draft"
	}

	post := models.Post{
		Title:      input.Title,
		Slug:       input.Slug,
		Content:    input.Content,
		AuthorID:   authorID.(uint),
		CategoryID: input.CategoryID,
		Status:     status,
	}

	if err := database.DB.Create(&post).Error; err != nil {
		c.JSON(http.StatusConflict, gin.H{"error": "Slug sudah dipakai"})
		return
	}

	// Assign tags
	if len(input.TagIDs) > 0 {
		var tags []models.Tag
		database.DB.Find(&tags, input.TagIDs)
		database.DB.Model(&post).Association("Tags").Replace(tags)
	}

	c.JSON(http.StatusCreated, gin.H{"message": "Post berhasil dibuat", "post_id": post.ID})
}

// UpdatePost PUT /api/admin/posts/:id
func UpdatePost(c *gin.Context) {
	var post models.Post
	if err := database.DB.First(&post, c.Param("id")).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Post tidak ditemukan"})
		return
	}

	var input postInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	database.DB.Model(&post).Updates(map[string]interface{}{
		"title": input.Title, "slug": input.Slug,
		"content": input.Content, "category_id": input.CategoryID,
		"status": input.Status,
	})

	if len(input.TagIDs) > 0 {
		var tags []models.Tag
		database.DB.Find(&tags, input.TagIDs)
		database.DB.Model(&post).Association("Tags").Replace(tags)
	}

	c.JSON(http.StatusOK, gin.H{"message": "Post berhasil diupdate"})
}

// DeletePost DELETE /api/admin/posts/:id
func DeletePost(c *gin.Context) {
	if err := database.DB.Delete(&models.Post{}, c.Param("id")).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Post tidak ditemukan"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Post berhasil dihapus"})
}

// ── Categories ───────────────────────────────────────────────

// ListCategories GET /api/categories
func ListCategories(c *gin.Context) {
	var cats []models.Category
	database.DB.Find(&cats)
	c.JSON(http.StatusOK, cats)
}

type categoryInput struct {
	Name string `json:"name" binding:"required"`
	Slug string `json:"slug" binding:"required"`
}

// CreateCategory POST /api/admin/categories
func CreateCategory(c *gin.Context) {
	var input categoryInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	cat := models.Category{Name: input.Name, Slug: input.Slug}
	if err := database.DB.Create(&cat).Error; err != nil {
		c.JSON(http.StatusConflict, gin.H{"error": "Slug sudah dipakai"})
		return
	}
	c.JSON(http.StatusCreated, cat)
}

// UpdateCategory PUT /api/admin/categories/:id
func UpdateCategory(c *gin.Context) {
	var cat models.Category
	if err := database.DB.First(&cat, c.Param("id")).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Kategori tidak ditemukan"})
		return
	}
	var input categoryInput
	c.ShouldBindJSON(&input)
	database.DB.Model(&cat).Updates(input)
	c.JSON(http.StatusOK, cat)
}

// DeleteCategory DELETE /api/admin/categories/:id
func DeleteCategory(c *gin.Context) {
	database.DB.Delete(&models.Category{}, c.Param("id"))
	c.JSON(http.StatusOK, gin.H{"message": "Kategori dihapus"})
}

// ── Tags ─────────────────────────────────────────────────────

// ListTags GET /api/tags
func ListTags(c *gin.Context) {
	var tags []models.Tag
	database.DB.Find(&tags)
	c.JSON(http.StatusOK, tags)
}

type tagInput struct {
	Name string `json:"name" binding:"required"`
	Slug string `json:"slug" binding:"required"`
}

// CreateTag POST /api/admin/tags
func CreateTag(c *gin.Context) {
	var input tagInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	tag := models.Tag{Name: input.Name, Slug: input.Slug}
	if err := database.DB.Create(&tag).Error; err != nil {
		c.JSON(http.StatusConflict, gin.H{"error": "Slug sudah dipakai"})
		return
	}
	c.JSON(http.StatusCreated, tag)
}

// UpdateTag PUT /api/admin/tags/:id
func UpdateTag(c *gin.Context) {
	var tag models.Tag
	if err := database.DB.First(&tag, c.Param("id")).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Tag tidak ditemukan"})
		return
	}
	var input tagInput
	c.ShouldBindJSON(&input)
	database.DB.Model(&tag).Updates(input)
	c.JSON(http.StatusOK, tag)
}

// DeleteTag DELETE /api/admin/tags/:id
func DeleteTag(c *gin.Context) {
	database.DB.Delete(&models.Tag{}, c.Param("id"))
	c.JSON(http.StatusOK, gin.H{"message": "Tag dihapus"})
}
