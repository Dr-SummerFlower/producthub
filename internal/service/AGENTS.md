# Service 模块

Service 模块是核心业务逻辑层，负责实现具体的业务规则和流程，协调 Repository 层进行数据操作。

## 文件说明

### `services.go`

- 定义 `Services` 结构体，聚合所有业务服务接口
- 提供 `NewServices()` 构造函数，基于仓储集合构造各业务服务实现

### `errors.go`

- 定义业务层错误常量，如 `ErrInvalidArgument`（参数错误）

### `product_service.go`

- 实现商品基础信息的业务逻辑：创建、查询、更新、删除商品
- 包含商品状态管理、数据校验等业务规则

### `inventory_service.go`

- 实现库存相关的业务逻辑：查询库存、调整价格、扣减库存（上架出库）
- 包含库存校验、成本价更新规则等业务逻辑

### `supplier_service.go`

- 实现供货商相关的业务逻辑：创建、查询、更新供货商信息
- 包含供货商状态管理等业务规则

### `purchase_service.go`

- 实现进货相关的业务逻辑：录入进货单、查询进货记录
- 包含进货入库流程、库存增加、成本价更新等核心业务逻辑

### `stock_deduction_service.go`

- 实现“上架扣减”相关的业务逻辑：记录库存扣减、校验库存余量
- 与库存扣减记录表（stock_deductions）交互

### `stock_log_service.go`

- 实现库存流水查询的业务逻辑：查询库存变动记录
- 支持按商品、时间等条件筛选

### `doc.go`

- 包文档，说明 `service` 包的用途和职责
