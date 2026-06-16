package repository

import "gorm.io/gorm"

// Repositories 聚合所有仓储接口，便于 service 层统一注入。
type Repositories struct {
	// Products 提供商品基础信息的 CRUD。
	Products ProductRepository
	// Suppliers 提供供货商信息的 CRUD。
	Suppliers SupplierRepository
	// Inventory 提供库存查询与调价等读写能力。
	Inventory InventoryRepository
	// Purchases 提供进货单的写入与查询，并在写入时同步更新库存与流水。
	Purchases PurchaseRepository
	// StockDeductions 提供“上架扣减”写入与查询，并在写入时同步更新库存与流水。
	StockDeductions StockDeductionRepository
	// StockLogs 提供库存变动流水的写入与查询。
	StockLogs StockLogRepository
}

// NewRepositories 基于 *gorm.DB 构造各仓储实现。
func NewRepositories(db *gorm.DB) *Repositories {
	return &Repositories{
		Products:        &productRepository{db: db},
		Suppliers:       &supplierRepository{db: db},
		Inventory:       &inventoryRepository{db: db},
		Purchases:       &purchaseRepository{db: db},
		StockDeductions: &stockDeductionRepository{db: db},
		StockLogs:       &stockLogRepository{db: db},
	}
}
