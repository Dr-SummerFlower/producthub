package logger

import (
	"context"
	"fmt"
	"io"
	"log/slog"
	"sync"
)

// ANSI 颜色与样式代码。
const (
	colorReset  = "\033[0m"
	colorBold   = "\033[1m"
	colorGray   = "\033[90m"
	colorRed    = "\033[31m"
	colorGreen  = "\033[32m"
	colorYellow = "\033[33m"
	colorBlue   = "\033[34m"
	colorCyan   = "\033[36m"

	boldGray   = "\033[1;90m"
	boldRed    = "\033[1;31m"
	boldGreen  = "\033[1;32m"
	boldYellow = "\033[1;33m"
	boldBlue   = "\033[1;34m"
	boldCyan   = "\033[1;36m"
)

// Handler 是自定义 slog.Handler，输出格式为：
// [时间戳] [日志等级] [类型] 内容
//
// 当 type 为 "HTTP" 时，内容包含请求方法、路径、状态码、延迟、IP。
// 启用 color 后，日志等级、类型标识及 HTTP 状态码会附加 ANSI 颜色。
type Handler struct {
	w      io.Writer
	level  slog.Level
	color  bool
	attrs  []slog.Attr
	groups []string
	mu     *sync.Mutex
}

// NewHandler 创建自定义日志 Handler。
//
// w 为输出目标（通常为 os.Stdout），level 为最低日志级别，color 控制是否启用颜色。
func NewHandler(w io.Writer, level slog.Level, color bool) *Handler {
	return &Handler{
		w:     w,
		level: level,
		color: color,
		mu:    &sync.Mutex{},
	}
}

// Enabled 判断指定级别的日志是否应该输出。
func (h *Handler) Enabled(_ context.Context, level slog.Level) bool {
	return level >= h.level
}

// Handle 格式化并输出一条日志记录。
func (h *Handler) Handle(_ context.Context, r slog.Record) error {
	lvl := r.Level
	c := h.color
	var buf []byte

	// 时间戳（灰色弱化）
	if c {
		buf = append(buf, colorGray...)
	}
	buf = append(buf, '[')
	buf = append(buf, r.Time.Format("2006-01-02 15:04:05.000")...)
	buf = append(buf, ']')
	if c {
		buf = append(buf, colorReset...)
	}
	buf = append(buf, ' ')

	// 日志等级（加粗 + 颜色）
	if c {
		buf = append(buf, boldColorForLevel(lvl)...)
	}
	buf = append(buf, '[')
	buf = append(buf, levelString(lvl)...)
	buf = append(buf, ']')
	if c {
		buf = append(buf, colorReset...)
	}
	buf = append(buf, ' ')

	// 收集记录中的属性
	logType := "SYSTEM"
	var httpFields []slog.Attr
	var otherFields []slog.Attr

	// 先处理 WithAttrs 预绑定的属性
	for _, attr := range h.attrs {
		if attr.Key == "type" {
			logType = attr.Value.String()
		}
	}

	// 再处理记录中的属性
	r.Attrs(func(a slog.Attr) bool {
		a.Value = a.Value.Resolve()
		if a.Key == "type" {
			logType = a.Value.String()
			return true
		}
		if isHTTPField(a.Key) {
			httpFields = append(httpFields, a)
		} else {
			otherFields = append(otherFields, a)
		}
		return true
	})

	// 类型（加粗 + 颜色）
	if c {
		buf = append(buf, boldColorForLevel(lvl)...)
	}
	buf = append(buf, '[')
	buf = append(buf, logType...)
	buf = append(buf, ']')
	if c {
		buf = append(buf, colorReset...)
	}
	buf = append(buf, ' ')

	// 消息
	buf = append(buf, r.Message...)

	// HTTP 类型：附加请求方法、路径、状态码、延迟、IP
	if logType == "HTTP" {
		method, path, status, latencyMs, ip := extractHTTPFields(httpFields)
		if method != "" {
			buf = append(buf, ' ')
			// 请求方法（按方法着色加粗）
			if c {
				buf = append(buf, colorForMethod(method)...)
			}
			buf = append(buf, method...)
			if c {
				buf = append(buf, colorReset...)
			}
			// 路径（加粗白色）
			buf = append(buf, ' ')
			if c {
				buf = append(buf, colorBold...)
			}
			buf = append(buf, path...)
			if c {
				buf = append(buf, colorReset...)
			}
			// 状态码（加粗 + 颜色）
			buf = append(buf, ' ')
			if c {
				buf = append(buf, boldColorForStatus(status)...)
			}
			buf = append(buf, status...)
			if c {
				buf = append(buf, colorReset...)
			}
			// 延迟（按快慢着色）
			buf = append(buf, ' ')
			if c {
				buf = append(buf, colorForLatency(latencyMs)...)
			}
			buf = append(buf, formatLatencyMs(latencyMs)...)
			if c {
				buf = append(buf, colorReset...)
			}
			// IP（灰色弱化）
			buf = append(buf, ' ')
			if c {
				buf = append(buf, colorGray...)
			}
			buf = append(buf, ip...)
			if c {
				buf = append(buf, colorReset...)
			}
		}
	}

	// 其他字段以 key=value 形式追加
	for _, a := range otherFields {
		buf = append(buf, ' ')
		if c {
			buf = append(buf, colorGray...)
		}
		buf = append(buf, a.Key...)
		buf = append(buf, '=')
		buf = append(buf, a.Value.String()...)
		if c {
			buf = append(buf, colorReset...)
		}
	}

	buf = append(buf, '\n')

	h.mu.Lock()
	defer h.mu.Unlock()
	_, err := h.w.Write(buf)
	return err
}

// WithAttrs 返回一个附加了指定属性的新 Handler。
func (h *Handler) WithAttrs(attrs []slog.Attr) slog.Handler {
	newAttrs := make([]slog.Attr, len(h.attrs)+len(attrs))
	copy(newAttrs, h.attrs)
	copy(newAttrs[len(h.attrs):], attrs)
	return &Handler{
		w:      h.w,
		level:  h.level,
		color:  h.color,
		attrs:  newAttrs,
		groups: h.groups,
		mu:     h.mu,
	}
}

// WithGroup 返回一个附加了指定分组的新 Handler。
func (h *Handler) WithGroup(name string) slog.Handler {
	newGroups := make([]string, len(h.groups)+1)
	copy(newGroups, h.groups)
	newGroups[len(h.groups)] = name
	return &Handler{
		w:      h.w,
		level:  h.level,
		color:  h.color,
		attrs:  h.attrs,
		groups: newGroups,
		mu:     h.mu,
	}
}

// levelString 将 slog.Level 转换为大写字符串。
func levelString(l slog.Level) string {
	switch l {
	case slog.LevelDebug:
		return "DEBUG"
	case slog.LevelInfo:
		return "INFO"
	case slog.LevelWarn:
		return "WARN"
	case slog.LevelError:
		return "ERROR"
	default:
		return l.String()
	}
}

// colorForLevel 返回日志等级对应的 ANSI 颜色代码（用于日志外部调用）。
func colorForLevel(l slog.Level) string {
	switch l {
	case slog.LevelDebug:
		return colorCyan
	case slog.LevelInfo:
		return colorGreen
	case slog.LevelWarn:
		return colorYellow
	case slog.LevelError:
		return colorRed
	default:
		return colorGray
	}
}

// boldColorForLevel 返回日志等级对应的加粗 ANSI 颜色代码。
func boldColorForLevel(l slog.Level) string {
	switch l {
	case slog.LevelDebug:
		return boldCyan
	case slog.LevelInfo:
		return boldGreen
	case slog.LevelWarn:
		return boldYellow
	case slog.LevelError:
		return boldRed
	default:
		return boldGray
	}
}

// colorForMethod 返回 HTTP 方法对应的加粗 ANSI 颜色代码。
func colorForMethod(method string) string {
	switch method {
	case "GET", "HEAD":
		return boldCyan
	case "POST":
		return boldGreen
	case "PUT", "PATCH":
		return boldYellow
	case "DELETE":
		return boldRed
	default:
		return boldGray
	}
}

// boldColorForStatus 返回 HTTP 状态码对应的加粗 ANSI 颜色代码。
func boldColorForStatus(status string) string {
	if len(status) == 0 {
		return boldGray
	}
	switch status[0] {
	case '2':
		return boldGreen
	case '3':
		return boldBlue
	case '4':
		return boldYellow
	case '5':
		return boldRed
	default:
		return boldGray
	}
}

// colorForLatency 根据延迟毫秒数返回 ANSI 颜色代码。
func colorForLatency(msStr string) string {
	var ms float64
	fmt.Sscanf(msStr, "%f", &ms)
	switch {
	case ms < 10:
		return colorGreen
	case ms < 100:
		return colorYellow
	default:
		return colorRed
	}
}

// isHTTPField 判断属性键是否为 HTTP 请求专用字段。
func isHTTPField(key string) bool {
	switch key {
	case "method", "path", "status", "latency_ms", "ip":
		return true
	}
	return false
}

// extractHTTPFields 从属性列表中提取 HTTP 请求字段。
func extractHTTPFields(fields []slog.Attr) (method, path, status, latencyMs, ip string) {
	for _, a := range fields {
		switch a.Key {
		case "method":
			method = a.Value.String()
		case "path":
			path = a.Value.String()
		case "status":
			status = a.Value.String()
		case "latency_ms":
			latencyMs = a.Value.String()
		case "ip":
			ip = a.Value.String()
		}
	}
	return
}

// formatLatencyMs 将毫秒字符串格式化为可读的延迟显示。
func formatLatencyMs(msStr string) string {
	var ms float64
	fmt.Sscanf(msStr, "%f", &ms)
	if ms < 1 {
		return fmt.Sprintf("%.3fms", ms)
	}
	if ms < 1000 {
		return fmt.Sprintf("%.2fms", ms)
	}
	return fmt.Sprintf("%.2fs", ms/1000)
}
