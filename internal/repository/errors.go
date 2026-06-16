package repository

import "errors"

var (
	// ErrInsufficientStock 表示库存不足，通常发生在上架扣减时扣减数量大于可用库存。
	ErrInsufficientStock = errors.New("库存不足")
	// ErrProductDisabled 表示商品已停用，不能继续发生进货/上架扣减等库存变动。
	ErrProductDisabled = errors.New("商品已停用")
	// ErrSupplierDisabled 表示供货商已停用，不能继续录入关联该供货商的进货单。
	ErrSupplierDisabled = errors.New("供货商已停用")
)
