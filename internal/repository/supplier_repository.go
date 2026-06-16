package repository

import (
	"context"

	"github.com/Dr-SummerFlower/producthub/internal/model"
	"gorm.io/gorm"
)

// SupplierRepository 定义供货商信息的持久化操作。
type SupplierRepository interface {
	// Create 创建供货商记录。
	Create(ctx context.Context, s *model.Supplier) error
	// Update 更新供货商信息与状态。
	Update(ctx context.Context, s *model.Supplier) error
	// GetByID 获取供货商详情。
	GetByID(ctx context.Context, id uint) (*model.Supplier, error)
	// List 查询供货商列表；includeDisabled 为 true 时包含停止合作的供货商。
	List(ctx context.Context, includeDisabled bool) ([]model.Supplier, error)
	// SetStatus 单独修改供货商合作状态。
	SetStatus(ctx context.Context, id uint, status int8) error
}

type supplierRepository struct {
	db *gorm.DB
}

// Create 创建供货商记录。
func (r *supplierRepository) Create(ctx context.Context, s *model.Supplier) error {
	return r.db.WithContext(ctx).Create(s).Error
}

// Update 更新供货商信息与状态。
func (r *supplierRepository) Update(ctx context.Context, s *model.Supplier) error {
	tx := r.db.WithContext(ctx).
		Model(&model.Supplier{}).
		Where("id = ?", s.ID).
		Updates(map[string]any{
			"name":           s.Name,
			"contact_person": s.ContactPerson,
			"phone":          s.Phone,
			"address":        s.Address,
			"status":         s.Status,
		})
	if tx.Error != nil {
		return tx.Error
	}
	if tx.RowsAffected == 0 {
		return gorm.ErrRecordNotFound
	}
	return nil
}

// GetByID 获取供货商详情。
func (r *supplierRepository) GetByID(ctx context.Context, id uint) (*model.Supplier, error) {
	var s model.Supplier
	if err := r.db.WithContext(ctx).First(&s, id).Error; err != nil {
		return nil, err
	}
	return &s, nil
}

// List 查询供货商列表。
func (r *supplierRepository) List(ctx context.Context, includeDisabled bool) ([]model.Supplier, error) {
	q := r.db.WithContext(ctx).Model(&model.Supplier{})
	if !includeDisabled {
		q = q.Where("status = 1")
	}

	var items []model.Supplier
	if err := q.Order("id DESC").Find(&items).Error; err != nil {
		return nil, err
	}
	return items, nil
}

// SetStatus 单独修改供货商合作状态。
func (r *supplierRepository) SetStatus(ctx context.Context, id uint, status int8) error {
	tx := r.db.WithContext(ctx).
		Model(&model.Supplier{}).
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
