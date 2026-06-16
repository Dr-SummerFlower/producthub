import {useEffect} from 'react';
import {Popup, Form, Stepper, Button, Space} from 'antd-mobile';
import type {InventoryWithProduct} from '@/types';

interface PriceAdjustPopupProps {
    open: boolean;
    record: InventoryWithProduct | null;
    loading: boolean;
    onCancel: () => void;
    onSubmit: (productId: number, data: { sell_price?: number; cost_price?: number }) => Promise<void>;
}

export default function PriceAdjustPopup({
                                             open,
                                             record,
                                             loading,
                                             onCancel,
                                             onSubmit,
                                         }: PriceAdjustPopupProps) {
    const [form] = Form.useForm();

    useEffect(() => {
        if (open && record) {
            form.setFieldsValue({
                sell_price: record.sell_price,
                cost_price: record.cost_price,
            });
        }
    }, [open, record, form]);

    const handleSubmit = async () => {
        if (!record) return;
        try {
            const values = await form.validateFields();
            const data: { sell_price?: number; cost_price?: number } = {};
            if (values.sell_price !== undefined && values.sell_price !== record.sell_price) {
                data.sell_price = values.sell_price;
            }
            if (values.cost_price !== undefined && values.cost_price !== record.cost_price) {
                data.cost_price = values.cost_price;
            }
            if (Object.keys(data).length === 0) {
                onCancel();
                return;
            }
            await onSubmit(record.product_id, data);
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
            调价 - {record?.name ?? ''}
          </span>
                    <Space>
                        <Button size="small" onClick={onCancel}>取消</Button>
                        <Button size="small" color="primary" loading={loading} onClick={handleSubmit}>
                            确定
                        </Button>
                    </Space>
                </div>
                <Form form={form} layout="vertical" footer={null}>
                    <Form.Item
                        name="sell_price"
                        label="销售单价"
                        rules={[{required: true, message: '请输入销售单价'}]}
                    >
                        <Stepper min={0} step={0.01} digits={2}/>
                    </Form.Item>
                    <Form.Item name="cost_price" label="成本参考价">
                        <Stepper min={0} step={0.01} digits={2}/>
                    </Form.Item>
                </Form>
            </div>
        </Popup>
    );
}
