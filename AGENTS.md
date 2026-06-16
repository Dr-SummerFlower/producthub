# 项目设计

## 目录结构

```
├── cmd/
│   └── api/
│       └── main.go          # 程序入口，负责初始化配置、路由、启动服务
├── internal/                # 存放项目私有业务代码，外部无法引用
│   ├── handler/             # 处理 HTTP 请求，解析参数，调用 service
│   ├── service/             # 核心业务逻辑层
│   ├── repository/          # 数据访问层，封装对数据库的增删改查
│   ├── model/               # 定义数据结构（对应数据库表或 API 传输对象）
│   ├── middleware/          # 存放自定义中间件（如鉴权、限流等）
│   └── logger/              # 自定义 slog Handler（ANSI 颜色日志输出）
├── web/                     # 前端项目，基于 React 18 + TypeScript + Vite（降级适配 antd-mobile）
│   ├── public/              # 静态资源文件
│   └── src/                 # 前端源代码
│       ├── api/             # API 客户端封装
│       ├── assets/          # 图片、字体等资源
│       ├── components/      # 可复用组件（desktop/ / mobile/ / shared/）
│       ├── pages/           # 页面组件（desktop/ / mobile/）
│       ├── stores/          # Zustand 状态管理
│       ├── hooks/           # 自定义 React Hooks
│       └── types/           # TypeScript 类型定义
├── docs/                    # 项目文档
│   ├── docs.go              # Swagger 文档生成的 Go 代码
│   ├── swagger.json         # OpenAPI JSON 格式文档
│   ├── swagger.yaml         # OpenAPI YAML 格式文档
│   └── frontend-plan.md     # 前端开发计划文档
├── config/                  # 配置文件目录（如 config.yaml）
├── go.mod                   # Go 依赖管理文件
└── go.sum                   # 依赖校验文件
```

## 代码导航与重构

### CodeGraph 语义搜索（推荐）

CodeGraph 已为项目建立索引，可使用语义搜索进行代码探索：

- `codegraph_search("symbolName")` — 按符号名搜索
- `codegraph_explore("query")` — 按自然语言问题探索代码区域，返回完整源码
- `codegraph_node("symbolName", includeCode=true)` — 获取单个符号的详细信息
- `codegraph_callers("symbolName")` — 查找调用者
- `codegraph_callees("symbolName")` — 查找被调用方
- `codegraph_impact("symbolName")` — 分析修改影响范围
- `codegraph_files(path, pattern)` — 按路径/glob 列出索引文件
- `codegraph_status()` — 查看索引健康状态

### LSP 精确导航

对于精确的重构操作，始终使用 LSP：

- `typescript_find_references("SymbolName")` — 查找所有引用
- `typescript_get_type_definition("symbol")` — 跳转到类型定义
- `typescript_rename_symbol("oldName", "newName")` — 安全重命名
- `typescript_find_implementations("InterfaceName")` — 查找实现
- `typescript_get_diagnostics()` — 检查类型错误

### 禁止的搜索方式

- 禁止使用文本搜索（grep）进行代码导航与重构
- 禁止使用 LSP 之外的文本匹配方式进行重命名

## 模块文档索引

每个模块都有独立的 AGENTS.md 文档，详细描述该模块的文件结构和职责：

- **[Handler 模块](internal/handler/AGENTS.md)** - 处理 HTTP 请求，解析参数，调用 Service 层方法
- **[Service 模块](internal/service/AGENTS.md)** - 核心业务逻辑层，实现具体的业务规则和流程
- **[Repository 模块](internal/repository/AGENTS.md)** - 数据访问层，封装对数据库的增删改查操作
- **[Model 模块](internal/model/AGENTS.md)** - 定义数据结构，对应数据库表或 API 传输对象
- **[Middleware 模块](internal/middleware/AGENTS.md)** - 存放自定义 Gin 中间件，处理跨切面关注点
- **[Config 模块](internal/config/AGENTS.md)** - 应用程序配置管理，使用 YAML 格式配置文件
- **[Logger 模块](internal/logger/AGENTS.md)** - 自定义 slog Handler，支持 ANSI 颜色日志输出
- **[前端模块](web/AGENTS.md)** - React 18 前端项目，支持桌面端与移动端双端适配

## 常用命令

### 后端（Go）

```bash
# 启动后端服务（默认 :8080）
go run cmd/api/main.go

# 编译（开发模式，不嵌入前端）
go build -o producthub cmd/api/main.go

# 编译（生产模式，嵌入 web/dist 前端构建产物）
cd web && npm run build && cd ..
go build -tags embed -o producthub cmd/api/main.go

# 类型检查
go vet ./...

# 运行测试
go test ./...

# Swagger 文档生成（修改 handler 注释后执行）
swag init -g cmd/api/main.go -o docs
```

### 前端（web/）

```bash
cd web

# 安装依赖
npm install

# 开发服务器（:5173，自动代理 /api → :8080）
npm run dev

# 生产构建（输出到 web/dist/）
npm run build

# TypeScript 类型检查
npm run build

# ESLint 检查
npm run lint
```

### 开发工作流

1. 先启动后端：`go run cmd/api/main.go`
2. 再启动前端：`cd web && npm run dev`
3. 浏览器访问 `http://localhost:5173`
4. 前端 `/api` 请求由 Vite proxy 透传到后端 `:8080`

### 生产部署工作流

1. 构建前端：`cd web && npm run build`（产物输出到 `web/dist/`）
2. 编译后端（嵌入前端）：`go build -tags embed -o producthub cmd/api/main.go`
3. 运行：`./producthub`（单二进制，前端由 Go embed 提供，SPA 路由自动回退到 index.html）
4. 访问 `http://<addr>:8080`，无需独立部署前端服务

### 前端 Embed 机制

`web/` 包通过 Go build tag 实现双模式编译：

- **`web/embed.go`**（`//go:build embed`）：嵌入 `web/dist` 目录，注册 `NoRoute` 静态文件服务 + SPA 回退
- **`web/embed_dev.go`**（`//go:build !embed`）：空实现，开发时前端由 Vite dev server 独立提供

## 开发约定

### 后端

- 路由统一挂载在 `/api` Group 下
- 错误消息使用中文，通过 `writeError()` 统一映射 HTTP 状态码
- Service/Repository 使用接口定义，便于测试替换
- 日期参数格式：`YYYY-MM-DD`；时间参数支持 RFC3339 或 `YYYY-MM-DD`

### 前端

- 组件命名：PascalCase，页面文件名也用 PascalCase（如 `Products.tsx`）
- 页面分为 `desktop/` 和 `mobile/` 两套实现，共享 Zustand Store、API 层和 Types
- API 函数：camelCase，统一返回 `Promise<T>`
- 日期处理：统一使用 `dayjs`，展示格式 `YYYY-MM-DD`，API 传参用 `YYYY-MM-DD` 字符串
- 错误处理：API 层统一拦截，桌面端使用 antd `message`，移动端使用 antd-mobile `Toast`
- 表单校验：桌面端 antd `Form.Item` rules，移动端 antd-mobile `Form` rules
- 金额展示：保留 2 位小数
- 确认操作：停用/扣减等操作需二次确认（桌面端 `Modal.confirm`，移动端 `Dialog.confirm`）
- 样式：Tailwind CSS 类名处理布局/间距；antd 组件通过 token/ConfigProvider 调整
- 状态管理：每个业务模块一个 Zustand Store
- TypeScript 类型字段名与后端 JSON 一致（snake_case）

## 技术选型

### 后端技术栈

- Web框架：Gin
- ORM：GORM
- 数据库：SQLite
- 日志记录：slog
- 配置管理：Viper
- 测试工具：Testify
- API文档：Swagger (swaggo)

### 前端技术栈

- 框架：React 18 + TypeScript（从 React 19 降级以适配 antd-mobile）
- 构建工具：Vite
- 桌面端 UI：Ant Design 6
- 移动端 UI：antd-mobile 5
- 样式：Tailwind CSS 4
- 状态管理：Zustand
- HTTP客户端：Axios
- 路由：React Router v7
- 日期处理：Day.js

## 运行环境与约束

- **部署形态**：单机离线运行，本地 SQLite 存储，不依赖外网与第三方服务。
- **录入方式**：全部业务数据由人工在界面或接口中手工填写，**不支持**电子扫码枪、条码识别及任何外部系统对接录入。
- **库存变动语义**：
    - **入库**：以进货单为准，录入后增加库存并更新成本。
    - **出库（当前）**：在货物**上架**时手工登记减库存，表示「从仓库可用库存中划出、摆上货架」；**不是**收银或顾客取货时的实时扣减。
    - **出货/销售（预留）**：`/sales` 相关能力仅作后续扩展占位，当前阶段不实现完整销售出库流程。

## 功能实现

### 1. 商品信息 (`/products`)

* `GET /products` 获取所有商品基础信息（支持关键词搜索）
* `GET /products/:id` 获取指定商品详情
* `POST /products` 创建新商品
* `PUT /products/:id` 修改商品信息（规格、单位等）
* `DELETE /products/:id` 删除/停用商品

### 2. 商品库存信息 (`/inventory`)

* `GET /inventory` 获取所有商品的当前库存、成本与售价
* `GET /inventory/:product_id` 获取指定商品的库存信息
* `PUT /inventory/:product_id/price` 单独修改商品的销售价或成本参考价
* `POST /inventory/:product_id/deduct` **手工扣减库存（上架出库）**
* *请求体示例*：`{ "quantity": 10, "deduct_date": "2026-04-29", "operator": "张三", "remark": "上午批次上架" }`
* *后端逻辑*：
    1. 校验 `stock_qty` 是否充足。
    2. 扣减 `product_inventory.stock_qty`。
    3. 插入 `stock_deductions` 扣减记录。
    4. 在 `stock_logs` 中写入一条日志（类型为 `shelf_out`），记录变动前后快照。

### 3. 供货商管理 (`/suppliers`)

* `GET /suppliers` 获取所有供货商列表
* `POST /suppliers` 创建供货商信息
* `PUT /suppliers/:id` 修改供货商信息

### 4. 进货业务 (`/purchases`) — 当前核心

* `GET /purchases` 获取所有进货记录（支持按日期筛选）
* `POST /purchases` **手工录入进货单**
* *后端逻辑*：插入进货记录 -> 增加 `product_inventory` 库存 -> 按规则更新成本价 -> 写入 `stock_logs` 日志（类型为
  `purchase_in`）

### 5. 出货业务 (`/sales`) — 预留扩展

> 当前阶段**不实现**下列接口的业务逻辑；表结构 `sale_orders` 保留，便于日后对接扫码或销售场景时再启用。

* `GET /sales` 获取所有出货/销售记录（支持按日期筛选）— 预留
* `POST /sales` 手工录入出货单 — 预留
* *预期逻辑（未来）*：插入销售记录 -> 扣减库存 -> 写入 `stock_logs`（类型为 `sale_out`）

### 6. 库存日志 (`/stock_logs`)

* `GET /stock_logs` 获取所有库存变动流水（可按 `product_id` 筛选）
* 当前有效变动类型：`purchase_in`（进货入库）、`shelf_out`（上架扣减）；`sale_out` 为预留类型

## 数据库设计

### 1. 商品基础信息表 (products)

| 字段名             | 类型            | 说明        | 备注             |
|:----------------|:--------------|:----------|:---------------|
| id              | INT           | **主键**    | 自增             |
| name            | VARCHAR(100)  | **商品名称**  |                |
| spec            | VARCHAR(50)   | **规格描述**  | 如：500ml*24     |
| min_unit        | VARCHAR(10)   | **最小单位**  | 库存统计的基本单位      |
| large_unit      | VARCHAR(10)   | **大包装单位** | 可空             |
| conversion_rate | INT           | **换算率**   | 1大单位 = ? 最小单位  |
| shelf_life_days | INT           | **保质期天数** | 用于辅助计算过期日      |
| alert_threshold | DECIMAL(12,2) | **告警阈值**  | 库存≤该值时告警，0=不启用 |
| status          | TINYINT       | **状态**    | 1:启用, 0:停用     |
| create_time     | DATETIME      | **录入时间**  |                |

### 2. 商品库存信息表 (product_inventory)

| 字段名                | 类型            | 说明         | 备注                    |
|:-------------------|:--------------|:-----------|:----------------------|
| product_id         | INT           | **商品ID**   | **主键**，关联 products.id |
| stock_qty          | DECIMAL(12,2) | **当前库存**   | 随进货增加、上架扣减而变动         |
| cost_price         | DECIMAL(10,2) | **最新成本单价** | 随进货自动更新；上架扣减不改变成本     |
| sell_price         | DECIMAL(10,2) | **销售单价**   | 可随时调整                 |
| last_purchase_time | DATETIME      | **最后进货时间** | 方便查看商品活跃度             |
| update_time        | DATETIME      | **最后更新时间** | 记录库存变动时间              |

### 3. 供货商信息表 (suppliers)

| 字段名            | 类型           | 说明        | 备注            |
|:---------------|:-------------|:----------|:--------------|
| id             | INT          | **主键**    | 自增            |
| name           | VARCHAR(100) | **供货商名称** |               |
| contact_person | VARCHAR(50)  | **联系人**   |               |
| phone          | VARCHAR(20)  | **联系电话**  |               |
| address        | VARCHAR(200) | **地址**    |               |
| status         | TINYINT      | **状态**    | 1:合作中, 0:停止合作 |

### 4. 进货记录表 (purchase_orders)

| 字段名             | 类型            | 说明        | 备注              |
|:----------------|:--------------|:----------|:----------------|
| id              | INT           | **主键**    | 自增              |
| order_no        | VARCHAR(50)   | **进货单号**  | 唯一              |
| product_id      | INT           | **商品ID**  | 关联 products.id  |
| supplier_id     | INT           | **供货商ID** | 关联 suppliers.id |
| purchase_date   | DATE          | **进货日期**  |                 |
| production_date | DATE          | **生产日期**  |                 |
| expire_date     | DATE          | **过期日期**  |                 |
| unit            | VARCHAR(10)   | **进货单位**  |                 |
| quantity        | DECIMAL(12,2) | **进货数量**  | 建议用小数支持称重商品     |
| unit_price      | DECIMAL(10,2) | **进货单价**  |                 |
| total_amount    | DECIMAL(12,2) | **进货总金额** |                 |
| remark          | VARCHAR(255)  | **备注**    |                 |
| create_time     | DATETIME      | **操作时间**  |                 |

### 5. 库存扣减记录表 (stock_deductions)

> 对应「上架时手工减库存」，与预留的销售出货 `sale_orders` 区分。

| 字段名         | 类型            | 说明       | 备注             |
|:------------|:--------------|:---------|:---------------|
| id          | INT           | **主键**   | 自增             |
| product_id  | INT           | **商品ID** | 关联 products.id |
| deduct_date | DATE          | **扣减日期** | 通常为上架操作日       |
| quantity    | DECIMAL(12,2) | **扣减数量** | 建议用小数支持称重商品    |
| remark      | VARCHAR(255)  | **备注**   | 如批次、货架位置       |
| operator    | VARCHAR(50)   | **操作人**  |                |
| create_time | DATETIME      | **操作时间** |                |

### 6. 出货记录表 (sale_orders) — 预留

> 当前阶段可不建表或仅占位；字段供未来销售出库场景使用。

| 字段名          | 类型            | 说明       | 备注             |
|:-------------|:--------------|:---------|:---------------|
| id           | INT           | **主键**   | 自增             |
| product_id   | INT           | **商品ID** | 关联 products.id |
| sale_date    | DATE          | **出货日期** |                |
| quantity     | DECIMAL(12,2) | **出货数量** | 建议用小数支持称重商品    |
| unit_price   | DECIMAL(10,2) | **销售单价** |                |
| total_amount | DECIMAL(12,2) | **销售金额** |                |
| remark       | VARCHAR(255)  | **备注**   |                |
| operator     | VARCHAR(50)   | **操作人**  |                |
| create_time  | DATETIME      | **操作时间** |                |

### 7. 库存变动日志表 (stock_logs)

| 字段名               | 类型            | 说明         | 备注                                      |
|:------------------|:--------------|:-----------|:----------------------------------------|
| id                | INT           | **主键**     | 自增                                      |
| product_id        | INT           | **商品ID**   | 关联 products.id                          |
| purchase_order_id | INT           | **关联进货批次** | 入库时填写；扣减时可空                             |
| change_qty        | DECIMAL(12,2) | **变动数量**   | +入库，-出库                                 |
| before_qty        | DECIMAL(12,2) | **变动前库存**  | 记录快照                                    |
| after_qty         | DECIMAL(12,2) | **变动后库存**  | 记录快照                                    |
| type              | VARCHAR(20)   | **变动类型**   | `purchase_in`、`shelf_out`；`sale_out` 预留 |
| related_no        | VARCHAR(50)   | **关联业务单号** | 进货单号或扣减记录 ID 等                          |
| operator          | VARCHAR(50)   | **操作人**    |                                         |
| create_time       | DATETIME      | **操作时间**   |                                         |
