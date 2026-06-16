package service

import "errors"

var (
	// ErrInvalidArgument 表示输入参数不合法（缺少必填字段、数值越界、格式错误等）。
	ErrInvalidArgument = errors.New("参数错误")
)
