package service

import (
	"context"

	"github.com/Dr-SummerFlower/producthub/internal/model"
	"github.com/Dr-SummerFlower/producthub/internal/repository"
)

// CreateProductRequest 为创建商品的入参。
type CreateProductRequest struct {
	// Name 为商品名称（必填）。
	Name string
	// Spec 为规格描述（必填），例如 500ml*24。
	Spec string
	// MinUnit 为最小单位（必填），库存统计以最小单位为准。
	MinUnit string
	// LargeUnit 为大包装单位（可选）。
	LargeUnit *string
	// ConversionRate 为换算率：1 大单位 = ? 最小单位；<=0 时将按 1 处理。
	ConversionRate int
	// ShelfLifeDays 为保质期天数（可选），用于辅助计算过期日。
	ShelfLifeDays int
	// AlertThreshold 为库存告警阈值（以最小单位计），0 表示不启用。
	AlertThreshold float64
}

// UpdateProductRequest 为更新商品的入参。
type UpdateProductRequest struct {
	// ID 为商品主键（必填）。
	ID uint
	// Name 为商品名称（必填）。
	Name string
	// Spec 为规格描述（必填）。
	Spec string
	// MinUnit 为最小单位（必填）。
	MinUnit string
	// LargeUnit 为大包装单位（可选）。
	LargeUnit *string
	// ConversionRate 为换算率：1 大单位 = ? 最小单位；<=0 时将按 1 处理。
	ConversionRate int
	// ShelfLifeDays 为保质期天数（可选）。
	ShelfLifeDays int
	// AlertThreshold 为库存告警阈值（以最小单位计），0 表示不启用。
	AlertThreshold float64
	// Status 为启用状态：1 启用，0 停用。
	Status int8
}

// ProductService 定义商品业务能力。
type ProductService interface {
	// Create 创建商品，并同步创建对应的库存记录（初始库存为 0）。
	Create(ctx context.Context, req CreateProductRequest) (*model.Product, error)
	// Update 更新商品基础信息（规格、单位、换算率、保质期、状态等）。
	Update(ctx context.Context, req UpdateProductRequest) error
	// GetByID 获取指定商品详情。
	GetByID(ctx context.Context, id uint) (*model.Product, error)
	// List 查询商品列表；keyword 支持按名称/规格模糊搜索；includeDisabled 为 true 时包含停用商品。
	List(ctx context.Context, keyword string, includeDisabled bool) ([]model.Product, error)
	// SetStatus 单独修改商品启用状态。
	SetStatus(ctx context.Context, id uint, status int8) error
}

type productService struct {
	products repository.ProductRepository
}

// Create 创建商品。
//
// 业务约束：
// - name/spec/min_unit 必填
// - conversion_rate <=0 视为 1
// - 新建商品默认启用（status=1）
func (s *productService) Create(ctx context.Context, req CreateProductRequest) (*model.Product, error) {
	if req.Name == "" || req.Spec == "" || req.MinUnit == "" {
		return nil, ErrInvalidArgument
	}
	conv := req.ConversionRate
	if conv <= 0 {
		conv = 1
	}

	p := &model.Product{
		Name:           req.Name,
		Spec:           req.Spec,
		MinUnit:        req.MinUnit,
		LargeUnit:      req.LargeUnit,
		ConversionRate: conv,
		ShelfLifeDays:  req.ShelfLifeDays,
		AlertThreshold: req.AlertThreshold,
		Status:         1,
	}
	if err := s.products.Create(ctx, p); err != nil {
		return nil, err
	}
	return p, nil
}

// Update 更新商品基础信息与状态。
func (s *productService) Update(ctx context.Context, req UpdateProductRequest) error {
	if req.ID == 0 || req.Name == "" || req.Spec == "" || req.MinUnit == "" {
		return ErrInvalidArgument
	}
	conv := req.ConversionRate
	if conv <= 0 {
		conv = 1
	}
	p := &model.Product{
		ID:             req.ID,
		Name:           req.Name,
		Spec:           req.Spec,
		MinUnit:        req.MinUnit,
		LargeUnit:      req.LargeUnit,
		ConversionRate: conv,
		ShelfLifeDays:  req.ShelfLifeDays,
		AlertThreshold: req.AlertThreshold,
		Status:         req.Status,
	}
	return s.products.Update(ctx, p)
}

// GetByID 获取指定商品详情。
func (s *productService) GetByID(ctx context.Context, id uint) (*model.Product, error) {
	if id == 0 {
		return nil, ErrInvalidArgument
	}
	return s.products.GetByID(ctx, id)
}

// List 查询商品列表。
func (s *productService) List(ctx context.Context, keyword string, includeDisabled bool) ([]model.Product, error) {
	return s.products.List(ctx, keyword, includeDisabled)
}

// SetStatus 单独修改商品启用状态。
func (s *productService) SetStatus(ctx context.Context, id uint, status int8) error {
	if id == 0 {
		return ErrInvalidArgument
	}
	return s.products.SetStatus(ctx, id, status)
}
