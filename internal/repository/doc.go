// Package repository 提供数据访问层（Repository）实现。
//
// 该层负责封装对 SQLite/GORM 的 CRUD 操作、必要的锁与事务边界，
// 并提供面向业务的仓储接口给 service 层使用。
package repository
