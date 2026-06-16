package model

import "time"

// Product 对应商品基础信息表 products。
type Product struct {
	// ID 为商品主键，自增。
	ID uint `gorm:"column:id;primaryKey;autoIncrement" json:"id"`
	// Name 为商品名称。
	Name string `gorm:"column:name;type:varchar(100);not null" json:"name"`
	// Spec 为规格描述，例如 500ml*24。
	Spec string `gorm:"column:spec;type:varchar(50);not null" json:"spec"`
	// MinUnit 为最小单位（库存统计基本单位）。
	MinUnit string `gorm:"column:min_unit;type:varchar(10);not null" json:"min_unit"`
	// LargeUnit 为大包装单位，可为空。
	LargeUnit *string `gorm:"column:large_unit;type:varchar(10)" json:"large_unit"`
	// ConversionRate 为换算率：1 大单位 = ? 最小单位。
	ConversionRate int `gorm:"column:conversion_rate;not null;default:1" json:"conversion_rate"`
	// ShelfLifeDays 为保质期天数，用于辅助计算过期日。
	ShelfLifeDays int `gorm:"column:shelf_life_days;not null;default:0" json:"shelf_life_days"`
	// AlertThreshold 为库存告警阈值（以最小单位计），库存 ≤ 该值时触发告警；0 表示不启用告警。
	AlertThreshold float64 `gorm:"column:alert_threshold;not null;default:0" json:"alert_threshold"`
	// Status 为状态：1 启用，0 停用。
	Status int8 `gorm:"column:status;not null;default:1" json:"status"`
	// CreateTime 为录入时间（创建时间）。
	CreateTime time.Time `gorm:"column:create_time;autoCreateTime" json:"create_time"`
}

// TableName 指定 Product 对应的数据库表名。
func (Product) TableName() string { return "products" }

// ProductInventory 对应商品库存信息表 product_inventory。
type ProductInventory struct {
	// ProductID 为商品 ID（主键）。
	ProductID uint `gorm:"column:product_id;primaryKey" json:"product_id"`
	// StockQty 为当前库存数量。
	StockQty float64 `gorm:"column:stock_qty;type:decimal(12,2);not null;default:0" json:"stock_qty"`
	// CostPrice 为最新成本单价（随进货入库自动更新）。
	CostPrice float64 `gorm:"column:cost_price;type:decimal(10,2);not null;default:0" json:"cost_price"`
	// SellPrice 为销售单价（可随时调整）。
	SellPrice float64 `gorm:"column:sell_price;type:decimal(10,2);not null;default:0" json:"sell_price"`
	// LastPurchaseTime 为最后进货时间，便于查看商品活跃度。
	LastPurchaseTime *time.Time `gorm:"column:last_purchase_time" json:"last_purchase_time"`
	// UpdateTime 为最后更新时间（库存或价格变动时更新）。
	UpdateTime time.Time `gorm:"column:update_time;autoUpdateTime" json:"update_time"`
}

// TableName 指定 ProductInventory 对应的数据库表名。
func (ProductInventory) TableName() string { return "product_inventory" }

// Supplier 对应供货商信息表 suppliers。
type Supplier struct {
	// ID 为供货商主键，自增。
	ID uint `gorm:"column:id;primaryKey;autoIncrement" json:"id"`
	// Name 为供货商名称。
	Name string `gorm:"column:name;type:varchar(100);not null" json:"name"`
	// ContactPerson 为联系人。
	ContactPerson string `gorm:"column:contact_person;type:varchar(50);not null;default:''" json:"contact_person"`
	// Phone 为联系电话。
	Phone string `gorm:"column:phone;type:varchar(20);not null;default:''" json:"phone"`
	// Address 为地址。
	Address string `gorm:"column:address;type:varchar(200);not null;default:''" json:"address"`
	// Status 为状态：1 合作中，0 停止合作。
	Status int8 `gorm:"column:status;not null;default:1" json:"status"`
}

// TableName 指定 Supplier 对应的数据库表名。
func (Supplier) TableName() string { return "suppliers" }

// PurchaseOrder 对应进货记录表 purchase_orders。
type PurchaseOrder struct {
	// ID 为进货记录主键，自增。
	ID uint `gorm:"column:id;primaryKey;autoIncrement" json:"id"`
	// OrderNo 为进货单号（唯一）。
	OrderNo string `gorm:"column:order_no;type:varchar(50);not null;uniqueIndex" json:"order_no"`
	// ProductID 为商品 ID。
	ProductID uint `gorm:"column:product_id;not null;index" json:"product_id"`
	// SupplierID 为供货商 ID。
	SupplierID uint `gorm:"column:supplier_id;not null;index" json:"supplier_id"`
	// PurchaseDate 为进货日期。
	PurchaseDate time.Time `gorm:"column:purchase_date;type:date;not null" json:"purchase_date"`
	// ProductionDate 为生产日期，可为空。
	ProductionDate *time.Time `gorm:"column:production_date;type:date" json:"production_date"`
	// ExpireDate 为过期日期，可为空。
	ExpireDate *time.Time `gorm:"column:expire_date;type:date" json:"expire_date"`
	// Unit 为进货单位（与商品单位体系相关，具体由业务录入）。
	Unit string `gorm:"column:unit;type:varchar(10);not null" json:"unit"`
	// Quantity 为进货数量，支持小数（称重类商品）。
	Quantity float64 `gorm:"column:quantity;type:decimal(12,2);not null" json:"quantity"`
	// UnitPrice 为进货单价。
	UnitPrice float64 `gorm:"column:unit_price;type:decimal(10,2);not null" json:"unit_price"`
	// TotalAmount 为进货总金额。
	TotalAmount float64 `gorm:"column:total_amount;type:decimal(12,2);not null" json:"total_amount"`
	// Remark 为备注。
	Remark string `gorm:"column:remark;type:varchar(255);not null;default:''" json:"remark"`
	// CreateTime 为操作时间（创建时间）。
	CreateTime time.Time `gorm:"column:create_time;autoCreateTime" json:"create_time"`
}

// TableName 指定 PurchaseOrder 对应的数据库表名。
func (PurchaseOrder) TableName() string { return "purchase_orders" }

// StockDeduction 对应库存扣减记录表 stock_deductions（上架出库）。
type StockDeduction struct {
	// ID 为扣减记录主键，自增。
	ID uint `gorm:"column:id;primaryKey;autoIncrement" json:"id"`
	// ProductID 为商品 ID。
	ProductID uint `gorm:"column:product_id;not null;index" json:"product_id"`
	// DeductDate 为扣减日期（通常为上架日）。
	DeductDate time.Time `gorm:"column:deduct_date;type:date;not null" json:"deduct_date"`
	// Quantity 为扣减数量。
	Quantity float64 `gorm:"column:quantity;type:decimal(12,2);not null" json:"quantity"`
	// Remark 为备注（批次、货架位置等）。
	Remark string `gorm:"column:remark;type:varchar(255);not null;default:''" json:"remark"`
	// Operator 为操作人。
	Operator string `gorm:"column:operator;type:varchar(50);not null;default:''" json:"operator"`
	// CreateTime 为操作时间（创建时间）。
	CreateTime time.Time `gorm:"column:create_time;autoCreateTime" json:"create_time"`
}

// TableName 指定 StockDeduction 对应的数据库表名。
func (StockDeduction) TableName() string { return "stock_deductions" }

// SaleOrder 对应出货/销售记录表 sale_orders（当前阶段仅预留）。
type SaleOrder struct {
	// ID 为销售记录主键，自增。
	ID uint `gorm:"column:id;primaryKey;autoIncrement" json:"id"`
	// ProductID 为商品 ID。
	ProductID uint `gorm:"column:product_id;not null;index" json:"product_id"`
	// SaleDate 为出货日期。
	SaleDate time.Time `gorm:"column:sale_date;type:date;not null" json:"sale_date"`
	// Quantity 为出货数量。
	Quantity float64 `gorm:"column:quantity;type:decimal(12,2);not null" json:"quantity"`
	// UnitPrice 为销售单价。
	UnitPrice float64 `gorm:"column:unit_price;type:decimal(10,2);not null" json:"unit_price"`
	// TotalAmount 为销售金额。
	TotalAmount float64 `gorm:"column:total_amount;type:decimal(12,2);not null" json:"total_amount"`
	// Remark 为备注。
	Remark string `gorm:"column:remark;type:varchar(255);not null;default:''" json:"remark"`
	// Operator 为操作人。
	Operator string `gorm:"column:operator;type:varchar(50);not null;default:''" json:"operator"`
	// CreateTime 为操作时间（创建时间）。
	CreateTime time.Time `gorm:"column:create_time;autoCreateTime" json:"create_time"`
}

// TableName 指定 SaleOrder 对应的数据库表名。
func (SaleOrder) TableName() string { return "sale_orders" }

// StockLog 对应库存变动日志表 stock_logs，用于记录入库与上架扣减等库存流水。
type StockLog struct {
	// ID 为流水主键，自增。
	ID uint `gorm:"column:id;primaryKey;autoIncrement" json:"id"`
	// ProductID 为商品 ID。
	ProductID uint `gorm:"column:product_id;not null;index" json:"product_id"`
	// PurchaseOrderID 为关联进货批次（入库时填写，扣减时为空）。
	PurchaseOrderID *uint `gorm:"column:purchase_order_id;index" json:"purchase_order_id"`
	// ChangeQty 为变动数量：入库为正数，出库为负数。
	ChangeQty float64 `gorm:"column:change_qty;type:decimal(12,2);not null" json:"change_qty"`
	// BeforeQty 为变动前库存快照。
	BeforeQty float64 `gorm:"column:before_qty;type:decimal(12,2);not null" json:"before_qty"`
	// AfterQty 为变动后库存快照。
	AfterQty float64 `gorm:"column:after_qty;type:decimal(12,2);not null" json:"after_qty"`
	// Type 为变动类型：purchase_in（进货入库）、shelf_out（上架扣减）；sale_out 为预留。
	Type string `gorm:"column:type;type:varchar(20);not null;index" json:"type"`
	// RelatedNo 为关联业务单号：进货为进货单号；扣减为扣减记录 ID 字符串。
	RelatedNo string `gorm:"column:related_no;type:varchar(50);not null;default:'';index" json:"related_no"`
	// Operator 为操作人。
	Operator string `gorm:"column:operator;type:varchar(50);not null;default:''" json:"operator"`
	// CreateTime 为操作时间（创建时间）。
	CreateTime time.Time `gorm:"column:create_time;autoCreateTime;index" json:"create_time"`
}

// TableName 指定 StockLog 对应的数据库表名。
func (StockLog) TableName() string { return "stock_logs" }
