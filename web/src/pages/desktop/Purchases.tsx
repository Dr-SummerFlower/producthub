import {useCallback, useEffect, useState} from 'react';
import {Button, Card, DatePicker, Empty, Space, Table, App} from 'antd';
import {PlusOutlined} from '@ant-design/icons';
import type {ColumnsType} from 'antd/es/table';
import type {PurchaseOrder, CreatePurchaseBody} from '@/types';
import {purchasesApi} from '@/api/purchases';
import {usePurchaseStore} from '@/stores/usePurchaseStore';
import {useNameResolver} from '@/hooks/useNameResolver';
import {daysAgo} from '@/components/shared/constants';
import PurchaseForm from '@/components/desktop/PurchaseForm';
import dayjs from 'dayjs';

const {RangePicker} = DatePicker;

export default function Purchases() {
    const {message} = App.useApp();
    const {purchases, loading, fetchPurchases, setStartDate, setEndDate} = usePurchaseStore();
    const [modalOpen, setModalOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [dateRange, setDateRange] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null] | null>(null);
    const {getProductName, getSupplierName} = useNameResolver();

    const loadData = useCallback(() => {
        fetchPurchases();
    }, [fetchPurchases]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleDateChange = (
        dates: [dayjs.Dayjs | null, dayjs.Dayjs | null] | null,
    ) => {
        setDateRange(dates);
        if (dates && dates[0] && dates[1]) {
            setStartDate(dates[0].format('YYYY-MM-DD'));
            setEndDate(dates[1].format('YYYY-MM-DD'));
        } else {
            setStartDate('');
            setEndDate('');
        }
    };

    const handleSubmit = async (data: CreatePurchaseBody) => {
        setSubmitting(true);
        try {
            await purchasesApi.create(data);
            message.success('进货单录入成功');
            setModalOpen(false);
            loadData();
        } catch {
            // error handled by interceptor
        } finally {
            setSubmitting(false);
        }
    };

    const columns: ColumnsType<PurchaseOrder> = [
        {title: '进货单号', dataIndex: 'order_no', key: 'order_no', width: 140},
        {
            title: '商品名称',
            dataIndex: 'product_id',
            key: 'product_id',
            width: 150,
            ellipsis: true,
            render: (id: number) => getProductName(id),
        },
        {
            title: '供货商',
            dataIndex: 'supplier_id',
            key: 'supplier_id',
            width: 120,
            ellipsis: true,
            render: (id: number) => getSupplierName(id),
        },
        {
            title: '进货日期',
            dataIndex: 'purchase_date',
            key: 'purchase_date',
            width: 130,
            render: (v: string) => (
                <div>
                    <div>{dayjs(v).format('YYYY-MM-DD')}</div>
                    <div style={{fontSize: 11, color: 'rgba(0,0,0,0.45)'}}>{daysAgo(v)}</div>
                </div>
            ),
        },
        {title: '单位', dataIndex: 'unit', key: 'unit', width: 70},
        {
            title: '数量',
            dataIndex: 'quantity',
            key: 'quantity',
            width: 90,
            align: 'right',
        },
        {
            title: '单价',
            dataIndex: 'unit_price',
            key: 'unit_price',
            width: 90,
            align: 'right',
            render: (v: number) => `¥${v.toFixed(2)}`,
        },
        {
            title: '总金额',
            dataIndex: 'total_amount',
            key: 'total_amount',
            width: 110,
            align: 'right',
            render: (v: number) => (
                <span style={{fontWeight: 600}}>¥{v.toFixed(2)}</span>
            ),
        },
        {
            title: '备注',
            dataIndex: 'remark',
            key: 'remark',
            ellipsis: true,
        },
    ];

    return (
        <Card
            title="进货管理"
            extra={
                <Space>
                    <RangePicker onChange={handleDateChange} value={dateRange}/>
                    <Button type="primary" icon={<PlusOutlined/>} onClick={() => setModalOpen(true)}>
                        录入进货单
                    </Button>
                </Space>
            }
        >
            <Table
                columns={columns}
                dataSource={purchases}
                rowKey="id"
                loading={loading}
                pagination={{pageSize: 20, showSizeChanger: true, showTotal: (t) => `共 ${t} 条`}}
                size="middle"
                scroll={{x: 1100}}
                locale={{emptyText: <Empty description="暂无进货记录"/>}}
            />
            <PurchaseForm
                open={modalOpen}
                loading={submitting}
                onCancel={() => setModalOpen(false)}
                onSubmit={handleSubmit}
            />
        </Card>
    );
}
