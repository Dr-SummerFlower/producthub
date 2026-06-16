# ProductHub - 商品库存管理系统

一个单机离线运行的商品库存管理系统，支持商品管理、供货商管理、进货入库、上架扣减等核心业务流程。

## 功能特性

- **商品管理** — 商品信息的增删改查，支持规格、单位、换算率、保质期、告警阈值等属性
- **库存管理** — 实时库存查询、成本价/售价调整、手工上架扣减
- **供货商管理** — 供货商信息的维护与状态管理
- **进货业务** — 手工录入进货单，自动更新库存与成本价
- **库存流水** — 完整的库存变动日志，支持按商品/类型/时间筛选
- **双端适配** — 桌面端（Ant Design 6）与移动端（antd-mobile 5）两套 UI 自动切换
- **Swagger 文档** — 内置 API 文档，启动后访问 `/swagger/index.html`

## 技术栈

| 层级     | 技术                           |
|:-------|:-----------------------------|
| 后端框架   | Go + Gin                     |
| ORM    | GORM + SQLite                |
| API 文档 | Swagger (swaggo)             |
| 前端     | React 18 + TypeScript + Vite |
| 桌面端 UI | Ant Design 6                 |
| 移动端 UI | antd-mobile 5                |
| 样式     | Tailwind CSS 4               |
| 状态管理   | Zustand                      |
| 路由     | React Router v7              |

## 快速开始

### 环境要求

- Go >= 1.26
- Node.js >= 20
- npm >= 10

### 开发模式

```bash
# 1. 启动后端服务（默认 :8080）
go run cmd/api/main.go

# 2. 启动前端开发服务器（:5173，自动代理 /api → :8080）
cd web && npm install && npm run dev

# 3. 浏览器访问 http://localhost:5173
```

### 生产构建

```bash
# 1. 构建前端
cd web && npm run build

# 2. 编译后端（嵌入前端构建产物）
cd .. && go build -tags embed -o producthub cmd/api/main.go

# 3. 运行
./producthub
```

生产模式下前端静态资源由 Go embed 内嵌，无需独立部署前端服务。访问 `http://<addr>:8080` 即可使用。

### 配置

通过 `config/config.yaml` 配置：

```yaml
server:
  addr: ":8080"      # 监听地址
  mode: "release"    # Gin 运行模式 (debug / release / test)
database:
  path: "./producthub.db"  # SQLite 数据库文件路径
log:
  level: "info"      # 日志级别 (debug / info / warn / error)
  color: true        # 是否启用 ANSI 颜色日志
```

## API 文档

启动服务后访问 `http://localhost:8080/swagger/index.html` 查看 Swagger API 文档。

## 项目结构

```
├── cmd/api/main.go           # 程序入口
├── config/config.yaml        # 配置文件
├── internal/                 # 后端业务代码
│   ├── handler/              # HTTP 请求处理层
│   ├── service/              # 核心业务逻辑层
│   ├── repository/           # 数据访问层
│   ├── model/                # 数据模型定义
│   ├── middleware/           # 自定义中间件
│   └── logger/               # 自定义日志 Handler
├── web/                      # 前端项目
│   └── src/
│       ├── api/              # API 客户端
│       ├── components/       # 可复用组件 (desktop/ / mobile/)
│       ├── pages/            # 页面组件 (desktop/ / mobile/)
│       ├── stores/           # Zustand 状态管理
│       └── types/            # TypeScript 类型定义
└── docs/                     # Swagger 文档
```

## License

[MIT](LICENSE)
