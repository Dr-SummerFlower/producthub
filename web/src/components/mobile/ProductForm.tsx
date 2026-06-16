import {useEffect, useState} from 'react';
import {Popup, Form, Input, Stepper, Button, Radio, Space} from 'antd-mobile';
import type {Product, CreateProductBody} from '@/types';

interface ProductFormProps {
    open: boolean;
    editing: Product | null;
    loading: boolean;
    onCancel: () => void;
    onSubmit: (values: CreateProductBody) => Promise<void>;
}

export default function MobileProductForm({
                                              open,
                                              editing,
                                              loading,
                                              onCancel,
                                              onSubmit,
                                          }: ProductFormProps) {
    const [form] = Form.useForm();
    const [thresholdUnit, setThresholdUnit] = useState<string>('min');

    const minUnit = Form.useWatch('min_unit', form);
    const largeUnit = Form.useWatch('large_unit', form);
    const conversionRate = Form.useWatch('conversion_rate', form);

    useEffect(() => {
        if (open) {
            if (editing) {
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
                    alert_threshold:
                        hasLarge && rawThreshold > 0 ? rawThreshold / rate : rawThreshold,
                });
                setThresholdUnit(hasLarge ? 'large' : 'min');
            } else {
                form.resetFields();
                setThresholdUnit('min');
            }
        }
    }, [open, editing, form]);

    const handleSubmit = async () => {
        try {
            const values = await form.validateFields();
            const rate = values.conversion_rate || 1;
            let alertValue = values.alert_threshold ?? 0;
            if (thresholdUnit === 'large' && alertValue > 0) {
                alertValue = alertValue * rate;
            }
            const body: CreateProductBody = {
                name: values.name,
                spec: values.spec,
                min_unit: values.min_unit,
                large_unit: values.large_unit || null,
                conversion_rate: values.conversion_rate ?? 1,
                shelf_life_days: values.shelf_life_days ?? 0,
                alert_threshold: alertValue,
            };
            await onSubmit(body);
            form.resetFields();
        } catch {
            // validation error
        }
    };

    const currentMinUnit = minUnit || '最小单位';
    const currentLargeUnit = largeUnit || '大包装单位';
    const currentRate = conversionRate || 1;

    return (
        <Popup
            visible={open}
            onMaskClick={onCancel}
            position="bottom"
            bodyStyle={{borderTopLeftRadius: 12, borderTopRightRadius: 12, maxHeight: '85vh', overflow: 'auto'}}
        >
            <div style={{padding: '16px 16px 0'}}>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16}}>
          <span style={{fontSize: 18, fontWeight: 600}}>
            {editing ? '编辑商品' : '新增商品'}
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
                    <Form.Item name="conversion_rate" label="换算率（1大单位=?最小单位）">
                        <Stepper min={1} step={1}/>
                    </Form.Item>
                    <Form.Item name="shelf_life_days" label="保质期（天）">
                        <Stepper min={0} step={1}/>
                    </Form.Item>
                    <Form.Item label="库存告警阈值（0=不启用）">
                        <div style={{display: 'flex', gap: 8, alignItems: 'center'}}>
                            <Form.Item name="alert_threshold" noStyle>
                                <Stepper min={0} step={1} style={{flex: 1}}/>
                            </Form.Item>
                            <Radio.Group value={thresholdUnit} onChange={(val) => setThresholdUnit(val as string)}>
                                <Space direction="horizontal">
                                    <Radio value="min">{currentMinUnit}</Radio>
                                    {largeUnit && (
                                        <Radio value="large">
                                            {currentLargeUnit}
                                            {currentRate > 1 && (
                                                <span style={{fontSize: 11, color: '#999'}}>
                          {' '}(={currentRate}{currentMinUnit})
                        </span>
                                            )}
                                        </Radio>
                                    )}
                                </Space>
                            </Radio.Group>
                        </div>
                    </Form.Item>
                </Form>
            </div>
        </Popup>
    );
}
