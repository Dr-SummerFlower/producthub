package handler

import (
	"net/http"
	"time"

	"github.com/Dr-SummerFlower/producthub/internal/service"
	"github.com/gin-gonic/gin"
)

// listInventory 获取库存列表（库存 + 商品信息）。
//
// GET /inventory?keyword=xxx&include_disabled=1
// @Summary 获取库存列表
// @Description 获取所有商品的当前库存、成本与售价，支持关键词搜索
// @Tags 库存管理
// @Accept json
// @Produce json
// @Param keyword query string false "搜索关键词"
// @Param include_disabled query boolean false "是否包含停用商品" default(false)
// @Success 200 {array} object "获取成功"
// @Failure 500 {object} handler.ErrorResponse "服务器内部错误"
// @Router /inventory [get]
func (h *Handler) listInventory(c *gin.Context) {
	keyword := c.Query("keyword")
	includeDisabled := c.Query("include_disabled") == "1"
	items, err := h.services.Inventory.ListWithProducts(c.Request.Context(), keyword, includeDisabled)
	if err != nil {
		writeError(c, err)
		return
	}
	c.JSON(http.StatusOK, items)
}

// getInventory 获取指定商品的库存信息。
//
// GET /inventory/:product_id
// @Summary 获取商品库存信息
// @Description 根据商品ID获取指定商品的库存、成本与售价信息
// @Tags 库存管理
// @Accept json
// @Produce json
// @Param product_id path int true "商品ID"
// @Success 200 {object} object "获取成功"
// @Failure 400 {object} handler.ErrorResponse "请求参数错误"
// @Failure 404 {object} handler.ErrorResponse "商品不存在"
// @Failure 500 {object} handler.ErrorResponse "服务器内部错误"
// @Router /inventory/{product_id} [get]
func (h *Handler) getInventory(c *gin.Context) {
	productID, err := parseUintParam(c, "product_id")
	if err != nil {
		writeError(c, err)
		return
	}

	inv, err := h.services.Inventory.GetByProductID(c.Request.Context(), productID)
	if err != nil {
		writeError(c, err)
		return
	}
	c.JSON(http.StatusOK, inv)
}

// UpdateInventoryPricesBody 为库存调价接口的请求体。
type UpdateInventoryPricesBody struct {
	// SellPrice 为销售价，可选；不传表示不修改。
	SellPrice *float64 `json:"sell_price"`
	// CostPrice 为成本参考价，可选；不传表示不修改。
	CostPrice *float64 `json:"cost_price"`
}

// updateInventoryPrices 修改指定商品的销售价与/或成本参考价。
//
// PUT /inventory/:product_id/price
// @Summary 调整商品售价与成本价
// @Description 修改指定商品的销售单价或成本参考价格
// @Tags 库存管理
// @Accept json
// @Produce json
// @Param product_id path int true "商品ID"
// @Param body body UpdateInventoryPricesBody true "调价信息"
// @Success 204 "调价成功"
// @Failure 400 {object} handler.ErrorResponse "请求参数错误"
// @Failure 404 {object} handler.ErrorResponse "商品不存在"
// @Failure 500 {object} handler.ErrorResponse "服务器内部错误"
// @Router /inventory/{product_id}/price [put]
func (h *Handler) updateInventoryPrices(c *gin.Context) {
	productID, err := parseUintParam(c, "product_id")
	if err != nil {
		writeError(c, err)
		return
	}

	var body UpdateInventoryPricesBody
	if err := c.ShouldBindJSON(&body); err != nil {
		writeError(c, service.ErrInvalidArgument)
		return
	}

	if err := h.services.Inventory.UpdatePrices(c.Request.Context(), service.UpdateInventoryPricesRequest{
		ProductID: productID,
		SellPrice: body.SellPrice,
		CostPrice: body.CostPrice,
	}); err != nil {
		writeError(c, err)
		return
	}
	c.Status(http.StatusNoContent)
}

// CreateStockDeductionBody 为"上架扣减库存"接口的请求体。
type CreateStockDeductionBody struct {
	// Quantity 为扣减数量。
	Quantity float64 `json:"quantity" binding:"required"`
	// DeductDate 为扣减日期，格式：2006-01-02。
	DeductDate string `json:"deduct_date" binding:"required"`
	// Operator 为操作人。
	Operator string `json:"operator"`
	// Remark 为备注（批次、货架位置等）。
	Remark string `json:"remark"`
}

// createStockDeduction 执行上架扣减库存。
//
// POST /inventory/:product_id/deduct
// @Summary 手工扣减库存（上架出库）
// @Description 手工扣减商品库存，用于记录上架出库操作。会校验库存是否充足，扣减成功后写入扣减记录和库存变动日志
// @Tags 库存管理
// @Accept json
// @Produce json
// @Param product_id path int true "商品ID"
// @Param body body CreateStockDeductionBody true "扣减信息"
// @Success 201 {object} object "扣减成功"
// @Failure 400 {object} handler.ErrorResponse "请求参数错误或库存不足"
// @Failure 404 {object} handler.ErrorResponse "商品不存在"
// @Failure 500 {object} handler.ErrorResponse "服务器内部错误"
// @Router /inventory/{product_id}/deduct [post]
func (h *Handler) createStockDeduction(c *gin.Context) {
	productID, err := parseUintParam(c, "product_id")
	if err != nil {
		writeError(c, err)
		return
	}

	var body CreateStockDeductionBody
	if err := c.ShouldBindJSON(&body); err != nil {
		writeError(c, service.ErrInvalidArgument)
		return
	}

	dt, err := time.Parse("2006-01-02", body.DeductDate)
	if err != nil {
		writeError(c, service.ErrInvalidArgument)
		return
	}

	res, err := h.services.StockDeductions.Create(c.Request.Context(), service.CreateStockDeductionRequest{
		ProductID:  productID,
		DeductDate: dt,
		Quantity:   body.Quantity,
		Operator:   body.Operator,
		Remark:     body.Remark,
	})
	if err != nil {
		writeError(c, err)
		return
	}
	c.JSON(http.StatusCreated, res)
}
