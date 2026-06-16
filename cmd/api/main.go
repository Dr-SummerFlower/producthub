// @title 商品库存管理系统
// @version 1.0
// @description 商品库存管理系统API文档

// @license.name MIT
// @license.url https://opensource.org/licenses/MIT

// @host localhost:8080
// @BasePath /
// @schemes http

// Package main 为 ProductHub API 服务启动入口。
package main

import (
	"log"
	"log/slog"
	"os"
	"strings"

	_ "github.com/Dr-SummerFlower/producthub/docs"
	"github.com/Dr-SummerFlower/producthub/internal/config"
	"github.com/Dr-SummerFlower/producthub/internal/handler"
	customlogger "github.com/Dr-SummerFlower/producthub/internal/logger"
	"github.com/Dr-SummerFlower/producthub/internal/middleware"
	"github.com/Dr-SummerFlower/producthub/internal/repository"
	"github.com/Dr-SummerFlower/producthub/internal/service"
	"github.com/Dr-SummerFlower/producthub/web"
	"github.com/gin-gonic/gin"
	swaggerFiles "github.com/swaggo/files"
	ginSwagger "github.com/swaggo/gin-swagger"
)

// main 为 API 服务启动入口。
//
// 启动流程：
// 1) 读取 YAML 配置（server/database/log）
// 2) 初始化 slog 默认 logger
// 3) 打开本地 SQLite 并执行迁移（AutoMigrate）
// 4) 组装 repository/service/handler
// 5) 启动 Gin，并挂载请求日志与 panic 恢复中间件
func main() {
	// 启动时加载 YAML 配置文件，完成日志、数据库、路由等初始化。
	cfg, err := config.Load("./config/config.yaml")
	if err != nil {
		log.Fatal(err)
	}

	logger := slog.New(customlogger.NewHandler(os.Stdout, parseLogLevel(cfg.Log.Level), cfg.Log.Color))
	slog.SetDefault(logger)

	// database.path 为空时使用默认文件名，确保首次启动无需额外配置。
	dbPath := cfg.Database.Path
	if dbPath == "" {
		dbPath = "./producthub.db"
	}
	// server.addr 为空时使用 :8080，便于本地运行验证。
	addr := cfg.Server.Addr
	if addr == "" {
		addr = ":8080"
	}

	// 设置 Gin 运行模式，默认 release 以关闭调试日志。
	ginMode := strings.ToLower(strings.TrimSpace(cfg.Server.Mode))
	if ginMode == "" {
		ginMode = gin.ReleaseMode
	}
	gin.SetMode(ginMode)

	db, err := repository.OpenSQLite(dbPath)
	if err != nil {
		log.Fatal(err)
	}
	if err := db.Migrate(); err != nil {
		log.Fatal(err)
	}

	repos := repository.NewRepositories(db.Gorm())
	services := service.NewServices(repos)
	h := handler.New(services)

	r := gin.New()
	r.Use(middleware.Recovery(logger))
	r.Use(middleware.RequestLogger(logger))
	h.RegisterRoutes(r)

	// 注册Swagger文档路由
	r.GET("/swagger/*any", ginSwagger.WrapHandler(swaggerFiles.Handler))

	// 注册前端静态文件路由（生产构建时使用 -tags embed 嵌入 web/dist）
	web.Register(r)

	logger.Info("服务启动完成", "type", "SYSTEM", "addr", addr, "mode", ginMode)

	if err := r.Run(addr); err != nil {
		log.Fatal(err)
	}
}

// parseLogLevel 将配置中的日志级别字符串转换为 slog.Level。
//
// 支持：debug/info/warn/error（大小写不敏感）；未识别时默认 info。
func parseLogLevel(v string) slog.Level {
	switch strings.ToLower(strings.TrimSpace(v)) {
	case "debug":
		return slog.LevelDebug
	case "warn", "warning":
		return slog.LevelWarn
	case "error":
		return slog.LevelError
	default:
		return slog.LevelInfo
	}
}
