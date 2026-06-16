package handler

import (
	"github.com/Dr-SummerFlower/producthub/internal/service"
	"github.com/gin-gonic/gin"
)

// Handler 聚合所有 HTTP 处理函数，并持有 service 依赖。
type Handler struct {
	services *service.Services
}

// New 创建一个 Handler 实例。
func New(services *service.Services) *Handler {
	return &Handler{services: services}
}

// RegisterRoutes 将项目当前阶段的所有路由注册到 gin.Engine。
//
// 所有业务路由统一挂载在 /api 前缀下，与前端静态文件路由天然隔离。
// 路由按领域划分，便于与 internal/service 的能力一一对应：
//   - /api/products：商品基础信息
//   - /api/suppliers：供货商
//   - /api/inventory：库存与调价；/api/inventory/:product_id/deduct 为"上架扣减"（shelf_out），不是销售扣减
//   - /api/purchases：进货入库（purchase_in）
//   - /api/stock_logs：库存变动流水（purchase_in / shelf_out；sale_out 为预留）
//   - /api/sales：预留占位，当前阶段不实现
func (h *Handler) RegisterRoutes(r *gin.Engine) {
	api := r.Group("/api")
	{
		api.GET("/health", h.health)

		api.GET("/products", h.listProducts)
		api.GET("/products/:id", h.getProduct)
		api.POST("/products", h.createProduct)
		api.PUT("/products/:id", h.updateProduct)
		api.DELETE("/products/:id", h.deleteProduct)

		api.GET("/suppliers", h.listSuppliers)
		api.GET("/suppliers/:id", h.getSupplier)
		api.POST("/suppliers", h.createSupplier)
		api.PUT("/suppliers/:id", h.updateSupplier)

		api.GET("/inventory", h.listInventory)
		api.GET("/inventory/:product_id", h.getInventory)
		api.PUT("/inventory/:product_id/price", h.updateInventoryPrices)
		api.POST("/inventory/:product_id/deduct", h.createStockDeduction)

		api.GET("/purchases", h.listPurchases)
		api.POST("/purchases", h.createPurchase)

		api.GET("/stock_logs", h.listStockLogs)

		api.GET("/sales", h.listSales)
		api.POST("/sales", h.createSale)
	}
}
