import {useCallback, useEffect, useState} from 'react';
import {Badge, Button, Card, Col, Empty, Input, Progress, Row, Space, Statistic, Switch, Table, App} from 'antd';
import {SearchOutlined, DollarOutlined, RiseOutlined, WarningOutlined} from '@ant-design/icons';
import type {ColumnsType} from 'antd/es/table';
import type {InventoryWithProduct, DeductBody} from '@/types';
import {inventoryApi} from '@/api/inventory';
import {useInventoryStore} from '@/stores/useInventoryStore';
import {useInventoryStats} from '@/hooks/useInventoryStats';
import {getStockLevelColor, daysAgo} from '@/components/shared/constants';
import PriceAdjustModal from '@/components/desktop/PriceAdjustModal';
import StockDeductModal from '@/components/desktop/StockDeductModal';
import dayjs from 'dayjs';

export default function Inventory() {
    const {message} = App.useApp();
    const {inventory, keyword, includeDisabled, loading, setKeyword, setIncludeDisabled, fetchInventory} =
        useInventoryStore();
    const [searchValue, setSearchValue] = useState(keyword);
    const [priceModalOpen, setPriceModalOpen] = useState(false);
    const [deductModalOpen, setDeductModalOpen] = useState(false);
    const [activeRecord, setActiveRecord] = useState<InventoryWithProduct | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const stats = useInventoryStats(inventory);

    const loadData = useCallback(() => {
        fetchInventory();
    }, [fetchInventory]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleSearch = () => {
        setKeyword(searchValue);
    };

    const handlePriceAdjust = (record: InventoryWithProduct) => {
        setActiveRecord(record);
        setPriceModalOpen(true);
    };

    const handleDeduct = (record: InventoryWithProduct) => {
        setActiveRecord(record);
        setDeductModalOpen(true);
    };

    const handlePriceSubmit = async (
        productId: number,
        data: { sell_price?: number; cost_price?: number },
    ) => {
        setSubmitting(true);
        try {
            await inventoryApi.updatePrice(productId, data);
            message.success('调价成功');
            setPriceModalOpen(false);
            loadData();
        } catch {
            // error handled by interceptor
        } finally {
            setSubmitting(false);
        }
    };

    const handleDeductSubmit = async (productId: number, data: DeductBody) => {
        setSubmitting(true);
        try {
            await inventoryApi.deduct(productId, data);
            message.success('扣减成功');
            setDeductModalOpen(false);
            loadData();
        } catch {
            // error handled by interceptor
        } finally {
            setSubmitting(false);
        }
    };

    const columns: ColumnsType<InventoryWithProduct> = [
        {title: '商品名称', dataIndex: 'name', key: 'name', width: 160},
        {title: '规格', dataIndex: 'spec', key: 'spec', width: 120, ellipsis: true},
        {title: '单位', dataIndex: 'min_unit', key: 'min_unit', width: 60},
        {
            title: '库存量',
            dataIndex: 'stock_qty',
            key: 'stock_qty',
            width: 160,
            render: (v: number, record) => {
                const hasThreshold = record.alert_threshold > 0;
                const pct = hasThreshold ? Math.round((v / record.alert_threshold) * 100) : 0;
                return (
                    <div>
                        <span style={{fontWeight: 600}}>{v}</span>
                        {hasThreshold && (
                            <Progress
                                percent={Math.min(pct, 100)}
                                size="small"
                                strokeColor={getStockLevelColor(pct)}
                                showInfo={false}
                                style={{marginTop: 2}}
                            />
                        )}
                    </div>
                );
            },
        },
        {
            title: '成本价',
            dataIndex: 'cost_price',
            key: 'cost_price',
            width: 90,
            align: 'right',
            render: (v: number) => (v == null || isNaN(v) ? '-' : `¥${v.toFixed(2)}`),
        },
        {
            title: '销售价',
            dataIndex: 'sell_price',
            key: 'sell_price',
            width: 110,
            align: 'right',
            render: (v: number, record) => {
                const margin = record.cost_price > 0 && v != null && !isNaN(v)
                    ? ((v - record.cost_price) / record.cost_price * 100).toFixed(0)
                    : null;
                return (
                    <div>
                        <span>{v == null || isNaN(v) ? '-' : `¥${v.toFixed(2)}`}</span>
                        {margin && <span style={{fontSize: 11, color: '#52c41a', marginLeft: 4}}>({margin}%)</span>}
                    </div>
                );
            },
        },
        {
            title: '最后进货',
            dataIndex: 'last_purchase_time',
            key: 'last_purchase_time',
            width: 130,
            render: (v: string | null) => v ? (
                <div>
                    <div>{dayjs(v).format('YYYY-MM-DD')}</div>
                    <div style={{fontSize: 11, color: 'rgba(0,0,0,0.45)'}}>{daysAgo(v)}</div>
                </div>
            ) : '-',
        },
        {
            title: '状态',
            dataIndex: 'status',
            key: 'status',
            width: 80,
            render: (status: number) =>
                status === 1 ? <Badge status="success" text="启用"/> : <Badge status="default" text="停用"/>,
        },
        {
            title: '操作',
            key: 'action',
            width: 150,
            render: (_, record) => (
                <Space>
                    <a onClick={() => handlePriceAdjust(record)}>调价</a>
                    {record.status === 1 && <a onClick={() => handleDeduct(record)}>上架扣减</a>}
                </Space>
            ),
        },
    ];

    return (
        <Card
            title="库存查询"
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
                </Space>
            }
        >
            {/* 统计卡片 */}
            <Row gutter={16} style={{marginBottom: 16}}>
                <Col span={6}>
                    <Statistic title="库存总价值" value={stats.totalStockValue} prefix={<DollarOutlined/>}
                               precision={2}/>
                </Col>
                <Col span={6}>
                    <Statistic title="销售总价值" value={stats.totalSellValue} prefix={<DollarOutlined/>}
                               precision={2}/>
                </Col>
                <Col span={6}>
                    <Statistic
                        title="毛利估算"
                        value={stats.grossProfitEstimate}
                        prefix={<RiseOutlined/>}
                        precision={2}
                        styles={{content: {color: stats.grossProfitEstimate > 0 ? '#52c41a' : '#ff4d4f'}}}
                    />
                </Col>
                <Col span={6}>
                    <Statistic
                        title="告警商品"
                        value={stats.alertCount}
                        prefix={<WarningOutlined style={{color: stats.alertCount > 0 ? '#faad14' : '#52c41a'}}/>}
                        suffix="种"
                        styles={{content: {color: stats.alertCount > 0 ? '#faad14' : undefined}}}
                    />
                </Col>
            </Row>

            <Table
                columns={columns}
                dataSource={inventory}
                rowKey="product_id"
                loading={loading}
                pagination={{pageSize: 20, showSizeChanger: true, showTotal: (t) => `共 ${t} 条`}}
                size="middle"
                scroll={{x: 1060}}
                locale={{emptyText: <Empty description="暂无库存数据"/>}}
            />
            <PriceAdjustModal
                open={priceModalOpen}
                record={activeRecord}
                loading={submitting}
                onCancel={() => setPriceModalOpen(false)}
                onSubmit={handlePriceSubmit}
            />
            <StockDeductModal
                open={deductModalOpen}
                record={activeRecord}
                loading={submitting}
                onCancel={() => setDeductModalOpen(false)}
                onSubmit={handleDeductSubmit}
            />
        </Card>
    );
}
