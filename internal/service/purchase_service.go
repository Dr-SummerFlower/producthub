package service

import (
	"context"
	"time"

	"github.com/Dr-SummerFlower/producthub/internal/model"
	"github.com/Dr-SummerFlower/producthub/internal/repository"
)

// CreatePurchaseRequest 为录入进货单的入参。
type CreatePurchaseRequest struct {
	// OrderNo 为进货单号（唯一）。
	OrderNo string
	// ProductID 为商品 ID。
	ProductID uint
	// SupplierID 为供货商 ID。
	SupplierID uint
	// PurchaseDate 为进货日期。
	PurchaseDate time.Time
	// ProductionDate 为生产日期，可为空。
	ProductionDate *time.Time
	// ExpireDate 为过期日期，可为空。
	ExpireDate *time.Time
	// Unit 为进货单位。
	Unit string
	// Quantity 为进货数量，必须大于 0。
	Quantity float64
	// UnitPrice 为进货单价，必须大于等于 0。
	UnitPrice float64
	// TotalAmount 为进货总金额；若为 0，将由 repository 按数量*单价自动计算。
	TotalAmount float64
	// Remark 为备注。
	Remark string
	// Operator 为操作人，用于写入库存流水。
	Operator string
}

// ListPurchasesRequest 为查询进货单列表的入参。
type ListPurchasesRequest struct {
	// StartDate 为起始日期（包含）。
	StartDate *time.Time
	// EndDate 为结束日期（包含）。
	EndDate *time.Time
}

// PurchaseService 定义进货业务能力。
type PurchaseService interface {
	// Create 录入进货单，并触发入库逻辑（增加库存、更新成本、写流水）。
	Create(ctx context.Context, req CreatePurchaseRequest) (*repository.PurchaseCreateResult, error)
	// List 返回进货单列表，支持按日期范围筛选。
	List(ctx context.Context, req ListPurchasesRequest) ([]model.PurchaseOrder, error)
}

type purchaseService struct {
	purchases repository.PurchaseRepository
}

// Create 做入参校验并将请求转换为模型结构，交由 repository 执行事务逻辑。
func (s *purchaseService) Create(ctx context.Context, req CreatePurchaseRequest) (*repository.PurchaseCreateResult, error) {
	if req.OrderNo == "" || req.ProductID == 0 || req.SupplierID == 0 || req.Unit == "" || req.Quantity <= 0 || req.UnitPrice < 0 {
		return nil, ErrInvalidArgument
	}

	po := &model.PurchaseOrder{
		OrderNo:        req.OrderNo,
		ProductID:      req.ProductID,
		SupplierID:     req.SupplierID,
		PurchaseDate:   req.PurchaseDate,
		ProductionDate: req.ProductionDate,
		ExpireDate:     req.ExpireDate,
		Unit:           req.Unit,
		Quantity:       req.Quantity,
		UnitPrice:      req.UnitPrice,
		TotalAmount:    req.TotalAmount,
		Remark:         req.Remark,
	}
	return s.purchases.Create(ctx, po, req.Operator)
}

// List 返回进货单列表。
func (s *purchaseService) List(ctx context.Context, req ListPurchasesRequest) ([]model.PurchaseOrder, error) {
	return s.purchases.List(ctx, repository.PurchaseFilter{
		StartDate: req.StartDate,
		EndDate:   req.EndDate,
	})
}
