package handlers

import (
	"net/http"

	"cms-responsaibility/internal/database"
	"cms-responsaibility/internal/models"

	"github.com/gin-gonic/gin"
	"golang.org/x/crypto/bcrypt"
)

// ListUsers GET /api/users
func ListUsers(c *gin.Context) {
	var users []models.User
	database.DB.Preload("Role").Find(&users)
	c.JSON(http.StatusOK, users)
}

// GetUser GET /api/users/:id
func GetUser(c *gin.Context) {
	var user models.User
	if err := database.DB.Preload("Role").First(&user, c.Param("id")).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "User tidak ditemukan"})
		return
	}
	c.JSON(http.StatusOK, user)
}

type userInput struct {
	Name     string `json:"name" binding:"required"`
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password"`
	RoleID   uint   `json:"role_id" binding:"required"`
}

// CreateUser POST /api/users
func CreateUser(c *gin.Context) {
	var input userInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	hash, _ := bcrypt.GenerateFromPassword([]byte(input.Password), bcrypt.DefaultCost)
	user := models.User{Name: input.Name, Email: input.Email, Password: string(hash), RoleID: input.RoleID}

	if err := database.DB.Create(&user).Error; err != nil {
		c.JSON(http.StatusConflict, gin.H{"error": "Email sudah dipakai"})
		return
	}
	c.JSON(http.StatusCreated, gin.H{"message": "User berhasil dibuat", "user_id": user.ID})
}

// UpdateUser PUT /api/users/:id
func UpdateUser(c *gin.Context) {
	var user models.User
	if err := database.DB.First(&user, c.Param("id")).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "User tidak ditemukan"})
		return
	}

	var input userInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	updates := map[string]interface{}{"name": input.Name, "email": input.Email, "role_id": input.RoleID}
	if input.Password != "" {
		hash, _ := bcrypt.GenerateFromPassword([]byte(input.Password), bcrypt.DefaultCost)
		updates["password"] = string(hash)
	}

	database.DB.Model(&user).Updates(updates)
	c.JSON(http.StatusOK, gin.H{"message": "User berhasil diupdate"})
}

// DeleteUser DELETE /api/users/:id
func DeleteUser(c *gin.Context) {
	if err := database.DB.Delete(&models.User{}, c.Param("id")).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "User tidak ditemukan"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "User berhasil dihapus"})
}
