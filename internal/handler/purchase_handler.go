package handler

import (
	"net/http"
	"time"

	"github.com/Dr-SummerFlower/producthub/internal/service"
	"github.com/gin-gonic/gin"
)

// CreatePurchaseBody 为录入进货单接口的请求体。
type CreatePurchaseBody struct {
	// OrderNo 为进货单号，要求唯一，用于后续追溯进货批次。
	OrderNo string `json:"order_no" binding:"required"`
	// ProductID 为商品 ID。
	ProductID uint `json:"product_id" binding:"required"`
	// SupplierID 为供货商 ID。
	SupplierID uint `json:"supplier_id" binding:"required"`
	// PurchaseDate 为进货日期，格式为 YYYY-MM-DD。
	PurchaseDate string `json:"purchase_date" binding:"required"`
	// ProductionDate 为生产日期（可选），格式为 YYYY-MM-DD。
	ProductionDate *string `json:"production_date"`
	// ExpireDate 为过期日期（可选），格式为 YYYY-MM-DD。
	ExpireDate *string `json:"expire_date"`
	// Unit 为进货单位（例如：箱、瓶、公斤），用于记录业务事实；当前库存以最小单位统计。
	Unit string `json:"unit" binding:"required"`
	// Quantity 为进货数量，允许小数以支持称重商品。
	Quantity float64 `json:"quantity" binding:"required"`
	// UnitPrice 为进货单价。
	UnitPrice float64 `json:"unit_price" binding:"required"`
	// TotalAmount 为进货总金额；为 0 时后端将按 Quantity*UnitPrice 自动计算。
	TotalAmount float64 `json:"total_amount"`
	// Remark 为备注信息，例如：批次说明、运输情况等。
	Remark string `json:"remark"`
	// Operator 为操作人；为空时允许通过界面/系统默认值补齐（当前不强制）。
	Operator string `json:"operator"`
}

// createPurchase 处理 POST /purchases。
//
// 该接口对应"入库"语义：录入进货单后立即增加库存并更新成本价（加权平均），同时写入库存流水（purchase_in）。
// 日期字段使用 YYYY-MM-DD 解析；production_date/expire_date 允许不传或传空字符串。
// @Summary 手工录入进货单
// @Description 手工录入进货单，录入后立即增加商品库存、按加权平均更新成本价，并写入库存变动日志（类型：purchase_in）
// @Tags 进货管理
// @Accept json
// @Produce json
// @Param body body CreatePurchaseBody true "进货单信息"
// @Success 201 {object} model.PurchaseOrder "录入成功，返回进货单信息"
// @Failure 400 {object} handler.ErrorResponse "请求参数错误"
// @Failure 404 {object} handler.ErrorResponse "商品或供货商不存在"
// @Failure 409 {object} handler.ErrorResponse "进货单号已存在"
// @Failure 500 {object} handler.ErrorResponse "服务器内部错误"
// @Router /purchases [post]
func (h *Handler) createPurchase(c *gin.Context) {
	var body CreatePurchaseBody
	if err := c.ShouldBindJSON(&body); err != nil {
		writeError(c, service.ErrInvalidArgument)
		return
	}

	pd, err := time.Parse("2006-01-02", body.PurchaseDate)
	if err != nil {
		writeError(c, service.ErrInvalidArgument)
		return
	}
	var productionDate *time.Time
	if body.ProductionDate != nil && *body.ProductionDate != "" {
		t, err := time.Parse("2006-01-02", *body.ProductionDate)
		if err != nil {
			writeError(c, service.ErrInvalidArgument)
			return
		}
		productionDate = &t
	}
	var expireDate *time.Time
	if body.ExpireDate != nil && *body.ExpireDate != "" {
		t, err := time.Parse("2006-01-02", *body.ExpireDate)
		if err != nil {
			writeError(c, service.ErrInvalidArgument)
			return
		}
		expireDate = &t
	}

	res, err := h.services.Purchases.Create(c.Request.Context(), service.CreatePurchaseRequest{
		OrderNo:        body.OrderNo,
		ProductID:      body.ProductID,
		SupplierID:     body.SupplierID,
		PurchaseDate:   pd,
		ProductionDate: productionDate,
		ExpireDate:     expireDate,
		Unit:           body.Unit,
		Quantity:       body.Quantity,
		UnitPrice:      body.UnitPrice,
		TotalAmount:    body.TotalAmount,
		Remark:         body.Remark,
		Operator:       body.Operator,
	})
	if err != nil {
		writeError(c, err)
		return
	}
	c.JSON(http.StatusCreated, res)
}

// listPurchases 处理 GET /purchases。
//
// 支持按日期范围查询：
// - start_date：YYYY-MM-DD（可选）
// - end_date：YYYY-MM-DD（可选）
// 两个参数同时存在时表示闭区间筛选；未提供则返回全部记录（按创建时间/ID 倒序）。
// @Summary 获取进货记录列表
// @Description 获取所有进货记录，支持按进货日期范围筛选
// @Tags 进货管理
// @Accept json
// @Produce json
// @Param start_date query string false "起始日期（YYYY-MM-DD）"
// @Param end_date query string false "截止日期（YYYY-MM-DD）"
// @Success 200 {array} model.PurchaseOrder "获取成功"
// @Failure 400 {object} handler.ErrorResponse "请求参数错误（如日期格式不正确）"
// @Failure 500 {object} handler.ErrorResponse "服务器内部错误"
// @Router /purchases [get]
func (h *Handler) listPurchases(c *gin.Context) {
	start, err := parseOptionalDateQuery(c, "start_date")
	if err != nil {
		writeError(c, err)
		return
	}
	end, err := parseOptionalDateQuery(c, "end_date")
	if err != nil {
		writeError(c, err)
		return
	}

	items, err := h.services.Purchases.List(c.Request.Context(), service.ListPurchasesRequest{
		StartDate: start,
		EndDate:   end,
	})
	if err != nil {
		writeError(c, err)
		return
	}
	c.JSON(http.StatusOK, items)
}
