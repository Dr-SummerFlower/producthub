package config

import (
	"os"

	"github.com/goccy/go-yaml"
)

type Config struct {
	// Server 为 HTTP 服务相关配置。
	Server struct {
		// Addr 为监听地址，例如 ":8080"。
		Addr string `yaml:"addr"`
		// Mode 为 Gin 运行模式：release（默认）或 debug。
		Mode string `yaml:"mode"`
	} `yaml:"server"`
	// Database 为 SQLite 数据库相关配置。
	Database struct {
		// Path 为 SQLite 数据库文件路径，例如 "./producthub.db"。
		Path string `yaml:"path"`
	} `yaml:"database"`
	// Log 为日志相关配置。
	Log struct {
		// Level 为日志级别：debug/info/warn/error。
		Level string `yaml:"level"`
		// Color 控制日志是否启用 ANSI 颜色输出，默认 false。
		Color bool `yaml:"color"`
	} `yaml:"log"`
}

// Load 从指定 YAML 文件路径读取配置。
func Load(path string) (*Config, error) {
	b, err := os.ReadFile(path)
	if err != nil {
		return nil, err
	}
	var cfg Config
	if err := yaml.Unmarshal(b, &cfg); err != nil {
		return nil, err
	}
	return &cfg, nil
}
