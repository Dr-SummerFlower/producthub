package handler

import (
	"net/http"

	"github.com/Dr-SummerFlower/producthub/internal/repository"
	"github.com/Dr-SummerFlower/producthub/internal/service"
	"github.com/gin-gonic/gin"
)

// listStockLogs 处理 GET /stock_logs。
//
// 支持按条件筛选库存变动流水：
// - product_id：商品 ID（可选）
// - type：变动类型（可选，当前有效：purchase_in / shelf_out；sale_out 为预留）
// - start_time：起始时间（可选，支持 RFC3339 或 YYYY-MM-DD）
// - end_time：结束时间（可选，支持 RFC3339 或 YYYY-MM-DD）
//
// 该接口仅用于查询历史快照，不会触发任何库存变更。
// @Summary 获取库存变动流水
// @Description 获取所有库存变动流水记录，支持按商品ID、变动类型和时间范围筛选，不会触发任何库存变更
// @Tags 库存日志
// @Accept json
// @Produce json
// @Param product_id query integer false "商品ID"
// @Param type query string false "变动类型" Enums(purchase_in, shelf_out, sale_out)
// @Param start_time query string false "起始时间（RFC3339 或 YYYY-MM-DD）"
// @Param end_time query string false "结束时间（RFC3339 或 YYYY-MM-DD）"
// @Success 200 {array} model.StockLog "获取成功"
// @Failure 400 {object} handler.ErrorResponse "请求参数错误（如时间格式不正确）"
// @Failure 500 {object} handler.ErrorResponse "服务器内部错误"
// @Router /stock_logs [get]
func (h *Handler) listStockLogs(c *gin.Context) {
	productID, err := parseOptionalUintQuery(c, "product_id")
	if err != nil {
		writeError(c, err)
		return
	}

	var typ *string
	t := c.Query("type")
	if t != "" {
		typ = &t
	}

	start, err := parseOptionalTimeQuery(c, "start_time")
	if err != nil {
		writeError(c, err)
		return
	}
	end, err := parseOptionalTimeQuery(c, "end_time")
	if err != nil {
		writeError(c, err)
		return
	}

	items, err := h.services.StockLogs.List(c.Request.Context(), service.ListStockLogsRequest{
		Filter: repository.StockLogFilter{
			ProductID: productID,
			Type:      typ,
			StartTime: start,
			EndTime:   end,
		},
	})
	if err != nil {
		writeError(c, err)
		return
	}
	c.JSON(http.StatusOK, items)
}
