package handler

import (
	"net/http"

	"github.com/gin-gonic/gin"
)

// health 处理 GET /health。
//
// 用于本地部署场景下的存活探测；返回固定 JSON：{"status":"ok"}。
// @Summary 健康检查
// @Description 用于本地部署场景下的存活探测，返回服务状态
// @Tags 系统
// @Accept json
// @Produce json
// @Success 200 {object} object "服务正常"
// @Router /health [get]
func (h *Handler) health(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{"status": "ok"})
}
