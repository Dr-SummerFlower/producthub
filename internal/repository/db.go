package repository

import (
	"context"
	"database/sql"

	"github.com/Dr-SummerFlower/producthub/internal/model"
	"github.com/glebarez/sqlite"
	"gorm.io/gorm"
)

// DB 封装底层 *gorm.DB，并提供统一的迁移与事务入口。
type DB struct {
	db *gorm.DB
}

// OpenSQLite 打开指定路径的 SQLite 数据库，并初始化必要的 PRAGMA。
//
// 项目定位为单机离线运行，因此默认将连接池限制为单连接，避免 SQLite 写锁带来的并发问题。
func OpenSQLite(dbPath string) (*DB, error) {
	gdb, err := gorm.Open(sqlite.Open(dbPath), &gorm.Config{})
	if err != nil {
		return nil, err
	}

	sqlDB, err := gdb.DB()
	if err != nil {
		return nil, err
	}
	sqlDB.SetMaxOpenConns(1)
	sqlDB.SetConnMaxLifetime(0)
	sqlDB.SetConnMaxIdleTime(0)

	if err := gdb.Exec("PRAGMA foreign_keys = ON").Error; err != nil {
		return nil, err
	}
	if err := gdb.Exec("PRAGMA busy_timeout = 5000").Error; err != nil {
		return nil, err
	}

	return &DB{db: gdb}, nil
}

// Gorm 返回底层 *gorm.DB 以便在更高层做依赖注入或扩展。
func (d *DB) Gorm() *gorm.DB {
	return d.db
}

// Migrate 执行数据库表结构迁移（AutoMigrate）。
func (d *DB) Migrate() error {
	return d.db.AutoMigrate(
		&model.Product{},
		&model.ProductInventory{},
		&model.Supplier{},
		&model.PurchaseOrder{},
		&model.StockDeduction{},
		&model.SaleOrder{},
		&model.StockLog{},
	)
}

// WithTx 在一个数据库事务中执行 fn。
//
// 该方法用于需要跨多表写入的一致性场景，例如：
// - 进货入库：插入进货单 + 增加库存 + 写库存流水
// - 上架扣减：扣减库存 + 插入扣减记录 + 写库存流水
func (d *DB) WithTx(ctx context.Context, fn func(tx *gorm.DB) error) error {
	return d.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		return fn(tx)
	}, sqlTxOptions)
}

var sqlTxOptions = &sql.TxOptions{
	// SQLite 在单机离线场景下以“强一致性优先”为目标，使用更严格的隔离级别减少并发写入带来的异常状态。
	Isolation: sql.LevelSerializable,
	ReadOnly:  false,
}
