# Logger 模块

Logger 模块提供自定义 `slog.Handler` 实现，支持 ANSI 颜色日志输出，并对 HTTP 请求日志进行特殊格式化展示。

## 文件说明

### `logger.go`

- 定义 `Handler` 结构体，实现 `slog.Handler` 接口
- 提供 `NewHandler()` 构造函数，可配置输出目标、最低日志级别、颜色开关
- 输出格式：`[时间戳] [日志等级] [类型] 消息 其他字段...`
- 当 `type` 属性为 `"HTTP"` 时，自动提取并格式化 `method`、`path`、`status`、`latency_ms`、`ip` 字段
- 支持 `WithAttrs()` 和 `WithGroup()` 构建派生 Handler
- 通过 `sync.Mutex` 保证并发写入安全
- 内部函数提供完整的日志等级、HTTP 方法、状态码、延迟的 ANSI 颜色映射

### `doc.go`

- 包文档，说明 `logger` 包的用途和职责
