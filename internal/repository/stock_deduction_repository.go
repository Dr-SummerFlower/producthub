package repository

import (
	"context"
	"errors"
	"fmt"
	"time"

	"github.com/Dr-SummerFlower/producthub/internal/model"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"
)

// StockDeductionFilter 用于扣减记录列表查询条件（按商品与日期范围筛选）。
type StockDeductionFilter struct {
	ProductID *uint
	StartDate *time.Time
	EndDate   *time.Time
}

// StockDeductionResult 用于返回扣减库存后的关键结果快照。
type StockDeductionResult struct {
	DeductionID uint    `json:"deduction_id"`
	BeforeQty   float64 `json:"before_qty"`
	AfterQty    float64 `json:"after_qty"`
}

// StockDeductionRepository 定义上架扣减的持久化操作（含库存更新与流水记录）。
type StockDeductionRepository interface {
	// Create 创建一条扣减记录，并在同一事务内完成：
	// - 校验库存是否充足
	// - 扣减库存（product_inventory.stock_qty）
	// - 写入扣减记录（stock_deductions）
	// - 写入库存流水（type=shelf_out）
	Create(ctx context.Context, d *model.StockDeduction) (*StockDeductionResult, error)
	// List 查询扣减记录列表，支持按商品与日期范围筛选。
	List(ctx context.Context, f StockDeductionFilter) ([]model.StockDeduction, error)
}

type stockDeductionRepository struct {
	db *gorm.DB
}

// Create 执行上架扣减逻辑。
//
// 注意：当前阶段“出库”语义为上架扣减（从仓库可用库存中划出），不是销售实时扣减。
func (r *stockDeductionRepository) Create(ctx context.Context, d *model.StockDeduction) (*StockDeductionResult, error) {
	var res StockDeductionResult
	err := r.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		if err := ensureProductActive(tx, d.ProductID); err != nil {
			return err
		}

		var inv model.ProductInventory
		if err := tx.Clauses(clause.Locking{Strength: "UPDATE"}).First(&inv, "product_id = ?", d.ProductID).Error; err != nil {
			if errors.Is(err, gorm.ErrRecordNotFound) {
				inv = model.ProductInventory{ProductID: d.ProductID}
				if err := tx.Create(&inv).Error; err != nil {
					return err
				}
			} else {
				return err
			}
		}

		before := inv.StockQty
		if before < d.Quantity {
			return ErrInsufficientStock
		}
		after := before - d.Quantity

		if err := tx.Model(&model.ProductInventory{}).Where("product_id = ?", d.ProductID).Update("stock_qty", after).Error; err != nil {
			return err
		}

		if err := tx.Create(d).Error; err != nil {
			return err
		}

		log := &model.StockLog{
			ProductID: d.ProductID,
			ChangeQty: -d.Quantity,
			BeforeQty: before,
			AfterQty:  after,
			Type:      "shelf_out",
			RelatedNo: fmt.Sprintf("%d", d.ID),
			Operator:  d.Operator,
		}
		if err := tx.Create(log).Error; err != nil {
			return err
		}

		res = StockDeductionResult{
			DeductionID: d.ID,
			BeforeQty:   before,
			AfterQty:    after,
		}
		return nil
	})
	if err != nil {
		return nil, err
	}
	return &res, nil
}

// List 返回扣减记录列表。
func (r *stockDeductionRepository) List(ctx context.Context, f StockDeductionFilter) ([]model.StockDeduction, error) {
	q := r.db.WithContext(ctx).Model(&model.StockDeduction{})
	if f.ProductID != nil {
		q = q.Where("product_id = ?", *f.ProductID)
	}
	if f.StartDate != nil {
		q = q.Where("deduct_date >= ?", *f.StartDate)
	}
	if f.EndDate != nil {
		q = q.Where("deduct_date <= ?", *f.EndDate)
	}

	var items []model.StockDeduction
	if err := q.Order("id DESC").Find(&items).Error; err != nil {
		return nil, err
	}
	return items, nil
}
