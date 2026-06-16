# Repository 模块

Repository 模块是数据访问层，封装对数据库的增删改查操作，使用 GORM 进行数据库交互。

## 文件说明

### `repositories.go`

- 定义 `Repositories` 结构体，聚合所有仓储接口
- 提供 `NewRepositories()` 构造函数，基于 *gorm.DB 构造各仓储实现

### `db.go`

- 定义 `DB` 结构体，封装底层 *gorm.DB
- 提供 `OpenSQLite()` 函数打开 SQLite 数据库并初始化连接
- 包含数据库迁移、事务管理等底层数据库操作

### `errors.go`

- 定义仓储层错误常量，如：
    - `ErrInsufficientStock`: 库存不足
    - `ErrProductDisabled`: 商品已停用
    - `ErrSupplierDisabled`: 供货商已停用

### `product_repository.go`

- 实现商品基础信息的持久化操作：创建、更新、查询商品
- 包含商品状态管理、列表查询等数据库操作

### `inventory_repository.go`

- 实现库存相关的持久化操作：查询库存、更新库存数量、调整价格
- 包含库存扣减、成本价更新等数据库操作

### `supplier_repository.go`

- 实现供货商信息的持久化操作：创建、更新、查询供货商
- 包含供货商状态管理等数据库操作

### `purchase_repository.go`

- 实现进货单的持久化操作：创建进货记录、查询进货历史
- 在写入进货单时同步更新库存与流水（使用事务保证一致性）

### `stock_deduction_repository.go`

- 实现“上架扣减”记录的持久化操作：创建扣减记录、查询扣减历史
- 在写入扣减记录时同步更新库存与流水

### `stock_log_repository.go`

- 实现库存变动流水的持久化操作：创建日志记录、查询流水历史
- 支持按商品、时间等条件筛选

### `doc.go`

- 包文档，说明 `repository` 包的用途和职责
