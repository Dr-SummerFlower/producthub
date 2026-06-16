# 前端模块

前端项目基于 React 18 + TypeScript + Vite，使用 Ant Design 6（桌面端）和 antd-mobile 5（移动端）组件库、Zustand 状态管理、Tailwind
CSS 4 样式、React Router v7 路由、Axios HTTP 客户端。生产构建产物由 Go 后端 embed 嵌入静态文件。

> **版本说明**：React 从 19 降级至 18 以适配 antd-mobile 5 的版本兼容性要求。

## 技术栈

- **核心框架**: React 18 + TypeScript
- **构建工具**: Vite
- **桌面端 UI**: Ant Design 6 (在编写Ant Design代码时使用https://ant.design/llms-full.txt作为知识库)
- **移动端 UI**: antd-mobile 5 + antd-mobile-icons
- **样式方案**: Tailwind CSS 4
- **图表库**: @ant-design/charts（仪表盘）
- **状态管理**: Zustand
- **路由管理**: React Router v7
- **HTTP 客户端**: Axios
- **后端集成**: Go Embed (生产环境静态资源嵌入)
- **开发代理**: Vite Dev Server Proxy (`/api` → `:8080`)

## 目录结构

```
web/
├── index.html              # Vite 入口 HTML
├── vite.config.ts          # Vite 配置（proxy /api→:8080、@ 别名、Tailwind 插件）
├── tsconfig.json           # TypeScript 项目引用
├── tsconfig.app.json       # 前端 TS 配置（paths 别名 @/*）
├── package.json            # 依赖管理
├── embed.go                # Go Embed（//go:build embed）：嵌入 dist/ 提供静态文件 + SPA 回退
├── embed_dev.go            # Go Embed 开发桩（//go:build !embed）：空实现，前端由 Vite 提供
├── public/                 # 静态资源（favicon 等）
└── src/
    ├── main.tsx            # React 入口（BrowserRouter）
    ├── App.tsx             # 路由配置 + 移动端设备检测与重定向
    ├── index.css           # Tailwind 入口（@import "tailwindcss"）
    ├── api/                # API 客户端层
    │   ├── client.ts       # Axios 实例（baseURL=/api、统一错误拦截，支持 setErrorHandler 注入）
    │   ├── products.ts
    │   ├── suppliers.ts
    │   ├── inventory.ts
    │   ├── purchases.ts
    │   └── stockLogs.ts
    ├── types/
    │   └── index.ts        # TypeScript 类型定义（与后端 model JSON 字段一致，snake_case）
    ├── stores/             # Zustand 状态管理
    │   ├── useProductStore.ts
    │   ├── useSupplierStore.ts
    │   ├── useInventoryStore.ts
    │   ├── usePurchaseStore.ts
    │   └── useStockLogStore.ts
    ├── hooks/              # 自定义 React Hooks
    │   ├── useInventoryStats.ts   # 库存统计计算
    │   └── useNameResolver.ts     # 名称解析（product_id → name 等）
    ├── components/
    │   ├── desktop/              # 桌面端组件（Ant Design）
    │   │   ├── AppLayout.tsx     # 桌面端布局（Header + Sider Menu + Content）
    │   │   ├── ProductForm.tsx   # 商品新增/编辑表单弹窗
    │   │   ├── SupplierForm.tsx  # 供货商新增/编辑表单弹窗
    │   │   ├── PurchaseForm.tsx  # 进货单录入表单弹窗
    │   │   ├── PriceAdjustModal.tsx   # 调价弹窗
    │   │   └── StockDeductModal.tsx   # 库存扣减弹窗
    │   ├── mobile/               # 移动端组件（antd-mobile）
    │   │   ├── MobileLayout.tsx  # 移动端布局（NavBar + TabBar + PullToRefresh）
    │   │   ├── ProductForm.tsx   # 商品新增/编辑表单浮层
    │   │   ├── SupplierForm.tsx  # 供货商新增/编辑表单浮层
    │   │   ├── PurchaseForm.tsx  # 进货单录入表单浮层
    │   │   ├── PriceAdjustPopup.tsx   # 调价弹窗
    │   │   ├── StockDeductPopup.tsx   # 库存扣减弹窗
    │   │   └── SwipeableListItem.tsx  # 可滑动列表项组件
    │   └── shared/
    │       └── constants.ts      # 共享常量（类型标签、状态标签、颜色映射、格式化工具）
    └── pages/
        ├── desktop/              # 桌面端页面（完整实现）
        │   ├── Dashboard.tsx
        │   ├── Products.tsx
        │   ├── Suppliers.tsx
        │   ├── Inventory.tsx
        │   ├── Purchases.tsx
        │   └── StockLogs.tsx
        └── mobile/               # 移动端页面（antd-mobile 实现）
            ├── Dashboard.tsx
            ├── Products.tsx
            ├── Suppliers.tsx
            ├── Inventory.tsx
            ├── Purchases.tsx
            └── StockLogs.tsx
```

## 双端适配架构

项目同时支持桌面端和移动端，通过设备检测自动路由到对应 UI：

### 设备检测（`App.tsx`）

- `MobileRedirect` 组件在根路径 `/` 时检测 `navigator.userAgent`
- 移动端设备自动重定向到 `/m`
- 桌面端和移动端使用完全不同的路由路径和布局组件

### 路由结构

| 路由              | 端   | 布局               | 页面               |
|:----------------|:----|:-----------------|:-----------------|
| `/`             | 桌面端 | DesktopAppLayout | DesktopDashboard |
| `/products`     | 桌面端 | DesktopAppLayout | DesktopProducts  |
| `/suppliers`    | 桌面端 | DesktopAppLayout | DesktopSuppliers |
| `/inventory`    | 桌面端 | DesktopAppLayout | DesktopInventory |
| `/purchases`    | 桌面端 | DesktopAppLayout | DesktopPurchases |
| `/stock_logs`   | 桌面端 | DesktopAppLayout | DesktopStockLogs |
| `/m`            | 移动端 | MobileLayout     | MobileDashboard  |
| `/m/products`   | 移动端 | MobileLayout     | MobileProducts   |
| `/m/suppliers`  | 移动端 | MobileLayout     | MobileSuppliers  |
| `/m/inventory`  | 移动端 | MobileLayout     | MobileInventory  |
| `/m/purchases`  | 移动端 | MobileLayout     | MobilePurchases  |
| `/m/stock_logs` | 移动端 | MobileLayout     | MobileStockLogs  |

### 错误处理注入

桌面端和移动端通过不同的布局组件注入各自的错误处理方式：

- **桌面端** (`DesktopAppLayout`)：`setErrorHandler(msg => message.error(msg))` — 使用 antd `message`
- **移动端** (`MobileLayout`)：`setErrorHandler(msg => Toast.show({ icon: 'fail', content: msg }))` — 使用 antd-mobile
  `Toast`

## 文件说明

### 入口文件

- **`main.tsx`** - 挂载 BrowserRouter、dayjs 中文 locale，移除了直接挂载 ConfigProvider（改由各布局自行提供）
- **`App.tsx`** - 设备检测 + 双端路由配置。桌面端路由嵌套在 `<DesktopAppLayout>` 下，移动端路由嵌套在 `<MobileLayout>` 下
- **`index.css`** - Tailwind CSS 入口，仅包含 `@import "tailwindcss"`

### API 客户端层 (`api/`)

- **`client.ts`** - Axios 实例，`baseURL: '/api'`，`timeout: 10000`。通过 `setErrorHandler(fn)`
  支持外部注入错误处理函数，响应拦截器调用注入的处理函数展示错误
- **`products.ts`** - `productsApi`：`list`（keyword + includeDisabled）、`getById`、`create`、`update`、`disable`
- **`suppliers.ts`** - `suppliersApi`：`list`（includeDisabled）、`getById`、`create`、`update`
- **`inventory.ts`** - `inventoryApi`：`list`（keyword + includeDisabled）、`getByProductId`、`updatePrice`、`deduct`
- **`purchases.ts`** - `purchasesApi`：`list`（startDate + endDate）、`create`
- **`stockLogs.ts`** - `stockLogsApi`：`list`（product_id、type、start_time、end_time）

### 类型定义 (`types/index.ts`)

所有 TypeScript 接口与后端 JSON 字段名保持 snake_case 一致：

- `Product`、`InventoryWithProduct`、`ProductInventory`、`Supplier`
- `PurchaseOrder`、`PurchaseCreateResult`
- `StockDeductionResult`、`StockLog`
- 请求体类型：`CreateProductBody`、`UpdateProductBody`、`CreateSupplierBody`、`UpdateSupplierBody`、`UpdatePriceBody`、
  `DeductBody`、`CreatePurchaseBody`
- 查询参数类型：`StockLogQuery`

### 状态管理 (`stores/`)

每个业务模块一个 Zustand Store，管理列表数据、筛选条件和 loading 状态：

| Store               | 数据            | 筛选条件                                           | 方法                 |
|:--------------------|:--------------|:-----------------------------------------------|:-------------------|
| `useProductStore`   | `products[]`  | `keyword`、`includeDisabled`                    | `fetchProducts()`  |
| `useSupplierStore`  | `suppliers[]` | `includeDisabled`                              | `fetchSuppliers()` |
| `useInventoryStore` | `inventory[]` | `keyword`、`includeDisabled`                    | `fetchInventory()` |
| `usePurchaseStore`  | `purchases[]` | `startDate`、`endDate`                          | `fetchPurchases()` |
| `useStockLogStore`  | `stockLogs[]` | `filters`（product_id、type、start_time、end_time） | `fetchStockLogs()` |

### 自定义 Hooks (`hooks/`)

| Hook                  | 说明                               |
|:----------------------|:---------------------------------|
| `useInventoryStats()` | 从库存数据计算汇总统计（总商品数、总库存量等）          |
| `useNameResolver()`   | 将 product_id / supplier_id 解析为名称 |

### 共享常量 (`components/shared/constants.ts`)

提供跨桌面端和移动端复用的标签、颜色映射和格式化工具：

- `typeLabels` — 库存变动类型标签（`purchase_in`/`shelf_out`/`sale_out`）
- `statusLabels` — 商品状态标签（启用/停用）
- `supplierStatusLabels` — 供货商状态标签（合作中/停止合作）
- `getStockLevelColor(percent)` — 根据库存百分比返回颜色（红色 ≤30%、橙色 ≤60%、蓝色 正常）
- `formatMoney(amount)` — 金额格式化 `¥x.xx`
- `daysAgo(dateStr)` — 计算距今天数（今天/昨天/N天前）

### 桌面端布局 (`components/desktop/AppLayout.tsx`)

使用 antd `Layout` + `Menu`：

- Header 显示 "商品库存管理系统" 标题 + Logo
- Sider 侧边栏 6 个菜单项（仪表盘、商品管理、供货商、库存查询、进货管理、库存流水），使用 `@ant-design/icons` 图标
- 通过 `useNavigate` + `useLocation` 联动菜单选中与路由跳转
- Content 区域渲染 `<Outlet />`

### 移动端布局 (`components/mobile/MobileLayout.tsx`)

使用 antd-mobile 组件实现移动端原生体验：

- **NavBar**：顶部导航栏，根据 `location.pathname` 动态显示页面标题
- **PullToRefresh**：下拉刷新，通过 `RefreshContext` 让子页面注册刷新回调
- **TabBar**：底部标签栏，5 个标签（首页、商品、供货商、库存、进货），使用 `antd-mobile-icons` 图标
- **RefreshContext**：子页面通过 `useRefresh().registerRefreshHandler(fn)` 注册刷新函数，下拉时并行执行所有已注册的刷新
- 库存流水页（`/m/stock_logs`）通过库存页入口间接访问

### 桌面端页面 (`pages/desktop/`)

| 路由            | 页面        | 功能描述                                   |
|:--------------|:----------|:---------------------------------------|
| `/`           | Dashboard | 库存概览卡片、最近进货/变动列表、@ant-design/charts 图表 |
| `/products`   | Products  | 商品列表 + 关键词搜索 + 状态筛选 + 新增/编辑弹窗 + 停用     |
| `/suppliers`  | Suppliers | 供货商列表 + 新增/编辑弹窗 + 停止合作                 |
| `/inventory`  | Inventory | 库存列表 + 关键词搜索 + 调价弹窗 + 上架扣减弹窗           |
| `/purchases`  | Purchases | 进货记录列表 + 日期范围筛选 + 录入进货单弹窗              |
| `/stock_logs` | StockLogs | 库存流水列表 + 按商品/类型/时间筛选                   |

### 移动端页面 (`pages/mobile/`)

| 路由              | 页面        | 功能描述                           |
|:----------------|:----------|:-------------------------------|
| `/m`            | Dashboard | 库存概览卡片、最近进货列表、状态标签色块           |
| `/m/products`   | Products  | 商品卡片列表 + 搜索 + 新增/编辑浮层 + 停用     |
| `/m/suppliers`  | Suppliers | 供货商列表 + 新增/编辑浮层 + 停止合作         |
| `/m/inventory`  | Inventory | 库存卡片列表 + 搜索 + 调价弹窗 + 上架扣减弹窗    |
| `/m/purchases`  | Purchases | 进货记录列表 + 日期筛选 + 录入进货单浮层        |
| `/m/stock_logs` | StockLogs | 库存流水列表 + 按商品/类型/时间筛选，通过库存页标签进入 |

## 构建配置

### Vite (`vite.config.ts`)

- **Tailwind 插件**：`@tailwindcss/vite`
- **路径别名**：`@` → `src/`
- **开发代理**：`/api` → `http://localhost:8080`（不 rewrite，后端已有 `/api` 前缀）
- **端口**：5173

### TypeScript (`tsconfig.app.json`)

- 目标：ES2023，JSX：react-jsx
- 模块解析：bundler
- 路径别名：`@/*` → `./src/*`
- 严格模式：`noUnusedLocals`、`noUnusedParameters`、`noFallthroughCasesInSwitch`

## 开发约定

- 组件命名 PascalCase，API 函数 camelCase
- 页面分为 `desktop/` 和 `mobile/` 两个目录，同名页面各实现一套 UI
- 共享的业务逻辑（类型、Store、API、Hooks）在 `stores/`、`api/`、`hooks/`、`types/` 中跨端复用
- 共享的展示常量放在 `components/shared/constants.ts`
- 日期统一用 `dayjs`，格式 `YYYY-MM-DD`
- 错误处理由 API 层拦截器统一完成，各端布局通过 `setErrorHandler` 注入
- 表单校验用各端 Form 内置规则（antd `Form.Item` rules / antd-mobile `Form` rules）
- 金额展示保留 2 位小数
- 危险操作（停用/扣减）需二次确认（桌面端 `Modal.confirm`，移动端 `Dialog.confirm`）

## Go Embed 集成

`web` 包同时作为 Go package，通过 build tag 提供两种编译模式：

| 文件             | Build Tag | 说明                                           |
|:---------------|:----------|:---------------------------------------------|
| `embed.go`     | `embed`   | 嵌入 `dist/` 目录，注册 `NoRoute` 静态文件服务 + SPA 路由回退 |
| `embed_dev.go` | `!embed`  | 空实现，开发时前端由 Vite dev server 独立提供              |

**生产构建流程**：

```bash
cd web && npm run build    # 1. 前端构建，产物输出到 web/dist/
cd ..
go build -tags embed -o producthub cmd/api/main.go   # 2. 嵌入前端编译
```

**SPA 路由回退逻辑**：`r.NoRoute()` 先尝试作为静态文件提供，找不到则返回 `index.html`，由前端 React Router 接管路由。`/api`
和 `/swagger` 路由在 `NoRoute` 之前注册，不会受影响。
