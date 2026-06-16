//go:build !embed

package web

import "github.com/gin-gonic/gin"

// Register 在开发模式下不注册前端静态文件路由。
//
// 开发时前端通过 Vite dev server（:5173）提供，
// 使用 -tags embed 编译时将嵌入 web/dist 构建产物。
func Register(r *gin.Engine) {
	// 开发模式：前端由 Vite dev server 独立提供服务，无需嵌入。
}
