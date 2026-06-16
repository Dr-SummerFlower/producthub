# Config 模块

Config 模块负责应用程序的配置管理，使用 YAML 格式的配置文件，通过 Viper 进行配置加载和解析。

## 文件说明

### `config.go`

- 定义 `Config` 结构体，包含应用程序的所有配置项
- 配置项包括：
    - `Server`: HTTP 服务相关配置（监听地址等）
    - `Database`: SQLite 数据库相关配置（数据库文件路径等）
    - `Log`: 日志相关配置（日志级别等）
- 提供 `Load()` 函数从指定 YAML 文件路径读取配置

### `doc.go`

- 包文档，说明 `config` 包的用途和职责
