package repository

import (
	"context"
	"time"

	"github.com/Dr-SummerFlower/producthub/internal/model"
	"gorm.io/gorm"
)

// StockLogFilter 用于库存流水查询条件（按商品、类型、时间范围筛选）。
type StockLogFilter struct {
	// ProductID 为商品 ID（可选）。
	ProductID *uint
	// Type 为流水类型（可选）：purchase_in / shelf_out；sale_out 为预留。
	Type *string
	// StartTime 为起始时间（可选，包含）。
	StartTime *time.Time
	// EndTime 为结束时间（可选，包含）。
	EndTime *time.Time
}

// StockLogRepository 定义库存流水的持久化操作。
type StockLogRepository interface {
	// Create 写入一条库存流水。
	Create(ctx context.Context, l *model.StockLog) error
	// List 查询库存流水（按 id 倒序）。
	List(ctx context.Context, f StockLogFilter) ([]model.StockLog, error)
}

type stockLogRepository struct {
	db *gorm.DB
}

// Create 写入一条库存流水。
func (r *stockLogRepository) Create(ctx context.Context, l *model.StockLog) error {
	return r.db.WithContext(ctx).Create(l).Error
}

// List 查询库存流水。
func (r *stockLogRepository) List(ctx context.Context, f StockLogFilter) ([]model.StockLog, error) {
	q := r.db.WithContext(ctx).Model(&model.StockLog{})
	if f.ProductID != nil {
		q = q.Where("product_id = ?", *f.ProductID)
	}
	if f.Type != nil {
		q = q.Where("type = ?", *f.Type)
	}
	if f.StartTime != nil {
		q = q.Where("create_time >= ?", *f.StartTime)
	}
	if f.EndTime != nil {
		q = q.Where("create_time <= ?", *f.EndTime)
	}

	var items []model.StockLog
	if err := q.Order("id DESC").Find(&items).Error; err != nil {
		return nil, err
	}
	return items, nil
}
