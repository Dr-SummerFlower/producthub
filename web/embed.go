//go:build embed

package web

import (
	"embed"
	"io/fs"
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"
)

//go:embed all:dist
var distFS embed.FS

// Register 注册前端静态文件路由。
//
// 使用 embed.FS 嵌入 web/dist 构建产物，通过 gin.NoRoute 实现 SPA 回退：
// - 静态文件（js/css/图片等）正常返回
// - 非文件请求（如浏览器直接访问 /products）返回 index.html，由前端路由接管
//
// 注意：/api 和 /swagger 路由已在 Register 调用前注册，不会进入 NoRoute。
func Register(r *gin.Engine) {
	sub, err := fs.Sub(distFS, "dist")
	if err != nil {
		panic("web: failed to open embedded dist: " + err.Error())
	}
	fileServer := http.FileServer(http.FS(sub))

	indexHTML, err := fs.ReadFile(sub, "index.html")
	if err != nil {
		panic("web: failed to read embedded index.html: " + err.Error())
	}

	r.NoRoute(func(c *gin.Context) {
		path := c.Request.URL.Path

		// 尝试作为静态文件提供
		if path != "/" {
			if f, err := sub.Open(strings.TrimPrefix(path, "/")); err == nil {
				f.Close()
				fileServer.ServeHTTP(c.Writer, c.Request)
				return
			}
		}

		// 非文件请求 → 返回 index.html（SPA 客户端路由）
		c.Data(http.StatusOK, "text/html; charset=utf-8", indexHTML)
	})
}
