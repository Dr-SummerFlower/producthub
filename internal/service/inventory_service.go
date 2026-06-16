package service

import (
	"context"

	"github.com/Dr-SummerFlower/producthub/internal/model"
	"github.com/Dr-SummerFlower/producthub/internal/repository"
)

// UpdateInventoryPricesRequest 为调整售价/成本参考价的入参。
type UpdateInventoryPricesRequest struct {
	// ProductID 为商品 ID（必填）。
	ProductID uint
	// SellPrice 为销售价（可选）；为 nil 表示不修改。
	SellPrice *float64
	// CostPrice 为成本参考价（可选）；为 nil 表示不修改。
	//
	// 注意：真实成本会在“进货入库”时按加权平均规则自动更新；这里的 cost_price 用于辅助展示与纠偏。
	CostPrice *float64
}

// InventoryService 定义库存查询与调价能力。
type InventoryService interface {
	// GetByProductID 获取指定商品的库存信息（仅库存表数据，不包含商品基础信息）。
	GetByProductID(ctx context.Context, productID uint) (*model.ProductInventory, error)
	// ListWithProducts 获取库存列表（联表商品基础信息），用于 /inventory 展示。
	ListWithProducts(ctx context.Context, keyword string, includeDisabled bool) ([]repository.InventoryWithProduct, error)
	// UpdatePrices 调整商品售价/成本参考价；至少提供一个字段，且价格不得为负数。
	UpdatePrices(ctx context.Context, req UpdateInventoryPricesRequest) error
}

type inventoryService struct {
	inventory repository.InventoryRepository
}

// GetByProductID 获取指定商品的库存信息。
func (s *inventoryService) GetByProductID(ctx context.Context, productID uint) (*model.ProductInventory, error) {
	if productID == 0 {
		return nil, ErrInvalidArgument
	}
	return s.inventory.GetByProductID(ctx, productID)
}

// ListWithProducts 获取库存列表（包含商品名称/规格/单位等基础信息）。
func (s *inventoryService) ListWithProducts(ctx context.Context, keyword string, includeDisabled bool) ([]repository.InventoryWithProduct, error) {
	return s.inventory.ListWithProducts(ctx, keyword, includeDisabled)
}

// UpdatePrices 调整售价/成本参考价。
//
// 业务约束：
// - 至少提供一个字段（sell_price/cost_price）
// - 价格不得为负数
func (s *inventoryService) UpdatePrices(ctx context.Context, req UpdateInventoryPricesRequest) error {
	if req.ProductID == 0 {
		return ErrInvalidArgument
	}
	if req.SellPrice == nil && req.CostPrice == nil {
		return ErrInvalidArgument
	}
	if req.SellPrice != nil && *req.SellPrice < 0 {
		return ErrInvalidArgument
	}
	if req.CostPrice != nil && *req.CostPrice < 0 {
		return ErrInvalidArgument
	}
	return s.inventory.UpdatePrices(ctx, req.ProductID, req.SellPrice, req.CostPrice)
}
