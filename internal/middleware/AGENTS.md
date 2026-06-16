# Middleware 模块

Middleware 模块存放自定义 Gin 中间件，用于处理跨切面关注点，如日志记录、异常恢复等。

## 文件说明

### `logger.go`

- 定义 `RequestLogger` 中间件，记录每个 HTTP 请求的关键信息
- 输出字段包括：请求方法、路径、状态码、处理耗时、客户端 IP
- 不记录请求体，避免敏感信息泄露和日志膨胀

### `recovery.go`

- 定义 `Recovery` 中间件，捕获请求处理过程中的 panic
- 将 panic 详细信息写入日志，避免直接暴露给客户端
- 返回统一的 500 错误响应（"内部服务错误"）

### `doc.go`

- 包文档，说明 `middleware` 包的用途和职责
