# Model 模块

Model 模块定义数据结构，对应数据库表或 API 传输对象，使用 GORM 标签进行数据库映射。

## 文件说明

### `models.go`

- 包含所有数据库实体结构体定义，使用 GORM 标签进行数据库映射
- 定义的主要结构体包括：
    - `Product`: 商品基础信息表 (products)
    - `ProductInventory`: 商品库存信息表 (product_inventory)
    - `Supplier`: 供货商信息表 (suppliers)
    - `PurchaseOrder`: 进货记录表 (purchase_orders)
    - `StockDeduction`: 库存扣减记录表 (stock_deductions)
    - `SaleOrder`: 出货记录表 (sale_orders) - 预留
    - `StockLog`: 库存变动日志表 (stock_logs)
- 每个结构体都包含 `TableName()` 方法指定对应的数据库表名

### `doc.go`

- 包文档，说明 `model` 包的用途和职责
