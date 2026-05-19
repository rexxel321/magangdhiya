package controllers

import (
	"backend-go/config"
	"backend-go/models"
	"net/http"

	"github.com/gin-gonic/gin"
)

// Struct untuk menangkap input dari Postman/Frontend
type PostInput struct {
	Title      string `json:"title" binding:"required"`
	Slug       string `json:"slug" binding:"required"`
	Content    string `json:"content" binding:"required"`
	CategoryID uint   `json:"category_id" binding:"required"`
	Status     string `json:"status"` // "draft" atau "published"
}

// Fungsi untuk melihat semua artikel
func GetPosts(c *gin.Context) {
	var posts []models.Post
	
	// Mengambil semua data post. 
	// Preload digunakan agar GORM otomatis menarik data Tag terkait jika ada.
	if err := config.DB.Preload("Tags").Find(&posts).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal mengambil data artikel"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "Berhasil mengambil data artikel",
		"data":    posts,
	})
}

// Fungsi untuk membuat artikel baru
func CreatePost(c *gin.Context) {
	var input PostInput

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Ambil user_id dari JWT token yang sedang login
	// jwt.MapClaims secara default membaca angka sebagai float64, jadi kita konversi ke uint
	authorIDRaw, _ := c.Get("user_id")
	authorID := uint(authorIDRaw.(float64))

	// Susun data untuk disimpan ke database
	post := models.Post{
		Title:      input.Title,
		Slug:       input.Slug,
		Content:    input.Content,
		CategoryID: input.CategoryID,
		Status:     input.Status,
		AuthorID:   authorID, 
	}

	// Simpan ke database
	if err := config.DB.Create(&post).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal menyimpan artikel. Pastikan Category ID valid."})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"message": "Artikel berhasil dibuat",
		"data":    post,
	})
}

// Update Artikel
func UpdatePost(c *gin.Context) {
	id := c.Param("id")
	var post models.Post
	if err := config.DB.First(&post, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Artikel tidak ditemukan"})
		return
	}

	var input struct {
		Title      string `json:"title"`
		Slug       string `json:"slug"`
		Content    string `json:"content"`
		Status     string `json:"status"`
		CategoryID uint   `json:"category_id"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	config.DB.Model(&post).Updates(models.Post{
		Title:      input.Title,
		Slug:       input.Slug,
		Content:    input.Content,
		Status:     input.Status,
		CategoryID: input.CategoryID,
	})

	c.JSON(http.StatusOK, gin.H{"message": "Artikel berhasil diupdate", "data": post})
}

// Hapus Artikel
func DeletePost(c *gin.Context) {
	id := c.Param("id")
	var post models.Post
	if err := config.DB.First(&post, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Artikel tidak ditemukan"})
		return
	}

	config.DB.Delete(&post)
	c.JSON(http.StatusOK, gin.H{"message": "Artikel berhasil dihapus"})
}