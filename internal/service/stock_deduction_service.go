package service

import (
	"context"
	"time"

	"github.com/Dr-SummerFlower/producthub/internal/model"
	"github.com/Dr-SummerFlower/producthub/internal/repository"
)

// CreateStockDeductionRequest 为上架扣减库存的入参。
type CreateStockDeductionRequest struct {
	// ProductID 为商品 ID（必填）。
	ProductID uint
	// DeductDate 为扣减日期（通常为上架操作日）。
	DeductDate time.Time
	// Quantity 为扣减数量（必填，必须 >0）。
	Quantity float64
	// Remark 为备注，例如：批次、货架位置等。
	Remark string
	// Operator 为操作人。
	Operator string
}

// ListStockDeductionsRequest 为查询扣减记录列表的入参。
type ListStockDeductionsRequest struct {
	// ProductID 为商品 ID（可选）。
	ProductID *uint
	// StartDate 为起始日期（可选，YYYY-MM-DD）。
	StartDate *time.Time
	// EndDate 为结束日期（可选，YYYY-MM-DD）。
	EndDate *time.Time
}

// StockDeductionService 定义上架扣减业务能力。
type StockDeductionService interface {
	// Create 执行“上架扣减”，从可用库存中划出数量，并写入扣减记录与库存流水（shelf_out）。
	Create(ctx context.Context, req CreateStockDeductionRequest) (*repository.StockDeductionResult, error)
	// List 查询扣减记录列表。
	List(ctx context.Context, req ListStockDeductionsRequest) ([]model.StockDeduction, error)
}

type stockDeductionService struct {
	deductions repository.StockDeductionRepository
}

// Create 执行“上架扣减”。
//
// 注意：该流程不是销售出库；当前阶段系统不在顾客取货/收银时实时扣减库存。
func (s *stockDeductionService) Create(ctx context.Context, req CreateStockDeductionRequest) (*repository.StockDeductionResult, error) {
	if req.ProductID == 0 || req.Quantity <= 0 {
		return nil, ErrInvalidArgument
	}
	d := &model.StockDeduction{
		ProductID:  req.ProductID,
		DeductDate: req.DeductDate,
		Quantity:   req.Quantity,
		Remark:     req.Remark,
		Operator:   req.Operator,
	}
	return s.deductions.Create(ctx, d)
}

// List 查询扣减记录列表。
func (s *stockDeductionService) List(ctx context.Context, req ListStockDeductionsRequest) ([]model.StockDeduction, error) {
	return s.deductions.List(ctx, repository.StockDeductionFilter{
		ProductID: req.ProductID,
		StartDate: req.StartDate,
		EndDate:   req.EndDate,
	})
}
