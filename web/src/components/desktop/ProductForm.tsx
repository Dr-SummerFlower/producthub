import {useEffect} from 'react';
import {Form, Input, InputNumber, Modal, Radio, Space} from 'antd';
import type {Product, CreateProductBody} from '@/types';

interface ProductFormProps {
    open: boolean;
    editing: Product | null;
    loading: boolean;
    onCancel: () => void;
    onSubmit: (values: CreateProductBody) => Promise<void>;
}

export default function ProductForm({
                                        open,
                                        editing,
                                        loading,
                                        onCancel,
                                        onSubmit,
                                    }: ProductFormProps) {
    const [form] = Form.useForm();

    const minUnit = Form.useWatch('min_unit', form);
    const largeUnit = Form.useWatch('large_unit', form);
    const conversionRate = Form.useWatch('conversion_rate', form);
    const thresholdUnit = Form.useWatch('threshold_unit', form) || 'min';

    useEffect(() => {
        if (open) {
            if (editing) {
                // 回显：将后端存的最小单位阈值转换为当前选中单位的值
                const rawThreshold = editing.alert_threshold ?? 0;
                const rate = editing.conversion_rate || 1;
                const hasLarge = !!editing.large_unit;

                form.setFieldsValue({
                    name: editing.name,
                    spec: editing.spec,
                    min_unit: editing.min_unit,
                    large_unit: editing.large_unit ?? '',
                    conversion_rate: editing.conversion_rate,
                    shelf_life_days: editing.shelf_life_days,
                    threshold_unit: hasLarge ? 'large' : 'min',
                    alert_threshold:
                        hasLarge && rawThreshold > 0
                            ? rawThreshold / rate
                            : rawThreshold,
                });
            } else {
                form.resetFields();
            }
        }
    }, [open, editing, form]);

    const handleOk = async () => {
        try {
            const values = await form.validateFields();
            const rate = values.conversion_rate || 1;
            const unit = values.threshold_unit || 'min';
            // 提交时统一转换为最小单位存储
            let alertValue = values.alert_threshold ?? 0;
            if (unit === 'large' && alertValue > 0) {
                alertValue = alertValue * rate;
            }
            const body: CreateProductBody = {
                ...values,
                large_unit: values.large_unit || null,
                conversion_rate: values.conversion_rate ?? 1,
                shelf_life_days: values.shelf_life_days ?? 0,
                alert_threshold: alertValue,
            };
            await onSubmit(body);
            form.resetFields();
        } catch {
            // validation error or submit error
        }
    };

    const currentMinUnit = minUnit || '最小单位';
    const currentLargeUnit = largeUnit || '大包装单位';
    const currentRate = conversionRate || 1;

    return (
        <Modal
            title={editing ? '编辑商品' : '新增商品'}
            open={open}
            onOk={handleOk}
            onCancel={onCancel}
            confirmLoading={loading}
            destroyOnHidden
            width={520}
        >
            <Form form={form} layout="vertical" autoComplete="off">
                <Form.Item
                    name="name"
                    label="商品名称"
                    rules={[{required: true, message: '请输入商品名称'}]}
                >
                    <Input placeholder="例如：可口可乐"/>
                </Form.Item>
                <Form.Item
                    name="spec"
                    label="规格"
                    rules={[{required: true, message: '请输入规格'}]}
                >
                    <Input placeholder="例如：500ml*24"/>
                </Form.Item>
                <Form.Item
                    name="min_unit"
                    label="最小单位"
                    rules={[{required: true, message: '请输入最小单位'}]}
                >
                    <Input placeholder="例如：瓶"/>
                </Form.Item>
                <Form.Item name="large_unit" label="大包装单位">
                    <Input placeholder="例如：箱（可选）"/>
                </Form.Item>
                <Form.Item name="conversion_rate" label="换算率">
                    <InputNumber
                        min={1}
                        precision={0}
                        style={{width: '100%'}}
                        placeholder="1 大单位 = ? 最小单位"
                    />
                </Form.Item>
                <Form.Item name="shelf_life_days" label="保质期（天）">
                    <InputNumber
                        min={0}
                        precision={0}
                        style={{width: '100%'}}
                        placeholder="保质期天数"
                    />
                </Form.Item>
                <Form.Item label="库存告警阈值">
                    <Space.Compact style={{width: '100%'}}>
                        <Form.Item name="alert_threshold" noStyle>
                            <InputNumber
                                min={0}
                                precision={2}
                                style={{width: '60%'}}
                                placeholder="0 表示不启用"
                            />
                        </Form.Item>
                        <Radio.Group
                            value={thresholdUnit}
                            onChange={(e) =>
                                form.setFieldValue('threshold_unit', e.target.value)
                            }
                            style={{width: '40%'}}
                            optionType="button"
                            buttonStyle="solid"
                        >
                            <Radio.Button value="min">{currentMinUnit}</Radio.Button>
                            {largeUnit && (
                                <Radio.Button value="large">
                                    {currentLargeUnit}
                                    {currentRate > 1 && (
                                        <span style={{fontSize: 11, color: '#999'}}>
                      {' '}
                                            (={currentRate}
                                            {currentMinUnit})
                    </span>
                                    )}
                                </Radio.Button>
                            )}
                        </Radio.Group>
                    </Space.Compact>
                    <div style={{fontSize: 12, color: '#999', marginTop: 4}}>
                        库存低于此值时在仪表盘告警中显示，设为 0 则不告警
                    </div>
                </Form.Item>
                {/* 隐藏字段：threshold_unit 用于内部跟踪单位选择 */}
                <Form.Item name="threshold_unit" hidden>
                    <Input/>
                </Form.Item>
            </Form>
        </Modal>
    );
}
