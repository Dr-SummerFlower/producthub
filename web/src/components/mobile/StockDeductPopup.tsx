import {useEffect, useState} from 'react';
import {Popup, Form, Input, TextArea, Stepper, Button, Space, DatePicker} from 'antd-mobile';
import type {InventoryWithProduct, DeductBody} from '@/types';
import dayjs from 'dayjs';

interface StockDeductPopupProps {
    open: boolean;
    record: InventoryWithProduct | null;
    loading: boolean;
    onCancel: () => void;
    onSubmit: (productId: number, data: DeductBody) => Promise<void>;
}

export default function StockDeductPopup({
                                             open,
                                             record,
                                             loading,
                                             onCancel,
                                             onSubmit,
                                         }: StockDeductPopupProps) {
    const [form] = Form.useForm();
    const [datePickerVisible, setDatePickerVisible] = useState(false);

    useEffect(() => {
        if (open) {
            form.resetFields();
            form.setFieldsValue({
                deduct_date: dayjs().format('YYYY-MM-DD'),
            });
        }
    }, [open, form]);

    const handleSubmit = async () => {
        if (!record) return;
        try {
            const values = await form.validateFields();
            const body: DeductBody = {
                quantity: values.quantity,
                deduct_date: values.deduct_date,
                operator: values.operator || '',
                remark: values.remark || '',
            };
            await onSubmit(record.product_id, body);
        } catch {
            // validation error
        }
    };

    return (
        <Popup
            visible={open}
            onMaskClick={onCancel}
            position="bottom"
            bodyStyle={{borderTopLeftRadius: 12, borderTopRightRadius: 12}}
        >
            <div style={{padding: '16px 16px 0'}}>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16}}>
          <span style={{fontSize: 18, fontWeight: 600}}>
            上架扣减 - {record?.name ?? ''}
          </span>
                    <Space>
                        <Button size="small" onClick={onCancel}>取消</Button>
                        <Button size="small" color="primary" loading={loading} onClick={handleSubmit}>
                            确定
                        </Button>
                    </Space>
                </div>
                <div style={{marginBottom: 12, color: 'rgba(0,0,0,0.45)', fontSize: 13}}>
                    当前库存：
                    <span style={{color: '#1677ff', fontWeight: 600}}>{record?.stock_qty}</span>{' '}
                    {record?.min_unit}
                </div>
                <Form form={form} layout="vertical" footer={null}>
                    <Form.Item
                        name="quantity"
                        label="扣减数量"
                        rules={[{required: true, message: '请输入扣减数量'}]}
                    >
                        <Stepper min={0} step={1} digits={2}/>
                    </Form.Item>
                    <Form.Item
                        name="deduct_date"
                        label="扣减日期"
                        rules={[{required: true, message: '请选择扣减日期'}]}
                        trigger="onConfirm"
                        onClick={() => setDatePickerVisible(true)}
                    >
                        <Input placeholder="点击选择日期" readOnly/>
                    </Form.Item>
                    <DatePicker
                        visible={datePickerVisible}
                        onClose={() => setDatePickerVisible(false)}
                        onConfirm={(val) => {
                            form.setFieldValue('deduct_date', dayjs(val).format('YYYY-MM-DD'));
                            setDatePickerVisible(false);
                        }}
                    />
                    <Form.Item name="operator" label="操作人">
                        <Input placeholder="操作人姓名"/>
                    </Form.Item>
                    <Form.Item name="remark" label="备注">
                        <TextArea placeholder="批次、货架位置等" rows={2}/>
                    </Form.Item>
                </Form>
            </div>
        </Popup>
    );
}
