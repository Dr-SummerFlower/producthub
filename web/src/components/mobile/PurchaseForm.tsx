import {useEffect, useState} from 'react';
import {Popup, Form, Input, Stepper, Button, Space, Picker, DatePicker} from 'antd-mobile';
import type {Product, Supplier, CreatePurchaseBody} from '@/types';
import {productsApi} from '@/api/products';
import {suppliersApi} from '@/api/suppliers';
import dayjs from 'dayjs';

interface PurchaseFormProps {
    open: boolean;
    loading: boolean;
    onCancel: () => void;
    onSubmit: (data: CreatePurchaseBody) => Promise<void>;
}

export default function MobilePurchaseForm({
                                               open,
                                               loading,
                                               onCancel,
                                               onSubmit,
                                           }: PurchaseFormProps) {
    const [form] = Form.useForm();
    const watchedProductId = Form.useWatch('product_id', form);
    const watchedSupplierId = Form.useWatch('supplier_id', form);
    const [products, setProducts] = useState<Product[]>([]);
    const [suppliers, setSuppliers] = useState<Supplier[]>([]);
    const [productPickerVisible, setProductPickerVisible] = useState(false);
    const [supplierPickerVisible, setSupplierPickerVisible] = useState(false);
    const [purchaseDatePickerVisible, setPurchaseDatePickerVisible] = useState(false);
    const [productionDatePickerVisible, setProductionDatePickerVisible] = useState(false);
    const [expireDatePickerVisible, setExpireDatePickerVisible] = useState(false);

    useEffect(() => {
        if (open) {
            form.resetFields();
            form.setFieldsValue({purchase_date: dayjs().format('YYYY-MM-DD')});
            productsApi.list().then(setProducts).catch(() => {
            });
            suppliersApi.list().then(setSuppliers).catch(() => {
            });
        }
    }, [open, form]);

    const handleQuantityChange = () => {
        const qty = form.getFieldValue('quantity') || 0;
        const price = form.getFieldValue('unit_price') || 0;
        form.setFieldsValue({total_amount: +(qty * price).toFixed(2)});
    };

    const handleSubmit = async () => {
        try {
            const values = await form.validateFields();
            const body: CreatePurchaseBody = {
                order_no: values.order_no,
                product_id: Number(values.product_id),
                supplier_id: Number(values.supplier_id),
                purchase_date: values.purchase_date,
                production_date: values.production_date || null,
                expire_date: values.expire_date || null,
                unit: values.unit,
                quantity: values.quantity,
                unit_price: values.unit_price,
                total_amount: values.total_amount || values.quantity * values.unit_price,
                remark: values.remark || '',
                operator: values.operator || '',
            };
            await onSubmit(body);
        } catch {
            // validation error
        }
    };

    const productColumns = [
        products.map((p) => ({label: `${p.name} (${p.spec})`, value: String(p.id)})),
    ];

    const supplierColumns = [
        suppliers.map((s) => ({label: s.name, value: String(s.id)})),
    ];

    const getProductName = (id: string) => {
        const p = products.find((item) => String(item.id) === id);
        return p ? `${p.name} (${p.spec})` : '';
    };

    const getSupplierName = (id: string) => {
        const s = suppliers.find((item) => String(item.id) === id);
        return s ? s.name : '';
    };

    return (
        <Popup
            visible={open}
            onMaskClick={onCancel}
            position="bottom"
            bodyStyle={{borderTopLeftRadius: 12, borderTopRightRadius: 12, maxHeight: '90vh', overflow: 'auto'}}
        >
            <div style={{padding: '16px 16px 0'}}>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16}}>
                    <span style={{fontSize: 18, fontWeight: 600}}>录入进货单</span>
                    <Space>
                        <Button size="small" onClick={onCancel}>取消</Button>
                        <Button size="small" color="primary" loading={loading} onClick={handleSubmit}>
                            确定
                        </Button>
                    </Space>
                </div>
                <Form form={form} layout="vertical" footer={null}>
                    <Form.Item
                        name="order_no"
                        label="进货单号"
                        rules={[{required: true, message: '请输入进货单号'}]}
                    >
                        <Input placeholder="唯一单号"/>
                    </Form.Item>
                    <Form.Item
                        name="purchase_date"
                        label="进货日期"
                        rules={[{required: true, message: '请选择进货日期'}]}
                        trigger="onConfirm"
                        onClick={() => setPurchaseDatePickerVisible(true)}
                    >
                        <Input placeholder="点击选择日期" readOnly/>
                    </Form.Item>
                    <DatePicker
                        visible={purchaseDatePickerVisible}
                        onClose={() => setPurchaseDatePickerVisible(false)}
                        onConfirm={(val) => {
                            form.setFieldValue('purchase_date', dayjs(val).format('YYYY-MM-DD'));
                            setPurchaseDatePickerVisible(false);
                        }}
                    />
                    <Form.Item
                        name="product_id"
                        label="商品"
                        rules={[{required: true, message: '请选择商品'}]}
                        trigger="onConfirm"
                        onClick={() => setProductPickerVisible(true)}
                    >
                        <Input
                            placeholder="点击选择商品"
                            readOnly
                            value={watchedProductId ? getProductName(String(watchedProductId)) : ''}
                        />
                    </Form.Item>
                    <Picker
                        visible={productPickerVisible}
                        onClose={() => setProductPickerVisible(false)}
                        columns={productColumns}
                        onConfirm={(val) => {
                            form.setFieldValue('product_id', val[0]);
                            setProductPickerVisible(false);
                        }}
                    />
                    <Form.Item
                        name="supplier_id"
                        label="供货商"
                        rules={[{required: true, message: '请选择供货商'}]}
                        trigger="onConfirm"
                        onClick={() => setSupplierPickerVisible(true)}
                    >
                        <Input
                            placeholder="点击选择供货商"
                            readOnly
                            value={watchedSupplierId ? getSupplierName(String(watchedSupplierId)) : ''}
                        />
                    </Form.Item>
                    <Picker
                        visible={supplierPickerVisible}
                        onClose={() => setSupplierPickerVisible(false)}
                        columns={supplierColumns}
                        onConfirm={(val) => {
                            form.setFieldValue('supplier_id', val[0]);
                            setSupplierPickerVisible(false);
                        }}
                    />
                    <Form.Item
                        name="unit"
                        label="单位"
                        rules={[{required: true, message: '请输入单位'}]}
                    >
                        <Input placeholder="例如：箱、瓶"/>
                    </Form.Item>
                    <Form.Item
                        name="quantity"
                        label="数量"
                        rules={[{required: true, message: '请输入数量'}]}
                    >
                        <Stepper min={0} step={1} digits={2} onChange={handleQuantityChange}/>
                    </Form.Item>
                    <Form.Item
                        name="unit_price"
                        label="单价"
                        rules={[{required: true, message: '请输入单价'}]}
                    >
                        <Stepper min={0} step={0.01} digits={2} onChange={handleQuantityChange}/>
                    </Form.Item>
                    <Form.Item name="total_amount" label="总金额">
                        <Input placeholder="自动计算" readOnly/>
                    </Form.Item>
                    <Form.Item
                        name="production_date"
                        label="生产日期"
                        trigger="onConfirm"
                        onClick={() => setProductionDatePickerVisible(true)}
                    >
                        <Input placeholder="点击选择日期" readOnly/>
                    </Form.Item>
                    <DatePicker
                        visible={productionDatePickerVisible}
                        onClose={() => setProductionDatePickerVisible(false)}
                        onConfirm={(val) => {
                            form.setFieldValue('production_date', dayjs(val).format('YYYY-MM-DD'));
                            setProductionDatePickerVisible(false);
                        }}
                    />
                    <Form.Item
                        name="expire_date"
                        label="过期日期"
                        trigger="onConfirm"
                        onClick={() => setExpireDatePickerVisible(true)}
                    >
                        <Input placeholder="点击选择日期" readOnly/>
                    </Form.Item>
                    <DatePicker
                        visible={expireDatePickerVisible}
                        onClose={() => setExpireDatePickerVisible(false)}
                        onConfirm={(val) => {
                            form.setFieldValue('expire_date', dayjs(val).format('YYYY-MM-DD'));
                            setExpireDatePickerVisible(false);
                        }}
                    />
                    <Form.Item name="operator" label="操作人">
                        <Input placeholder="操作人姓名"/>
                    </Form.Item>
                    <Form.Item name="remark" label="备注">
                        <Input placeholder="备注信息"/>
                    </Form.Item>
                </Form>
            </div>
        </Popup>
    );
}
