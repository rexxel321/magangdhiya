package handlers

import (
	"net/http"

	"cms-responsaibility/internal/database"
	"cms-responsaibility/internal/models"

	"github.com/gin-gonic/gin"
)

type programInput struct {
	Title       string `json:"title" binding:"required"`
	Slug        string `json:"slug" binding:"required"`
	Description string `json:"description"`
	StartDate   string `json:"start_date"` // format: 2006-01-02
	EndDate     string `json:"end_date"`
	Status      string `json:"status"`
	IsActive    *bool  `json:"is_active"`
}

// ListPrograms GET /api/programs (public, hanya aktif)
func ListPrograms(c *gin.Context) {
	var programs []models.Program
	database.DB.Where("is_active = ?", true).Order("created_at desc").Find(&programs)
	c.JSON(http.StatusOK, programs)
}

// GetProgram GET /api/programs/:slug (public)
func GetProgram(c *gin.Context) {
	var program models.Program
	if err := database.DB.Where("slug = ?", c.Param("slug")).First(&program).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Program tidak ditemukan"})
		return
	}
	c.JSON(http.StatusOK, program)
}

// ListAllPrograms GET /api/admin/programs (auth)
func ListAllPrograms(c *gin.Context) {
	var programs []models.Program
	database.DB.Order("created_at desc").Find(&programs)
	c.JSON(http.StatusOK, programs)
}

// CreateProgram POST /api/admin/programs (auth)
func CreateProgram(c *gin.Context) {
	var program models.Program
	if err := c.ShouldBindJSON(&program); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if err := database.DB.Create(&program).Error; err != nil {
		c.JSON(http.StatusConflict, gin.H{"error": "Slug sudah dipakai"})
		return
	}
	c.JSON(http.StatusCreated, program)
}

// UpdateProgram PUT /api/admin/programs/:id (auth)
func UpdateProgram(c *gin.Context) {
	var program models.Program
	if err := database.DB.First(&program, c.Param("id")).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Program tidak ditemukan"})
		return
	}
	c.ShouldBindJSON(&program)
	database.DB.Save(&program)
	c.JSON(http.StatusOK, program)
}

// DeleteProgram DELETE /api/admin/programs/:id (auth)
func DeleteProgram(c *gin.Context) {
	database.DB.Delete(&models.Program{}, c.Param("id"))
	c.JSON(http.StatusOK, gin.H{"message": "Program dihapus"})
}
