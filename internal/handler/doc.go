// Package handler 提供 HTTP 接口层（Gin Handler）。
//
// 该层负责：
// - 解析路径参数、Query、JSON Body
// - 调用 service 层完成业务处理
// - 将结果序列化为 JSON，并统一输出错误信息
package handler
