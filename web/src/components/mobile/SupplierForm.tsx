import {useEffect} from 'react';
import {Popup, Form, Input, TextArea, Button, Space} from 'antd-mobile';
import type {Supplier, CreateSupplierBody} from '@/types';

interface SupplierFormProps {
    open: boolean;
    editing: Supplier | null;
    loading: boolean;
    onCancel: () => void;
    onSubmit: (values: CreateSupplierBody) => Promise<void>;
}

export default function MobileSupplierForm({
                                               open,
                                               editing,
                                               loading,
                                               onCancel,
                                               onSubmit,
                                           }: SupplierFormProps) {
    const [form] = Form.useForm();

    useEffect(() => {
        if (open) {
            if (editing) {
                form.setFieldsValue({
                    name: editing.name,
                    contact_person: editing.contact_person,
                    phone: editing.phone,
                    address: editing.address,
                });
            } else {
                form.resetFields();
            }
        }
    }, [open, editing, form]);

    const handleSubmit = async () => {
        try {
            const values = await form.validateFields();
            await onSubmit(values);
            form.resetFields();
        } catch {
            // validation error
        }
    };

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
            {editing ? '编辑供货商' : '新增供货商'}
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
                        label="供货商名称"
                        rules={[{required: true, message: '请输入供货商名称'}]}
                    >
                        <Input placeholder="例如：可口可乐供应商"/>
                    </Form.Item>
                    <Form.Item name="contact_person" label="联系人">
                        <Input placeholder="联系人姓名"/>
                    </Form.Item>
                    <Form.Item name="phone" label="电话">
                        <Input placeholder="联系电话"/>
                    </Form.Item>
                    <Form.Item name="address" label="地址">
                        <TextArea placeholder="详细地址" rows={2}/>
                    </Form.Item>
                </Form>
            </div>
        </Popup>
    );
}
