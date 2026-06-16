package service

import (
	"context"

	"github.com/Dr-SummerFlower/producthub/internal/model"
	"github.com/Dr-SummerFlower/producthub/internal/repository"
)

// ListStockLogsRequest 为查询库存流水的入参。
type ListStockLogsRequest struct {
	// Filter 为筛选条件，按商品/类型/时间范围过滤。
	Filter repository.StockLogFilter
}

// StockLogService 定义库存流水查询能力。
type StockLogService interface {
	// List 查询库存流水（倒序返回）。
	List(ctx context.Context, req ListStockLogsRequest) ([]model.StockLog, error)
}

type stockLogService struct {
	logs repository.StockLogRepository
}

// List 查询库存流水。
func (s *stockLogService) List(ctx context.Context, req ListStockLogsRequest) ([]model.StockLog, error) {
	return s.logs.List(ctx, req.Filter)
}
