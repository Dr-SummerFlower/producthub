package repository

import (
	"context"
	"errors"
	"time"

	"github.com/Dr-SummerFlower/producthub/internal/model"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"
)

// PurchaseFilter 用于进货记录列表查询条件（按日期范围筛选）。
type PurchaseFilter struct {
	StartDate *time.Time
	EndDate   *time.Time
}

// PurchaseCreateResult 用于返回进货入库后的关键结果快照。
type PurchaseCreateResult struct {
	PurchaseOrderID uint    `json:"purchase_order_id"`
	BeforeQty       float64 `json:"before_qty"`
	AfterQty        float64 `json:"after_qty"`
	NewCostPrice    float64 `json:"new_cost_price"`
}

// PurchaseRepository 定义进货业务的持久化操作（含库存更新与流水记录）。
type PurchaseRepository interface {
	// Create 创建一条进货单记录，并在同一事务内完成：
	// - 增加对应商品库存
	// - 更新成本价（加权平均）
	// - 写入库存流水（type=purchase_in）
	//
	// operator 用于写入库存流水中的操作人字段。
	Create(ctx context.Context, po *model.PurchaseOrder, operator string) (*PurchaseCreateResult, error)
	// List 查询进货记录列表，支持按日期范围筛选。
	List(ctx context.Context, f PurchaseFilter) ([]model.PurchaseOrder, error)
}

type purchaseRepository struct {
	db *gorm.DB
}

// Create 录入进货单并完成入库逻辑。
//
// 注意：当前项目库存语义为“进货入库立即增加库存”，因此该方法会直接更新 product_inventory.stock_qty。
func (r *purchaseRepository) Create(ctx context.Context, po *model.PurchaseOrder, operator string) (*PurchaseCreateResult, error) {
	var res PurchaseCreateResult
	err := r.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		if err := ensureProductActive(tx, po.ProductID); err != nil {
			return err
		}
		if err := ensureSupplierActive(tx, po.SupplierID); err != nil {
			return err
		}

		if po.TotalAmount == 0 {
			po.TotalAmount = po.Quantity * po.UnitPrice
		}
		if err := tx.Create(po).Error; err != nil {
			return err
		}

		var inv model.ProductInventory
		if err := tx.Clauses(clause.Locking{Strength: "UPDATE"}).First(&inv, "product_id = ?", po.ProductID).Error; err != nil {
			if errors.Is(err, gorm.ErrRecordNotFound) {
				inv = model.ProductInventory{ProductID: po.ProductID}
				if err := tx.Create(&inv).Error; err != nil {
					return err
				}
			} else {
				return err
			}
		}

		before := inv.StockQty
		after := before + po.Quantity
		newCost := weightedAverageCost(inv.StockQty, inv.CostPrice, po.Quantity, po.UnitPrice)

		inv.StockQty = after
		inv.CostPrice = newCost
		inv.LastPurchaseTime = &po.PurchaseDate
		if err := tx.Model(&model.ProductInventory{}).Where("product_id = ?", po.ProductID).Updates(map[string]any{
			"stock_qty":          inv.StockQty,
			"cost_price":         inv.CostPrice,
			"last_purchase_time": inv.LastPurchaseTime,
		}).Error; err != nil {
			return err
		}

		log := &model.StockLog{
			ProductID:       po.ProductID,
			PurchaseOrderID: &po.ID,
			ChangeQty:       po.Quantity,
			BeforeQty:       before,
			AfterQty:        after,
			Type:            "purchase_in",
			RelatedNo:       po.OrderNo,
			Operator:        operator,
		}
		if err := tx.Create(log).Error; err != nil {
			return err
		}

		res = PurchaseCreateResult{
			PurchaseOrderID: po.ID,
			BeforeQty:       before,
			AfterQty:        after,
			NewCostPrice:    newCost,
		}
		return nil
	})
	if err != nil {
		return nil, err
	}
	return &res, nil
}

// List 返回进货记录列表。
func (r *purchaseRepository) List(ctx context.Context, f PurchaseFilter) ([]model.PurchaseOrder, error) {
	q := r.db.WithContext(ctx).Model(&model.PurchaseOrder{})
	if f.StartDate != nil {
		q = q.Where("purchase_date >= ?", *f.StartDate)
	}
	if f.EndDate != nil {
		q = q.Where("purchase_date <= ?", *f.EndDate)
	}

	var items []model.PurchaseOrder
	if err := q.Order("id DESC").Find(&items).Error; err != nil {
		return nil, err
	}
	return items, nil
}

// weightedAverageCost 按加权平均法计算新的成本单价。
//
// 计算公式：
//
//	(旧库存 * 旧成本 + 本次进货数量 * 本次进货单价) / (旧库存 + 本次进货数量)
func weightedAverageCost(oldQty, oldCost, inQty, inUnitPrice float64) float64 {
	if oldQty <= 0 {
		return inUnitPrice
	}
	totalQty := oldQty + inQty
	if totalQty <= 0 {
		return inUnitPrice
	}
	return (oldQty*oldCost + inQty*inUnitPrice) / totalQty
}

// ensureProductActive 校验商品存在且处于启用状态。
func ensureProductActive(tx *gorm.DB, productID uint) error {
	var p model.Product
	if err := tx.Select("id", "status").First(&p, productID).Error; err != nil {
		return err
	}
	if p.Status != 1 {
		return ErrProductDisabled
	}
	return nil
}

// ensureSupplierActive 校验供货商存在且处于合作状态。
func ensureSupplierActive(tx *gorm.DB, supplierID uint) error {
	var s model.Supplier
	if err := tx.Select("id", "status").First(&s, supplierID).Error; err != nil {
		return err
	}
	if s.Status != 1 {
		return ErrSupplierDisabled
	}
	return nil
}
