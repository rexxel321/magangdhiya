package handlers

import (
	"net/http"

	"cms-responsaibility/internal/database"
	"cms-responsaibility/internal/models"

	"github.com/gin-gonic/gin"
)

// ListSections GET /api/landing (public)
func ListSections(c *gin.Context) {
	var sections []models.LandingPageSection
	database.DB.Where("is_visible = ?", true).Order("order_index asc").Find(&sections)
	c.JSON(http.StatusOK, sections)
}

// ListAllSections GET /api/admin/landing (auth, semua section)
func ListAllSections(c *gin.Context) {
	var sections []models.LandingPageSection
	database.DB.Order("order_index asc").Find(&sections)
	c.JSON(http.StatusOK, sections)
}

// GetSection GET /api/landing/:key (public)
func GetSection(c *gin.Context) {
	var section models.LandingPageSection
	if err := database.DB.Where("section_key = ?", c.Param("key")).First(&section).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Section tidak ditemukan"})
		return
	}
	c.JSON(http.StatusOK, section)
}

// UpsertSection PUT /api/admin/landing/:key (auth)
func UpsertSection(c *gin.Context) {
	key := c.Param("key")
	var section models.LandingPageSection
	database.DB.Where("section_key = ?", key).FirstOrInit(&section)
	section.SectionKey = key

	if err := c.ShouldBindJSON(&section); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	database.DB.Save(&section)
	c.JSON(http.StatusOK, section)
}

// ── SEO ──────────────────────────────────────────────────────

// GetSEO GET /api/seo/:page (public)
func GetSEO(c *gin.Context) {
	var seo models.SEOSetting
	if err := database.DB.Where("page_name = ?", c.Param("page")).First(&seo).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "SEO setting tidak ditemukan"})
		return
	}
	c.JSON(http.StatusOK, seo)
}

// UpsertSEO PUT /api/admin/seo/:page (auth)
func UpsertSEO(c *gin.Context) {
	page := c.Param("page")
	var seo models.SEOSetting
	database.DB.Where("page_name = ?", page).FirstOrInit(&seo)
	seo.PageName = page

	if err := c.ShouldBindJSON(&seo); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	database.DB.Save(&seo)
	c.JSON(http.StatusOK, seo)
}
