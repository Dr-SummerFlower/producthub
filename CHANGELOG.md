# Changelog

## 1.0.0 (2026-06-16)


### Features

* **cmd:** 添加服务启动入口与前端 embed 机制 ([3344fb3](https://github.com/Dr-SummerFlower/producthub/commit/3344fb3a3e7876c0debac824687507be4961b8ae))
* **config:** 添加应用配置管理模块 ([5bb4683](https://github.com/Dr-SummerFlower/producthub/commit/5bb4683f9fee591bf124a9436d29ce785579516d))
* **handler:** 添加 HTTP 请求处理层 ([f1d7d1d](https://github.com/Dr-SummerFlower/producthub/commit/f1d7d1d5c4d8b5afa3cf3fb3941496afe503fc9d))
* **logger:** 添加 ANSI 颜色日志输出模块 ([2207e4f](https://github.com/Dr-SummerFlower/producthub/commit/2207e4fe5ceb4a4bd3eb0a26a4a80eb52b0a29b8))
* **middleware:** 添加请求日志与 Panic 恢复中间件 ([979137b](https://github.com/Dr-SummerFlower/producthub/commit/979137b4da9732e91d3edb7d801c6d44773ce690))
* **model:** 添加数据模型定义 ([be9a732](https://github.com/Dr-SummerFlower/producthub/commit/be9a7329c531a851995b2637844e3d90e32ff733))
* **repository:** 添加数据访问层 ([764c7a6](https://github.com/Dr-SummerFlower/producthub/commit/764c7a6fc0491e1bd3c7508bc9d4829e9f783965))
* **service:** 添加核心业务逻辑层 ([c34d6b8](https://github.com/Dr-SummerFlower/producthub/commit/c34d6b887b85d6013df1ec62b8cd08c46d88dfd5))
* **web:** 初始化 React 18 前端项目 ([bf815ef](https://github.com/Dr-SummerFlower/producthub/commit/bf815efd992b7c7039c7b797f67bb965b261289c))

## 1.0.0 (2026-06-15)


### Features

* **cmd:** 添加服务启动入口 ([9d9f36d](https://github.com/Dr-SummerFlower/producthub/commit/9d9f36d995dde045b6ce1064cf4472cc96af2014))
* **config:** 添加配置管理模块 ([5194e43](https://github.com/Dr-SummerFlower/producthub/commit/5194e43c1d4440c7ff350098df6b318277a056d5))
* **docs:** 添加 Swagger API 文档 ([fc79010](https://github.com/Dr-SummerFlower/producthub/commit/fc79010e40179c25741d852875763a5fc3e73d30))
* **handler:** 完善库存业务接口与数据模型 ([2803aec](https://github.com/Dr-SummerFlower/producthub/commit/2803aec4c76e707bc532f96c3254acc905c02247))
* **handler:** 添加 HTTP 请求处理层 ([cb5f5a9](https://github.com/Dr-SummerFlower/producthub/commit/cb5f5a9f1a65db996bfd079a41373e7eaca39e39))
* **logger:** 增强日志模块文档与功能说明 ([b83d372](https://github.com/Dr-SummerFlower/producthub/commit/b83d372feab2c125d9d0f45e6eee7fe0f3deef81))
* **middleware:** 添加日志与恢复中间件 ([91b667e](https://github.com/Dr-SummerFlower/producthub/commit/91b667e902329d531dda34f9f969363713c34f61))
* **model:** 添加数据模型定义 ([6a88ab0](https://github.com/Dr-SummerFlower/producthub/commit/6a88ab0d6470bb72365d326d94aa8126266a8a58))
* **repository:** 添加数据访问层 ([930d2d5](https://github.com/Dr-SummerFlower/producthub/commit/930d2d5799e60661f2de2cc99dc59bd0b8fc9296))
* **service:** 添加业务逻辑层 ([3a15cfe](https://github.com/Dr-SummerFlower/producthub/commit/3a15cfefd433c9434d417a2ae34bbc9aecaf6ebb))
* **web:** 初始化前端项目 ([12a4511](https://github.com/Dr-SummerFlower/producthub/commit/12a4511cd0081e021c96b1797f5da5bef39d1394))


### Bug Fixes

* **ci:** 使用 RELEASE_TOKEN 替换 GITHUB_TOKEN 以支持跨 workflow 触发 ([3f74e10](https://github.com/Dr-SummerFlower/producthub/commit/3f74e105d0b4308e6afa4cbf58f4b5d97b90ed23))
* **ci:** 修正 release-please 基准版本为 0.0.0 以生成正确的首次发布版本号 ([8d9ffc1](https://github.com/Dr-SummerFlower/producthub/commit/8d9ffc1235ffd3ce1cbbc84e95e89c65dfc863f1))
* **ci:** 升级 release-please-action 至 v5 以支持 Node.js 24 ([d03fb40](https://github.com/Dr-SummerFlower/producthub/commit/d03fb40f03fd7c423fec89f3e85c5a18aab4f8ae))
