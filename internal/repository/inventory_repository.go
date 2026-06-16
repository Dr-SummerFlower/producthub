package repository

import (
	"context"
	"time"

	"github.com/Dr-SummerFlower/producthub/internal/model"
	"gorm.io/gorm"
)

// InventoryWithProduct 是库存与商品基础信息的查询投影结构，用于 /inventory 列表展示。
type InventoryWithProduct struct {
	// ProductID 为商品 ID。
	ProductID uint `json:"product_id"`
	// Name 为商品名称。
	Name string `json:"name"`
	// Spec 为规格描述。
	Spec string `json:"spec"`
	// MinUnit 为最小单位。
	MinUnit string `json:"min_unit"`
	// LargeUnit 为大包装单位（可空）。
	LargeUnit *string `json:"large_unit"`
	// ConversionRate 为换算率：1 大单位 = ? 最小单位。
	ConversionRate int `json:"conversion_rate"`
	// ShelfLifeDays 为保质期天数。
	ShelfLifeDays int `json:"shelf_life_days"`
	// AlertThreshold 为库存告警阈值（以最小单位计），0 表示不启用。
	AlertThreshold float64 `json:"alert_threshold"`
	// Status 为商品状态：1 启用，0 停用。
	Status int8 `json:"status"`
	// StockQty 为当前库存数量（以最小单位计）。
	StockQty float64 `json:"stock_qty"`
	// CostPrice 为最新成本单价（由进货入库自动更新）。
	CostPrice float64 `json:"cost_price"`
	// SellPrice 为销售单价（可手工调整）。
	SellPrice float64 `json:"sell_price"`
	// LastPurchaseTime 为最后进货时间（可空）。
	LastPurchaseTime *time.Time `json:"last_purchase_time"`
	// UpdateTime 为库存记录更新时间。
	UpdateTime time.Time `json:"update_time"`
}

// InventoryRepository 定义库存与售价/成本价的读写操作。
type InventoryRepository interface {
	// GetByProductID 获取库存表中的一条记录。
	GetByProductID(ctx context.Context, productID uint) (*model.ProductInventory, error)
	// ListWithProducts 联表查询库存与商品基础信息，用于库存列表展示。
	ListWithProducts(ctx context.Context, keyword string, includeDisabled bool) ([]InventoryWithProduct, error)
	// UpdatePrices 更新售价与/或成本参考价；传入 nil 表示对应字段不修改。
	UpdatePrices(ctx context.Context, productID uint, sellPrice *float64, costPrice *float64) error
}

type inventoryRepository struct {
	db *gorm.DB
}

// GetByProductID 获取指定商品的库存记录。
func (r *inventoryRepository) GetByProductID(ctx context.Context, productID uint) (*model.ProductInventory, error) {
	var inv model.ProductInventory
	if err := r.db.WithContext(ctx).First(&inv, "product_id = ?", productID).Error; err != nil {
		return nil, err
	}
	return &inv, nil
}

// ListWithProducts 查询库存列表（包含商品基础信息）。
//
// 说明：
// - 使用 left join 确保即使库存记录缺失也能展示商品（理论上不会缺失，但为容错保留）。
// - 使用 coalesce 将 NULL 的库存/价格字段归零，减少调用方处理分支。
func (r *inventoryRepository) ListWithProducts(ctx context.Context, keyword string, includeDisabled bool) ([]InventoryWithProduct, error) {
	q := r.db.WithContext(ctx).
		Table("products p").
		Select(`
			p.id as product_id,
			p.name as name,
			p.spec as spec,
			p.min_unit as min_unit,
			p.large_unit as large_unit,
			p.conversion_rate as conversion_rate,
			p.shelf_life_days as shelf_life_days,
			coalesce(p.alert_threshold, 0) as alert_threshold,
			p.status as status,
			coalesce(pi.stock_qty, 0) as stock_qty,
			coalesce(pi.cost_price, 0) as cost_price,
			coalesce(pi.sell_price, 0) as sell_price,
			pi.last_purchase_time as last_purchase_time,
			pi.update_time as update_time
		`).
		Joins("left join product_inventory pi on pi.product_id = p.id")
	if !includeDisabled {
		q = q.Where("p.status = 1")
	}
	if keyword != "" {
		like := "%" + keyword + "%"
		q = q.Where("p.name LIKE ? OR p.spec LIKE ?", like, like)
	}

	var items []InventoryWithProduct
	if err := q.Order("p.id DESC").Scan(&items).Error; err != nil {
		return nil, err
	}
	return items, nil
}

// UpdatePrices 更新售价与/或成本参考价。
func (r *inventoryRepository) UpdatePrices(ctx context.Context, productID uint, sellPrice *float64, costPrice *float64) error {
	updates := map[string]any{}
	if sellPrice != nil {
		updates["sell_price"] = *sellPrice
	}
	if costPrice != nil {
		updates["cost_price"] = *costPrice
	}
	if len(updates) == 0 {
		return nil
	}

	tx := r.db.WithContext(ctx).
		Model(&model.ProductInventory{}).
		Where("product_id = ?", productID).
		Updates(updates)
	if tx.Error != nil {
		return tx.Error
	}
	if tx.RowsAffected == 0 {
		return gorm.ErrRecordNotFound
	}
	return nil
}
