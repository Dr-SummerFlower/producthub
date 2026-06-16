package handler

import (
	"net/http"

	"github.com/Dr-SummerFlower/producthub/internal/service"
	"github.com/gin-gonic/gin"
)

// CreateProductBody 为创建商品接口的请求体。
type CreateProductBody struct {
	// Name 为商品名称。
	Name string `json:"name" binding:"required"`
	// Spec 为规格描述，例如 500ml*24。
	Spec string `json:"spec" binding:"required"`
	// MinUnit 为最小单位。
	MinUnit string `json:"min_unit" binding:"required"`
	// LargeUnit 为大包装单位，可为空。
	LargeUnit *string `json:"large_unit"`
	// ConversionRate 为换算率：1 大单位 = ? 最小单位。
	ConversionRate int `json:"conversion_rate"`
	// ShelfLifeDays 为保质期天数。
	ShelfLifeDays int `json:"shelf_life_days"`
	// AlertThreshold 为库存告警阈值（以最小单位计），0 表示不启用。
	AlertThreshold float64 `json:"alert_threshold"`
}

// createProduct 创建商品。
//
// POST /products
// @Summary 创建商品
// @Description 创建新的商品信息
// @Tags 商品管理
// @Accept json
// @Produce json
// @Param body body CreateProductBody true "商品信息"
// @Success 201 {object} model.Product "创建成功，返回商品信息"
// @Failure 400 {object} handler.ErrorResponse "请求参数错误"
// @Failure 409 {object} handler.ErrorResponse "商品名称已存在"
// @Failure 500 {object} handler.ErrorResponse "服务器内部错误"
// @Router /products [post]
func (h *Handler) createProduct(c *gin.Context) {
	var body CreateProductBody
	if err := c.ShouldBindJSON(&body); err != nil {
		writeError(c, service.ErrInvalidArgument)
		return
	}

	p, err := h.services.Products.Create(c.Request.Context(), service.CreateProductRequest{
		Name:           body.Name,
		Spec:           body.Spec,
		MinUnit:        body.MinUnit,
		LargeUnit:      body.LargeUnit,
		ConversionRate: body.ConversionRate,
		ShelfLifeDays:  body.ShelfLifeDays,
		AlertThreshold: body.AlertThreshold,
	})
	if err != nil {
		writeError(c, err)
		return
	}
	c.JSON(http.StatusCreated, p)
}

// UpdateProductBody 为更新商品接口的请求体。
type UpdateProductBody struct {
	// Name 为商品名称。
	Name string `json:"name" binding:"required"`
	// Spec 为规格描述。
	Spec string `json:"spec" binding:"required"`
	// MinUnit 为最小单位。
	MinUnit string `json:"min_unit" binding:"required"`
	// LargeUnit 为大包装单位，可为空。
	LargeUnit *string `json:"large_unit"`
	// ConversionRate 为换算率：1 大单位 = ? 最小单位。
	ConversionRate int `json:"conversion_rate"`
	// ShelfLifeDays 为保质期天数。
	ShelfLifeDays int `json:"shelf_life_days"`
	// AlertThreshold 为库存告警阈值（以最小单位计），0 表示不启用。
	AlertThreshold float64 `json:"alert_threshold"`
	// Status 为商品状态：1 启用，0 停用。
	Status int8 `json:"status"`
}

// updateProduct 更新商品信息。
//
// PUT /products/:id
// @Summary 更新商品信息
// @Description 更新指定商品的详细信息
// @Tags 商品管理
// @Accept json
// @Produce json
// @Param id path int true "商品ID"
// @Param body body UpdateProductBody true "商品更新信息"
// @Success 204 "更新成功"
// @Failure 400 {object} handler.ErrorResponse "请求参数错误"
// @Failure 404 {object} handler.ErrorResponse "商品不存在"
// @Failure 500 {object} handler.ErrorResponse "服务器内部错误"
// @Router /products/{id} [put]
func (h *Handler) updateProduct(c *gin.Context) {
	id, err := parseUintParam(c, "id")
	if err != nil {
		writeError(c, err)
		return
	}

	var body UpdateProductBody
	if err := c.ShouldBindJSON(&body); err != nil {
		writeError(c, service.ErrInvalidArgument)
		return
	}

	err = h.services.Products.Update(c.Request.Context(), service.UpdateProductRequest{
		ID:             id,
		Name:           body.Name,
		Spec:           body.Spec,
		MinUnit:        body.MinUnit,
		LargeUnit:      body.LargeUnit,
		ConversionRate: body.ConversionRate,
		ShelfLifeDays:  body.ShelfLifeDays,
		AlertThreshold: body.AlertThreshold,
		Status:         body.Status,
	})
	if err != nil {
		writeError(c, err)
		return
	}
	c.Status(http.StatusNoContent)
}

// deleteProduct 停用商品（软删除语义）。
//
// DELETE /products/:id
// @Summary 停用商品
// @Description 停用指定商品（软删除，设置状态为0）
// @Tags 商品管理
// @Accept json
// @Produce json
// @Param id path int true "商品ID"
// @Success 204 "停用成功"
// @Failure 400 {object} handler.ErrorResponse "请求参数错误"
// @Failure 404 {object} handler.ErrorResponse "商品不存在"
// @Failure 500 {object} handler.ErrorResponse "服务器内部错误"
// @Router /products/{id} [delete]
func (h *Handler) deleteProduct(c *gin.Context) {
	id, err := parseUintParam(c, "id")
	if err != nil {
		writeError(c, err)
		return
	}

	if err := h.services.Products.SetStatus(c.Request.Context(), id, 0); err != nil {
		writeError(c, err)
		return
	}
	c.Status(http.StatusNoContent)
}

// getProduct 获取指定商品详情。
//
// GET /products/:id
// @Summary 获取商品详情
// @Description 根据商品ID获取商品的详细信息
// @Tags 商品管理
// @Accept json
// @Produce json
// @Param id path int true "商品ID"
// @Success 200 {object} model.Product "获取成功"
// @Failure 400 {object} handler.ErrorResponse "请求参数错误"
// @Failure 404 {object} handler.ErrorResponse "商品不存在"
// @Failure 500 {object} handler.ErrorResponse "服务器内部错误"
// @Router /products/{id} [get]
func (h *Handler) getProduct(c *gin.Context) {
	id, err := parseUintParam(c, "id")
	if err != nil {
		writeError(c, err)
		return
	}

	p, err := h.services.Products.GetByID(c.Request.Context(), id)
	if err != nil {
		writeError(c, err)
		return
	}
	c.JSON(http.StatusOK, p)
}

// listProducts 获取商品列表（支持关键词搜索）。
//
// GET /products?keyword=xxx&include_disabled=1
// @Summary 获取商品列表
// @Description 获取商品列表，支持关键词搜索和包含停用商品选项
// @Tags 商品管理
// @Accept json
// @Produce json
// @Param keyword query string false "搜索关键词"
// @Param include_disabled query boolean false "是否包含停用商品" default(false)
// @Success 200 {array} model.Product "获取成功"
// @Failure 500 {object} handler.ErrorResponse "服务器内部错误"
// @Router /products [get]
func (h *Handler) listProducts(c *gin.Context) {
	keyword := c.Query("keyword")
	includeDisabled := c.Query("include_disabled") == "1"
	items, err := h.services.Products.List(c.Request.Context(), keyword, includeDisabled)
	if err != nil {
		writeError(c, err)
		return
	}
	c.JSON(http.StatusOK, items)
}
