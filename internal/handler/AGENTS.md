# Handler 模块

Handler 模块负责处理 HTTP 请求，解析参数，调用相应的 Service 层方法，并返回 HTTP 响应。

## 文件说明

### `handler.go`

- 定义 `Handler` 结构体，聚合所有 HTTP 处理函数并持有 Service 依赖
- 提供 `New()` 构造函数和 `RegisterRoutes()` 方法，用于注册所有路由

### `http.go`

- 包含 HTTP 相关的辅助函数，如错误处理、参数解析等
- `writeError()` 函数将业务错误统一映射为 HTTP 状态码和中文错误消息

### `product_handler.go`

- 处理商品相关的 HTTP 请求：创建、查询、更新、删除商品
- 对应 `/products` 路由

### `inventory_handler.go`

- 处理库存相关的 HTTP 请求：查询库存、调整价格、扣减库存（上架出库）
- 对应 `/inventory` 路由

### `supplier_handler.go`

- 处理供货商相关的 HTTP 请求：创建、查询、更新供货商信息
- 对应 `/suppliers` 路由

### `purchase_handler.go`

- 处理进货相关的 HTTP 请求：录入进货单、查询进货记录
- 对应 `/purchases` 路由

### `stock_log_handler.go`

- 处理库存日志相关的 HTTP 请求：查询库存变动流水
- 对应 `/stock_logs` 路由

### `sale_handler.go`

- 出货/销售相关的 HTTP 请求处理（当前阶段为预留占位，不实现业务逻辑）
- 对应 `/sales` 路由

### `stock_deduction_handler.go`

- 注意：当前目录下没有此文件，库存扣减逻辑在 `inventory_handler.go` 的 `deduct` 方法中处理

### `misc_handler.go`

- 处理其他杂项 HTTP 请求，如健康检查等
- 包含 `/health` 路由处理

### `doc.go`

- 包文档，说明 `handler` 包的用途和职责
