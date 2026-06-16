export interface Product {
    id: number;
    name: string;
    spec: string;
    min_unit: string;
    large_unit: string | null;
    conversion_rate: number;
    shelf_life_days: number;
    alert_threshold: number;
    status: number;
    create_time: string;
}

export interface InventoryWithProduct {
    product_id: number;
    name: string;
    spec: string;
    min_unit: string;
    large_unit: string | null;
    conversion_rate: number;
    shelf_life_days: number;
    alert_threshold: number;
    status: number;
    stock_qty: number;
    cost_price: number;
    sell_price: number;
    last_purchase_time: string | null;
    update_time: string;
}

export interface Supplier {
    id: number;
    name: string;
    contact_person: string;
    phone: string;
    address: string;
    status: number;
}

export interface PurchaseOrder {
    id: number;
    order_no: string;
    product_id: number;
    supplier_id: number;
    purchase_date: string;
    production_date: string | null;
    expire_date: string | null;
    unit: string;
    quantity: number;
    unit_price: number;
    total_amount: number;
    remark: string;
    create_time: string;
}

export interface ProductInventory {
    product_id: number;
    stock_qty: number;
    cost_price: number;
    sell_price: number;
    last_purchase_time: string | null;
    update_time: string;
}

export interface StockDeductionResult {
    deduction_id: number;
    before_qty: number;
    after_qty: number;
}

export interface PurchaseCreateResult {
    purchase_order_id: number;
    before_qty: number;
    after_qty: number;
    new_cost_price: number;
}

export interface StockLog {
    id: number;
    product_id: number;
    purchase_order_id: number | null;
    change_qty: number;
    before_qty: number;
    after_qty: number;
    type: 'purchase_in' | 'shelf_out' | 'sale_out';
    related_no: string;
    operator: string;
    create_time: string;
}

export interface ApiError {
    error: string;
}

export interface CreateProductBody {
    name: string;
    spec: string;
    min_unit: string;
    large_unit?: string | null;
    conversion_rate?: number;
    shelf_life_days?: number;
    alert_threshold?: number;
}

export interface UpdateProductBody extends CreateProductBody {
    status: number;
}

export interface CreateSupplierBody {
    name: string;
    contact_person?: string;
    phone?: string;
    address?: string;
}

export interface UpdateSupplierBody extends CreateSupplierBody {
    status: number;
}

export interface UpdatePriceBody {
    sell_price?: number;
    cost_price?: number;
}

export interface DeductBody {
    quantity: number;
    deduct_date: string;
    operator?: string;
    remark?: string;
}

export interface CreatePurchaseBody {
    order_no: string;
    product_id: number;
    supplier_id: number;
    purchase_date: string;
    production_date?: string | null;
    expire_date?: string | null;
    unit: string;
    quantity: number;
    unit_price: number;
    total_amount?: number;
    remark?: string;
    operator?: string;
}

export interface StockLogQuery {
    product_id?: number;
    type?: string;
    start_time?: string;
    end_time?: string;
}
