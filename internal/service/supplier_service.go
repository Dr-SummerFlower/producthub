package service

import (
	"context"

	"github.com/Dr-SummerFlower/producthub/internal/model"
	"github.com/Dr-SummerFlower/producthub/internal/repository"
)

// CreateSupplierRequest 为创建供货商的入参。
type CreateSupplierRequest struct {
	// Name 为供货商名称（必填）。
	Name string
	// ContactPerson 为联系人（可选）。
	ContactPerson string
	// Phone 为联系电话（可选）。
	Phone string
	// Address 为地址（可选）。
	Address string
}

// UpdateSupplierRequest 为更新供货商的入参。
type UpdateSupplierRequest struct {
	// ID 为供货商主键（必填）。
	ID uint
	// Name 为供货商名称（必填）。
	Name string
	// ContactPerson 为联系人（可选）。
	ContactPerson string
	// Phone 为联系电话（可选）。
	Phone string
	// Address 为地址（可选）。
	Address string
	// Status 为合作状态：1 合作中，0 停止合作。
	Status int8
}

// SupplierService 定义供货商业务能力。
type SupplierService interface {
	// Create 创建供货商，默认启用（status=1）。
	Create(ctx context.Context, req CreateSupplierRequest) (*model.Supplier, error)
	// Update 更新供货商信息与状态。
	Update(ctx context.Context, req UpdateSupplierRequest) error
	// GetByID 获取供货商详情。
	GetByID(ctx context.Context, id uint) (*model.Supplier, error)
	// List 查询供货商列表；includeDisabled 为 true 时包含停止合作的供货商。
	List(ctx context.Context, includeDisabled bool) ([]model.Supplier, error)
	// SetStatus 单独修改供货商合作状态。
	SetStatus(ctx context.Context, id uint, status int8) error
}

type supplierService struct {
	suppliers repository.SupplierRepository
}

// Create 创建供货商。
//
// 业务约束：
// - name 必填
// - 新建默认 status=1
func (s *supplierService) Create(ctx context.Context, req CreateSupplierRequest) (*model.Supplier, error) {
	if req.Name == "" {
		return nil, ErrInvalidArgument
	}
	sup := &model.Supplier{
		Name:          req.Name,
		ContactPerson: req.ContactPerson,
		Phone:         req.Phone,
		Address:       req.Address,
		Status:        1,
	}
	if err := s.suppliers.Create(ctx, sup); err != nil {
		return nil, err
	}
	return sup, nil
}

// Update 更新供货商信息与状态。
func (s *supplierService) Update(ctx context.Context, req UpdateSupplierRequest) error {
	if req.ID == 0 || req.Name == "" {
		return ErrInvalidArgument
	}
	sup := &model.Supplier{
		ID:            req.ID,
		Name:          req.Name,
		ContactPerson: req.ContactPerson,
		Phone:         req.Phone,
		Address:       req.Address,
		Status:        req.Status,
	}
	return s.suppliers.Update(ctx, sup)
}

// GetByID 获取供货商详情。
func (s *supplierService) GetByID(ctx context.Context, id uint) (*model.Supplier, error) {
	if id == 0 {
		return nil, ErrInvalidArgument
	}
	return s.suppliers.GetByID(ctx, id)
}

// List 查询供货商列表。
func (s *supplierService) List(ctx context.Context, includeDisabled bool) ([]model.Supplier, error) {
	return s.suppliers.List(ctx, includeDisabled)
}

// SetStatus 单独修改供货商合作状态。
func (s *supplierService) SetStatus(ctx context.Context, id uint, status int8) error {
	if id == 0 {
		return ErrInvalidArgument
	}
	return s.suppliers.SetStatus(ctx, id, status)
}
