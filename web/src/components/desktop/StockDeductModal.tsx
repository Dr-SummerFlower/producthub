import {useEffect} from 'react';
import {Form, Input, InputNumber, DatePicker, Modal} from 'antd';
import type {InventoryWithProduct, DeductBody} from '@/types';
import dayjs from 'dayjs';

interface StockDeductModalProps {
    open: boolean;
    record: InventoryWithProduct | null;
    loading: boolean;
    onCancel: () => void;
    onSubmit: (productId: number, data: DeductBody) => Promise<void>;
}

export default function StockDeductModal({
                                             open,
                                             record,
                                             loading,
                                             onCancel,
                                             onSubmit,
                                         }: StockDeductModalProps) {
    const [form] = Form.useForm();

    useEffect(() => {
        if (open) {
            form.resetFields();
            form.setFieldsValue({
                deduct_date: dayjs(),
            });
        }
    }, [open, form]);

    const handleOk = async () => {
        if (!record) return;
        try {
            const values = await form.validateFields();
            const body: DeductBody = {
                quantity: values.quantity,
                deduct_date: values.deduct_date.format('YYYY-MM-DD'),
                operator: values.operator || '',
                remark: values.remark || '',
            };
            await onSubmit(record.product_id, body);
        } catch {
            // validation or submit error
        }
    };

    return (
        <Modal
            title={`上架扣减 - ${record?.name ?? ''}`}
            open={open}
            onOk={handleOk}
            onCancel={onCancel}
            confirmLoading={loading}
            destroyOnHidden
            width={460}
        >
            <div style={{marginBottom: 16, color: 'rgba(0,0,0,0.45)', fontSize: 13}}>
                当前库存：<span style={{color: '#1677ff', fontWeight: 600}}>{record?.stock_qty}</span>{' '}
                {record?.min_unit}
            </div>
            <Form form={form} layout="vertical" autoComplete="off">
                <Form.Item
                    name="quantity"
                    label="扣减数量"
                    rules={[{required: true, message: '请输入扣减数量'}]}
                >
                    <InputNumber min={0.01} precision={2} style={{width: '100%'}} placeholder="扣减数量"/>
                </Form.Item>
                <Form.Item
                    name="deduct_date"
                    label="扣减日期"
                    rules={[{required: true, message: '请选择扣减日期'}]}
                >
                    <DatePicker style={{width: '100%'}}/>
                </Form.Item>
                <Form.Item name="operator" label="操作人">
                    <Input placeholder="操作人姓名"/>
                </Form.Item>
                <Form.Item name="remark" label="备注">
                    <Input.TextArea placeholder="批次、货架位置等" rows={2}/>
                </Form.Item>
            </Form>
        </Modal>
    );
}
