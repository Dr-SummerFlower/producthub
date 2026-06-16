// Package logger 提供自定义 slog.Handler 实现。
//
// 该 Handler 支持：
//   - ANSI 颜色日志输出（可按级别、HTTP 方法、状态码、延迟着色）
//   - HTTP 请求日志特殊格式化（方法、路径、状态码、延迟、IP）
//   - 线程安全的并发写入
package logger
