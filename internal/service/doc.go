// Package service 提供核心业务逻辑层（Service）。
//
// 该层用于承接 HTTP handler 的输入，完成参数校验与业务编排，
// 并通过 repository 层完成持久化读写。
package service
