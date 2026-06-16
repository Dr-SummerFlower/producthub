package repository

import (
	"context"

	"github.com/Dr-SummerFlower/producthub/internal/model"
	"gorm.io/gorm"
)

// ProductRepository 定义商品基础信息的持久化操作。
type ProductRepository interface {
	// Create 创建商品，并同步创建对应的库存记录（product_inventory）。
	//
	// 该动作使用事务保证一致性：避免出现“商品已创建但库存表缺失”的中间态。
	Create(ctx context.Context, p *model.Product) error
	// Update 更新商品信息（不会修改 create_time）。
	Update(ctx context.Context, p *model.Product) error
	// GetByID 按主键获取商品。
	GetByID(ctx context.Context, id uint) (*model.Product, error)
	// List 查询商品列表，支持 keyword 模糊搜索；includeDisabled 控制是否包含停用商品。
	List(ctx context.Context, keyword string, includeDisabled bool) ([]model.Product, error)
	// SetStatus 单独修改商品启用状态。
	SetStatus(ctx context.Context, id uint, status int8) error
}

type productRepository struct {
	db *gorm.DB
}

// Create 创建商品，并创建与之对应的库存记录。
func (r *productRepository) Create(ctx context.Context, p *model.Product) error {
	return r.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		if err := tx.Create(p).Error; err != nil {
			return err
		}
		inv := &model.ProductInventory{ProductID: p.ID}
		return tx.Create(inv).Error
	})
}

// Update 更新商品信息。
func (r *productRepository) Update(ctx context.Context, p *model.Product) error {
	tx := r.db.WithContext(ctx).
		Model(&model.Product{}).
		Where("id = ?", p.ID).
		Updates(map[string]any{
			"name":            p.Name,
			"spec":            p.Spec,
			"min_unit":        p.MinUnit,
			"large_unit":      p.LargeUnit,
			"conversion_rate": p.ConversionRate,
			"shelf_life_days": p.ShelfLifeDays,
			"alert_threshold": p.AlertThreshold,
			"status":          p.Status,
		})
	if tx.Error != nil {
		return tx.Error
	}
	if tx.RowsAffected == 0 {
		return gorm.ErrRecordNotFound
	}
	return nil
}

// GetByID 获取商品详情。
func (r *productRepository) GetByID(ctx context.Context, id uint) (*model.Product, error) {
	var p model.Product
	if err := r.db.WithContext(ctx).First(&p, id).Error; err != nil {
		return nil, err
	}
	return &p, nil
}

// List 查询商品列表。
func (r *productRepository) List(ctx context.Context, keyword string, includeDisabled bool) ([]model.Product, error) {
	q := r.db.WithContext(ctx).Model(&model.Product{})
	if !includeDisabled {
		q = q.Where("status = 1")
	}
	if keyword != "" {
		like := "%" + keyword + "%"
		q = q.Where("name LIKE ? OR spec LIKE ?", like, like)
	}

	var items []model.Product
	if err := q.Order("id DESC").Find(&items).Error; err != nil {
		return nil, err
	}
	return items, nil
}

// SetStatus 单独修改商品启用状态。
func (r *productRepository) SetStatus(ctx context.Context, id uint, status int8) error {
	tx := r.db.WithContext(ctx).
		Model(&model.Product{}).
		Where("id = ?", id).
		Update("status", status)
	if tx.Error != nil {
		return tx.Error
	}
	if tx.RowsAffected == 0 {
		return gorm.ErrRecordNotFound
	}
	return nil
}
