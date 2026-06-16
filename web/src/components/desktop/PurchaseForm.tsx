import {useEffect, useState} from 'react';
import {DatePicker, Form, Input, InputNumber, Modal, Select} from 'antd';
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

export default function PurchaseForm({
                                         open,
                                         loading,
                                         onCancel,
                                         onSubmit,
                                     }: PurchaseFormProps) {
    const [form] = Form.useForm();
    const [products, setProducts] = useState<Product[]>([]);
    const [suppliers, setSuppliers] = useState<Supplier[]>([]);

    useEffect(() => {
        if (open) {
            form.resetFields();
            form.setFieldsValue({purchase_date: dayjs()});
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

    const handleOk = async () => {
        try {
            const values = await form.validateFields();
            const body: CreatePurchaseBody = {
                order_no: values.order_no,
                product_id: values.product_id,
                supplier_id: values.supplier_id,
                purchase_date: values.purchase_date.format('YYYY-MM-DD'),
                production_date: values.production_date?.format('YYYY-MM-DD') || null,
                expire_date: values.expire_date?.format('YYYY-MM-DD') || null,
                unit: values.unit,
                quantity: values.quantity,
                unit_price: values.unit_price,
                total_amount: values.total_amount || values.quantity * values.unit_price,
                remark: values.remark || '',
                operator: values.operator || '',
            };
            await onSubmit(body);
        } catch {
            // validation or submit error
        }
    };

    return (
        <Modal
            title="录入进货单"
            open={open}
            onOk={handleOk}
            onCancel={onCancel}
            confirmLoading={loading}
            destroyOnHidden
            width={640}
        >
            <Form form={form} layout="vertical" autoComplete="off">
                <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px'}}>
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
                    >
                        <DatePicker style={{width: '100%'}}/>
                    </Form.Item>
                    <Form.Item
                        name="product_id"
                        label="商品"
                        rules={[{required: true, message: '请选择商品'}]}
                    >
                        <Select
                            showSearch
                            optionFilterProp="label"
                            placeholder="选择商品"
                            options={products.map((p) => ({
                                value: p.id,
                                label: `${p.name} (${p.spec})`,
                            }))}
                        />
                    </Form.Item>
                    <Form.Item
                        name="supplier_id"
                        label="供货商"
                        rules={[{required: true, message: '请选择供货商'}]}
                    >
                        <Select
                            showSearch
                            optionFilterProp="label"
                            placeholder="选择供货商"
                            options={suppliers.map((s) => ({
                                value: s.id,
                                label: s.name,
                            }))}
                        />
                    </Form.Item>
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
                        <InputNumber
                            min={0.01}
                            precision={2}
                            style={{width: '100%'}}
                            onChange={handleQuantityChange}
                        />
                    </Form.Item>
                    <Form.Item
                        name="unit_price"
                        label="单价"
                        rules={[{required: true, message: '请输入单价'}]}
                    >
                        <InputNumber
                            min={0}
                            precision={2}
                            prefix="¥"
                            style={{width: '100%'}}
                            onChange={handleQuantityChange}
                        />
                    </Form.Item>
                    <Form.Item name="total_amount" label="总金额">
                        <InputNumber
                            min={0}
                            precision={2}
                            prefix="¥"
                            style={{width: '100%'}}
                            disabled
                        />
                    </Form.Item>
                    <Form.Item name="production_date" label="生产日期">
                        <DatePicker style={{width: '100%'}}/>
                    </Form.Item>
                    <Form.Item name="expire_date" label="过期日期">
                        <DatePicker style={{width: '100%'}}/>
                    </Form.Item>
                </div>
                <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px'}}>
                    <Form.Item name="operator" label="操作人">
                        <Input placeholder="操作人姓名"/>
                    </Form.Item>
                    <Form.Item name="remark" label="备注">
                        <Input placeholder="备注信息"/>
                    </Form.Item>
                </div>
            </Form>
        </Modal>
    );
}
