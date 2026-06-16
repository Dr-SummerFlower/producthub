import {useCallback, useEffect, useState} from 'react';
import {
    Badge,
    Button,
    Card,
    Empty,
    Input,
    Modal,
    Space,
    Switch,
    Table,
    App,
} from 'antd';
import {PlusOutlined, SearchOutlined} from '@ant-design/icons';
import type {ColumnsType} from 'antd/es/table';
import type {Product, CreateProductBody} from '@/types';
import {productsApi} from '@/api/products';
import {useProductStore} from '@/stores/useProductStore';
import ProductForm from '@/components/desktop/ProductForm';

export default function Products() {
    const {message} = App.useApp();
    const {products, keyword, includeDisabled, loading, setKeyword, setIncludeDisabled, fetchProducts} =
        useProductStore();
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<Product | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [searchValue, setSearchValue] = useState(keyword);

    const loadData = useCallback(() => {
        fetchProducts();
    }, [fetchProducts]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleSearch = () => {
        setKeyword(searchValue);
    };

    const handleAdd = () => {
        setEditing(null);
        setModalOpen(true);
    };

    const handleEdit = (record: Product) => {
        setEditing(record);
        setModalOpen(true);
    };

    const handleSubmit = async (values: CreateProductBody) => {
        setSubmitting(true);
        try {
            if (editing) {
                await productsApi.update(editing.id, {...values, status: editing.status});
                message.success('商品更新成功');
            } else {
                await productsApi.create(values);
                message.success('商品创建成功');
            }
            setModalOpen(false);
            loadData();
        } catch {
            // error handled by interceptor
        } finally {
            setSubmitting(false);
        }
    };

    const handleDisable = (record: Product) => {
        Modal.confirm({
            title: '确认停用',
            content: `确定要停用商品「${record.name}」吗？停用后该商品将不再可用。`,
            okText: '确认停用',
            okButtonProps: {danger: true},
            cancelText: '取消',
            onOk: async () => {
                try {
                    await productsApi.disable(record.id);
                    message.success('商品已停用');
                    loadData();
                } catch {
                    // error handled by interceptor
                }
            },
        });
    };

    const columns: ColumnsType<Product> = [
        {
            title: '名称',
            dataIndex: 'name',
            key: 'name',
            width: 200,
            render: (name: string, record) => (
                <div>
                    <span style={{fontWeight: 500}}>{name}</span>
                    <div style={{fontSize: 12, color: 'rgba(0,0,0,0.45)'}}>
                        {record.alert_threshold > 0 && <span>告警: {record.alert_threshold}{record.min_unit}</span>}
                        {record.alert_threshold > 0 && record.shelf_life_days > 0 && <span> | </span>}
                        {record.shelf_life_days > 0 && <span>保质期: {record.shelf_life_days}天</span>}
                    </div>
                </div>
            ),
        },
        {title: '规格', dataIndex: 'spec', key: 'spec', width: 140},
        {title: '最小单位', dataIndex: 'min_unit', key: 'min_unit', width: 90},
        {
            title: '大包装单位',
            dataIndex: 'large_unit',
            key: 'large_unit',
            width: 100,
            render: (v: string | null) => v || '-',
        },
        {title: '换算率', dataIndex: 'conversion_rate', key: 'conversion_rate', width: 80, align: 'right'},
        {title: '保质期(天)', dataIndex: 'shelf_life_days', key: 'shelf_life_days', width: 90, align: 'right'},
        {
            title: '状态',
            dataIndex: 'status',
            key: 'status',
            width: 80,
            render: (status: number) =>
                status === 1
                    ? <Badge status="success" text="启用"/>
                    : <Badge status="default" text="停用"/>,
        },
        {
            title: '操作',
            key: 'action',
            width: 160,
            render: (_, record) => (
                <Space>
                    <a onClick={() => handleEdit(record)}>编辑</a>
                    {record.status === 1 && (
                        <a onClick={() => handleDisable(record)} style={{color: '#ff4d4f'}}>
                            停用
                        </a>
                    )}
                </Space>
            ),
        },
    ];

    return (
        <Card
            title="商品管理"
            extra={
                <Space>
                    <Input
                        placeholder="搜索商品名称/规格"
                        prefix={<SearchOutlined/>}
                        value={searchValue}
                        onChange={(e) => setSearchValue(e.target.value)}
                        onPressEnter={handleSearch}
                        allowClear
                        style={{width: 240}}
                    />
                    <Button onClick={handleSearch}>搜索</Button>
                    <span style={{color: 'rgba(0,0,0,0.45)', fontSize: 13}}>显示停用</span>
                    <Switch checked={includeDisabled} onChange={setIncludeDisabled} size="small"/>
                    <Button type="primary" icon={<PlusOutlined/>} onClick={handleAdd}>
                        新增商品
                    </Button>
                </Space>
            }
        >
            <Table
                columns={columns}
                dataSource={products}
                rowKey="id"
                loading={loading}
                pagination={{pageSize: 20, showSizeChanger: true, showTotal: (t) => `共 ${t} 条`}}
                size="middle"
                locale={{emptyText: <Empty description="暂无商品数据，点击新增按钮添加"/>}}
            />
            <ProductForm
                open={modalOpen}
                editing={editing}
                loading={submitting}
                onCancel={() => setModalOpen(false)}
                onSubmit={handleSubmit}
            />
        </Card>
    );
}
