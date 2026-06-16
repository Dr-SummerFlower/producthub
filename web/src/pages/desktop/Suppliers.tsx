import {useCallback, useEffect, useMemo, useState} from 'react';
import {Badge, Button, Card, Empty, Input, Modal, Space, Switch, Table, App} from 'antd';
import {PlusOutlined, SearchOutlined} from '@ant-design/icons';
import type {ColumnsType} from 'antd/es/table';
import type {Supplier, CreateSupplierBody} from '@/types';
import {suppliersApi} from '@/api/suppliers';
import {useSupplierStore} from '@/stores/useSupplierStore';
import SupplierForm from '@/components/desktop/SupplierForm';

export default function Suppliers() {
    const {message} = App.useApp();
    const {suppliers, includeDisabled, loading, setIncludeDisabled, fetchSuppliers} =
        useSupplierStore();
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<Supplier | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [searchKeyword, setSearchKeyword] = useState('');

    const filteredSuppliers = useMemo(() => {
        if (!searchKeyword) return suppliers;
        const kw = searchKeyword.toLowerCase();
        return suppliers.filter(
            (s) => s.name.toLowerCase().includes(kw) || (s.contact_person && s.contact_person.toLowerCase().includes(kw)),
        );
    }, [suppliers, searchKeyword]);

    const loadData = useCallback(() => {
        fetchSuppliers();
    }, [fetchSuppliers]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleAdd = () => {
        setEditing(null);
        setModalOpen(true);
    };

    const handleEdit = (record: Supplier) => {
        setEditing(record);
        setModalOpen(true);
    };

    const handleSubmit = async (values: CreateSupplierBody) => {
        setSubmitting(true);
        try {
            if (editing) {
                await suppliersApi.update(editing.id, {...values, status: editing.status});
                message.success('供货商更新成功');
            } else {
                await suppliersApi.create(values);
                message.success('供货商创建成功');
            }
            setModalOpen(false);
            loadData();
        } catch {
            // error handled by interceptor
        } finally {
            setSubmitting(false);
        }
    };

    const handleToggleStatus = (record: Supplier) => {
        const newStatus = record.status === 1 ? 0 : 1;
        const actionText = newStatus === 0 ? '停止合作' : '恢复合作';
        Modal.confirm({
            title: `确认${actionText}`,
            content: `确定要对供货商「${record.name}」执行${actionText}操作吗？`,
            okText: '确认',
            okButtonProps: newStatus === 0 ? {danger: true} : undefined,
            cancelText: '取消',
            onOk: async () => {
                try {
                    await suppliersApi.update(record.id, {
                        name: record.name,
                        contact_person: record.contact_person,
                        phone: record.phone,
                        address: record.address,
                        status: newStatus,
                    });
                    message.success(`${actionText}成功`);
                    loadData();
                } catch {
                    // error handled by interceptor
                }
            },
        });
    };

    const columns: ColumnsType<Supplier> = [
        {title: '名称', dataIndex: 'name', key: 'name', width: 180},
        {title: '联系人', dataIndex: 'contact_person', key: 'contact_person', width: 120},
        {title: '电话', dataIndex: 'phone', key: 'phone', width: 140},
        {
            title: '地址',
            dataIndex: 'address',
            key: 'address',
            ellipsis: true,
        },
        {
            title: '状态',
            dataIndex: 'status',
            key: 'status',
            width: 100,
            render: (status: number) =>
                status === 1 ? (
                    <Badge status="success" text="合作中"/>
                ) : (
                    <Badge status="default" text="停止合作"/>
                ),
        },
        {
            title: '操作',
            key: 'action',
            width: 180,
            render: (_, record) => (
                <Space>
                    <a onClick={() => handleEdit(record)}>编辑</a>
                    <a
                        onClick={() => handleToggleStatus(record)}
                        style={{color: record.status === 1 ? '#ff4d4f' : '#1677ff'}}
                    >
                        {record.status === 1 ? '停止合作' : '恢复合作'}
                    </a>
                </Space>
            ),
        },
    ];

    return (
        <Card
            title="供货商管理"
            extra={
                <Space>
                    <Input
                        placeholder="搜索名称/联系人"
                        prefix={<SearchOutlined/>}
                        value={searchKeyword}
                        onChange={(e) => setSearchKeyword(e.target.value)}
                        allowClear
                        style={{width: 200}}
                    />
                    <span style={{color: 'rgba(0,0,0,0.45)', fontSize: 13}}>显示停用</span>
                    <Switch checked={includeDisabled} onChange={setIncludeDisabled} size="small"/>
                    <Button type="primary" icon={<PlusOutlined/>} onClick={handleAdd}>
                        新增供货商
                    </Button>
                </Space>
            }
        >
            <Table
                columns={columns}
                dataSource={filteredSuppliers}
                rowKey="id"
                loading={loading}
                pagination={{pageSize: 20, showSizeChanger: true, showTotal: (t) => `共 ${t} 条`}}
                size="middle"
                locale={{emptyText: <Empty description="暂无供货商数据"/>}}
            />
            <SupplierForm
                open={modalOpen}
                editing={editing}
                loading={submitting}
                onCancel={() => setModalOpen(false)}
                onSubmit={handleSubmit}
            />
        </Card>
    );
}
