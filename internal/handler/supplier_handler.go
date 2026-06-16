package handler

import (
	"net/http"

	"github.com/Dr-SummerFlower/producthub/internal/service"
	"github.com/gin-gonic/gin"
)

// CreateSupplierBody 为创建供货商接口的请求体。
type CreateSupplierBody struct {
	// Name 为供货商名称。
	Name string `json:"name" binding:"required"`
	// ContactPerson 为联系人。
	ContactPerson string `json:"contact_person"`
	// Phone 为联系电话。
	Phone string `json:"phone"`
	// Address 为地址。
	Address string `json:"address"`
}

// createSupplier 创建供货商。
//
// POST /suppliers
// @Summary 创建供货商
// @Description 创建新的供货商信息
// @Tags 供货商管理
// @Accept json
// @Produce json
// @Param body body CreateSupplierBody true "供货商信息"
// @Success 201 {object} model.Supplier "创建成功，返回供货商信息"
// @Failure 400 {object} handler.ErrorResponse "请求参数错误"
// @Failure 409 {object} handler.ErrorResponse "供货商名称已存在"
// @Failure 500 {object} handler.ErrorResponse "服务器内部错误"
// @Router /suppliers [post]
func (h *Handler) createSupplier(c *gin.Context) {
	var body CreateSupplierBody
	if err := c.ShouldBindJSON(&body); err != nil {
		writeError(c, service.ErrInvalidArgument)
		return
	}

	sup, err := h.services.Suppliers.Create(c.Request.Context(), service.CreateSupplierRequest{
		Name:          body.Name,
		ContactPerson: body.ContactPerson,
		Phone:         body.Phone,
		Address:       body.Address,
	})
	if err != nil {
		writeError(c, err)
		return
	}
	c.JSON(http.StatusCreated, sup)
}

// UpdateSupplierBody 为更新供货商接口的请求体。
type UpdateSupplierBody struct {
	// Name 为供货商名称。
	Name string `json:"name" binding:"required"`
	// ContactPerson 为联系人。
	ContactPerson string `json:"contact_person"`
	// Phone 为联系电话。
	Phone string `json:"phone"`
	// Address 为地址。
	Address string `json:"address"`
	// Status 为供货商状态：1 合作中，0 停止合作。
	Status int8 `json:"status"`
}

// updateSupplier 更新供货商信息。
//
// PUT /suppliers/:id
// @Summary 更新供货商信息
// @Description 更新指定供货商的详细信息
// @Tags 供货商管理
// @Accept json
// @Produce json
// @Param id path int true "供货商ID"
// @Param body body UpdateSupplierBody true "供货商更新信息"
// @Success 204 "更新成功"
// @Failure 400 {object} handler.ErrorResponse "请求参数错误"
// @Failure 404 {object} handler.ErrorResponse "供货商不存在"
// @Failure 500 {object} handler.ErrorResponse "服务器内部错误"
// @Router /suppliers/{id} [put]
func (h *Handler) updateSupplier(c *gin.Context) {
	id, err := parseUintParam(c, "id")
	if err != nil {
		writeError(c, err)
		return
	}

	var body UpdateSupplierBody
	if err := c.ShouldBindJSON(&body); err != nil {
		writeError(c, service.ErrInvalidArgument)
		return
	}

	if err := h.services.Suppliers.Update(c.Request.Context(), service.UpdateSupplierRequest{
		ID:            id,
		Name:          body.Name,
		ContactPerson: body.ContactPerson,
		Phone:         body.Phone,
		Address:       body.Address,
		Status:        body.Status,
	}); err != nil {
		writeError(c, err)
		return
	}
	c.Status(http.StatusNoContent)
}

// getSupplier 获取指定供货商详情。
//
// GET /suppliers/:id
// @Summary 获取供货商详情
// @Description 根据供货商ID获取供货商的详细信息
// @Tags 供货商管理
// @Accept json
// @Produce json
// @Param id path int true "供货商ID"
// @Success 200 {object} model.Supplier "获取成功"
// @Failure 400 {object} handler.ErrorResponse "请求参数错误"
// @Failure 404 {object} handler.ErrorResponse "供货商不存在"
// @Failure 500 {object} handler.ErrorResponse "服务器内部错误"
// @Router /suppliers/{id} [get]
func (h *Handler) getSupplier(c *gin.Context) {
	id, err := parseUintParam(c, "id")
	if err != nil {
		writeError(c, err)
		return
	}

	sup, err := h.services.Suppliers.GetByID(c.Request.Context(), id)
	if err != nil {
		writeError(c, err)
		return
	}
	c.JSON(http.StatusOK, sup)
}

// listSuppliers 获取供货商列表。
//
// GET /suppliers?include_disabled=1
// @Summary 获取供货商列表
// @Description 获取供货商列表，支持包含停用供货商选项
// @Tags 供货商管理
// @Accept json
// @Produce json
// @Param include_disabled query boolean false "是否包含停用供货商" default(false)
// @Success 200 {array} model.Supplier "获取成功"
// @Failure 500 {object} handler.ErrorResponse "服务器内部错误"
// @Router /suppliers [get]
func (h *Handler) listSuppliers(c *gin.Context) {
	includeDisabled := c.Query("include_disabled") == "1"
	items, err := h.services.Suppliers.List(c.Request.Context(), includeDisabled)
	if err != nil {
		writeError(c, err)
		return
	}
	c.JSON(http.StatusOK, items)
}
