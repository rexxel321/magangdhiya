package handlers

import (
	"net/http"

	"cms-responsaibility/internal/database"
	"cms-responsaibility/internal/models"

	"github.com/gin-gonic/gin"
)

type contactInput struct {
	SenderName  string `json:"sender_name" binding:"required"`
	SenderEmail string `json:"sender_email" binding:"required,email"`
	Subject     string `json:"subject" binding:"required"`
	Message     string `json:"message" binding:"required"`
}

// SubmitContact POST /api/contact (public)
func SubmitContact(c *gin.Context) {
	var input contactInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	msg := models.ContactMessage{
		SenderName:  input.SenderName,
		SenderEmail: input.SenderEmail,
		Subject:     input.Subject,
		Message:     input.Message,
	}
	database.DB.Create(&msg)
	c.JSON(http.StatusCreated, gin.H{"message": "Pesan berhasil dikirim, terima kasih!"})
}

// ListContacts GET /api/admin/contacts (auth)
func ListContacts(c *gin.Context) {
	var messages []models.ContactMessage
	database.DB.Order("created_at desc").Find(&messages)
	c.JSON(http.StatusOK, messages)
}

// MarkContactRead PUT /api/admin/contacts/:id/read (auth)
func MarkContactRead(c *gin.Context) {
	var msg models.ContactMessage
	if err := database.DB.First(&msg, c.Param("id")).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Pesan tidak ditemukan"})
		return
	}
	database.DB.Model(&msg).Update("is_read", true)
	c.JSON(http.StatusOK, gin.H{"message": "Pesan ditandai sudah dibaca"})
}

// DeleteContact DELETE /api/admin/contacts/:id (auth)
func DeleteContact(c *gin.Context) {
	database.DB.Delete(&models.ContactMessage{}, c.Param("id"))
	c.JSON(http.StatusOK, gin.H{"message": "Pesan dihapus"})
}
