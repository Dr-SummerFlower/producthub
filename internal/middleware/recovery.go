package middleware

import (
	"log/slog"
	"net/http"

	"github.com/gin-gonic/gin"
)

// Recovery 捕获请求处理过程中的 panic，并返回统一的 500 错误。
//
// panic 的详细信息会写入日志，避免直接暴露给客户端。
func Recovery(logger *slog.Logger) gin.HandlerFunc {
	if logger == nil {
		logger = slog.Default()
	}
	return func(c *gin.Context) {
		defer func() {
			if rec := recover(); rec != nil {
				logger.Error("运行时异常", "type", "SYSTEM", "error", rec)
				c.AbortWithStatusJSON(http.StatusInternalServerError, gin.H{"error": "内部服务错误"})
			}
		}()
		c.Next()
	}
}
