package service

import (
	"github.com/Dr-SummerFlower/producthub/internal/repository"
)

// Services 聚合所有业务服务接口，便于 handler 层统一注入与调用。
type Services struct {
	// Products 为商品基础信息相关服务。
	Products ProductService
	// Suppliers 为供货商相关服务。
	Suppliers SupplierService
	// Inventory 为库存查询与调价相关服务。
	Inventory InventoryService
	// Purchases 为进货入库相关服务。
	Purchases PurchaseService
	// StockDeductions 为“上架扣减”相关服务。
	StockDeductions StockDeductionService
	// StockLogs 为库存流水查询服务。
	StockLogs StockLogService
}

// NewServices 基于仓储集合构造各业务服务实现。
func NewServices(repos *repository.Repositories) *Services {
	return &Services{
		Products:        &productService{products: repos.Products},
		Suppliers:       &supplierService{suppliers: repos.Suppliers},
		Inventory:       &inventoryService{inventory: repos.Inventory},
		Purchases:       &purchaseService{purchases: repos.Purchases},
		StockDeductions: &stockDeductionService{deductions: repos.StockDeductions},
		StockLogs:       &stockLogService{logs: repos.StockLogs},
	}
}
