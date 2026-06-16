import {useEffect} from 'react';
import {Form, Input, Modal} from 'antd';
import type {Supplier, CreateSupplierBody} from '@/types';

interface SupplierFormProps {
    open: boolean;
    editing: Supplier | null;
    loading: boolean;
    onCancel: () => void;
    onSubmit: (values: CreateSupplierBody) => Promise<void>;
}

export default function SupplierForm({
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

    const handleOk = async () => {
        try {
            const values = await form.validateFields();
            await onSubmit(values);
            form.resetFields();
        } catch {
            // validation or submit error
        }
    };

    return (
        <Modal
            title={editing ? '编辑供货商' : '新增供货商'}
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
                    <Input.TextArea placeholder="详细地址" rows={2}/>
                </Form.Item>
            </Form>
        </Modal>
    );
}
