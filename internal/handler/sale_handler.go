package handler

import (
	"net/http"

	"github.com/gin-gonic/gin"
)

// listSales 处理 GET /sales（预留占位）。
//
// 当前阶段项目不实现"销售出库"流程，该接口仅用于预留路由与返回协议。
// @Summary 获取出货/销售记录（预留）
// @Description 获取出货或销售记录。当前阶段暂未实现，仅作为路由占位，后续将支持完整销售出库流程
// @Tags 出货管理（预留）
// @Accept json
// @Produce json
// @Success 501 {object} handler.ErrorResponse "暂未实现"
// @Router /sales [get]
func (h *Handler) listSales(c *gin.Context) {
	c.JSON(http.StatusNotImplemented, gin.H{"error": "暂未实现"})
}

// createSale 处理 POST /sales（预留占位）。
//
// 当前阶段项目不实现"销售出库"流程，该接口仅用于预留路由与返回协议。
// @Summary 手工录入出货单（预留）
// @Description 手工录入出货单。当前阶段暂未实现，仅作为路由占位；预期逻辑为：插入销售记录 -> 扣减库存 -> 写入库存变动日志（类型：sale_out）
// @Tags 出货管理（预留）
// @Accept json
// @Produce json
// @Success 501 {object} handler.ErrorResponse "暂未实现"
// @Router /sales [post]
func (h *Handler) createSale(c *gin.Context) {
	c.JSON(http.StatusNotImplemented, gin.H{"error": "暂未实现"})
}
