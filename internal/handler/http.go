package handler

import (
	"errors"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/Dr-SummerFlower/producthub/internal/repository"
	"github.com/Dr-SummerFlower/producthub/internal/service"
	"gorm.io/gorm"

	"github.com/gin-gonic/gin"
)

// ErrorResponse 为面向前端/调用方的错误响应结构体。
type ErrorResponse struct {
	// Error 为面向前端/调用方的中文错误消息。
	Error string `json:"error"`
}

type errorResponse struct {
	// Error 为面向前端/调用方的中文错误消息。
	Error string `json:"error"`
}

// writeError 将业务错误统一映射为 HTTP 状态码与中文错误消息。
//
// 映射策略尽量“稳定且可预期”：
// - 参数错误：400
// - 业务校验失败（如库存不足、停用状态）：400
// - 记录不存在：404
// - 唯一约束冲突：409
// - 其余未知错误：500（不直接暴露底层错误细节）
func writeError(c *gin.Context, err error) {
	if err == nil {
		return
	}

	code := http.StatusInternalServerError
	msg := "内部服务错误"

	switch {
	case errors.Is(err, service.ErrInvalidArgument):
		code = http.StatusBadRequest
		msg = "参数错误"
	case errors.Is(err, repository.ErrInsufficientStock):
		code = http.StatusBadRequest
		msg = "库存不足"
	case errors.Is(err, repository.ErrProductDisabled), errors.Is(err, repository.ErrSupplierDisabled):
		code = http.StatusBadRequest
		msg = err.Error()
	case errors.Is(err, gorm.ErrRecordNotFound):
		code = http.StatusNotFound
		msg = "记录不存在"
	case errors.Is(err, gorm.ErrDuplicatedKey):
		code = http.StatusConflict
		msg = "数据已存在"
	}

	c.JSON(code, errorResponse{Error: msg})
}

// parseUintParam 将路径参数解析为 uint，并在不合法时返回参数错误。
//
// 约定：ID 必须为正整数（不允许 0）。
func parseUintParam(c *gin.Context, name string) (uint, error) {
	raw := c.Param(name)
	n, err := strconv.ParseUint(raw, 10, 64)
	if err != nil || n == 0 {
		return 0, service.ErrInvalidArgument
	}
	return uint(n), nil
}

// parseOptionalUintQuery 将可选的 Query 参数解析为 *uint；未传入时返回 nil。
//
// 该方法常用于列表接口的筛选条件（例如 product_id=1），未提供参数时不做筛选。
func parseOptionalUintQuery(c *gin.Context, name string) (*uint, error) {
	raw := strings.TrimSpace(c.Query(name))
	if raw == "" {
		return nil, nil
	}
	n, err := strconv.ParseUint(raw, 10, 64)
	if err != nil || n == 0 {
		return nil, service.ErrInvalidArgument
	}
	v := uint(n)
	return &v, nil
}

// parseOptionalDateQuery 将可选的 Query 参数解析为日期（2006-01-02）；未传入时返回 nil。
//
// 注意：返回值为 *time.Time，调用方可以直接将 nil 透传给 service/repository 作为“无筛选条件”。
func parseOptionalDateQuery(c *gin.Context, name string) (*time.Time, error) {
	raw := strings.TrimSpace(c.Query(name))
	if raw == "" {
		return nil, nil
	}
	t, err := time.Parse("2006-01-02", raw)
	if err != nil {
		return nil, service.ErrInvalidArgument
	}
	return &t, nil
}

// parseOptionalTimeQuery 将可选的 Query 参数解析为时间。
//
// 支持 RFC3339（带 T）与仅日期（2006-01-02）两种格式；未传入时返回 nil。
func parseOptionalTimeQuery(c *gin.Context, name string) (*time.Time, error) {
	raw := strings.TrimSpace(c.Query(name))
	if raw == "" {
		return nil, nil
	}
	if strings.Contains(raw, "T") {
		t, err := time.Parse(time.RFC3339, raw)
		if err != nil {
			return nil, service.ErrInvalidArgument
		}
		return &t, nil
	}
	t, err := time.Parse("2006-01-02", raw)
	if err != nil {
		return nil, service.ErrInvalidArgument
	}
	return &t, nil
}
