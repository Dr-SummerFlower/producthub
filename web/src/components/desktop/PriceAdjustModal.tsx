import {useEffect} from 'react';
import {Form, InputNumber, Modal} from 'antd';
import type {InventoryWithProduct} from '@/types';

interface PriceAdjustModalProps {
    open: boolean;
    record: InventoryWithProduct | null;
    loading: boolean;
    onCancel: () => void;
    onSubmit: (productId: number, data: { sell_price?: number; cost_price?: number }) => Promise<void>;
}

export default function PriceAdjustModal({
                                             open,
                                             record,
                                             loading,
                                             onCancel,
                                             onSubmit,
                                         }: PriceAdjustModalProps) {
    const [form] = Form.useForm();

    useEffect(() => {
        if (open && record) {
            form.setFieldsValue({
                sell_price: record.sell_price,
                cost_price: record.cost_price,
            });
        }
    }, [open, record, form]);

    const handleOk = async () => {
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
            // validation or submit error
        }
    };

    return (
        <Modal
            title={`调价 - ${record?.name ?? ''}`}
            open={open}
            onOk={handleOk}
            onCancel={onCancel}
            confirmLoading={loading}
            destroyOnHidden
            width={420}
        >
            <Form form={form} layout="vertical" autoComplete="off">
                <Form.Item
                    name="sell_price"
                    label="销售单价"
                    rules={[{required: true, message: '请输入销售单价'}]}
                >
                    <InputNumber min={0} precision={2} prefix="¥" style={{width: '100%'}}/>
                </Form.Item>
                <Form.Item name="cost_price" label="成本参考价">
                    <InputNumber min={0} precision={2} prefix="¥" style={{width: '100%'}}/>
                </Form.Item>
            </Form>
        </Modal>
    );
}
