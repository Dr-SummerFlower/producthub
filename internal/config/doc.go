// Package config 提供应用配置的定义与加载能力。
//
// 当前项目采用本地离线运行方式，所有配置集中在 config/config.yaml 中维护，
// 由 cmd/api/main.go 在启动时加载并完成服务初始化。
package config
