import {useEffect, useMemo, useState} from 'react';
import {Card, Col, Progress, Row, Statistic, Table, Tag, Timeline} from 'antd';
import {
    ShoppingOutlined,
    WarningOutlined,
    DollarOutlined,
    AlertOutlined,
    RiseOutlined,
    FundOutlined,
} from '@ant-design/icons';
import {Pie, Column} from '@ant-design/charts';
import type {ColumnsType} from 'antd/es/table';
import type {InventoryWithProduct, PurchaseOrder, StockLog} from '@/types';
import {inventoryApi} from '@/api/inventory';
import {purchasesApi} from '@/api/purchases';
import {stockLogsApi} from '@/api/stockLogs';
import {typeLabels} from '@/components/shared/constants';
import {useNameResolver} from '@/hooks/useNameResolver';
import {useInventoryStats} from '@/hooks/useInventoryStats';
import dayjs from 'dayjs';

export default function Dashboard() {
    const [inventory, setInventory] = useState<InventoryWithProduct[]>([]);
    const [purchases, setPurchases] = useState<PurchaseOrder[]>([]);
    const [logs, setLogs] = useState<StockLog[]>([]);
    const [loading, setLoading] = useState(false);
    const {getProductName, getSupplierName} = useNameResolver();
    const stats = useInventoryStats(inventory);

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            try {
                const [inv, pchs, lgs] = await Promise.all([
                    inventoryApi.list(),
                    purchasesApi.list(),
                    stockLogsApi.list(),
                ]);
                setInventory(inv ?? []);
                setPurchases(pchs ?? []);
                setLogs(lgs ?? []);
            } catch {
                // error handled by interceptor
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    // 本月进货额
    const thisMonthPurchase = useMemo(() => {
        const now = dayjs();
        return purchases
            .filter((p) => dayjs(p.purchase_date).isSame(now, 'month'))
            .reduce((sum, p) => sum + (p.total_amount ?? 0), 0);
    }, [purchases]);

    // 库存分布饼图数据（Top 8 + 其他）
    const stockDistData = useMemo(() => {
        const sorted = [...inventory]
            .filter((i) => i.stock_qty > 0)
            .sort((a, b) => (b.stock_qty ?? 0) - (a.stock_qty ?? 0));
        const top8 = sorted.slice(0, 8);
        const rest = sorted.slice(8);
        const result = top8.map((i) => ({name: i.name, value: i.stock_qty}));
        if (rest.length > 0) {
            result.push({name: '其他', value: rest.reduce((s, i) => s + i.stock_qty, 0)});
        }
        return result;
    }, [inventory]);

    // 近期进货趋势柱状图（按日期聚合）
    const purchaseTrendData = useMemo(() => {
        const map = new Map<string, number>();
        for (const p of purchases) {
            const date = dayjs(p.purchase_date).format('MM-DD');
            map.set(date, (map.get(date) ?? 0) + (p.total_amount ?? 0));
        }
        return Array.from(map.entries())
            .map(([date, amount]) => ({date, amount}))
            .sort((a, b) => a.date.localeCompare(b.date))
            .slice(-14);
    }, [purchases]);

    // 库存变动类型统计
    const changeTypeData = useMemo(() => {
        const map = new Map<string, number>();
        for (const l of logs) {
            const label = typeLabels[l.type]?.text ?? l.type;
            const key = l.change_qty > 0 ? `${label}(入)` : `${label}(出)`;
            map.set(key, (map.get(key) ?? 0) + Math.abs(l.change_qty ?? 0));
        }
        return Array.from(map.entries()).map(([type, count]) => ({type, count}));
    }, [logs]);

    const recentPurchases = useMemo(() => purchases.slice(0, 5), [purchases]);
    const recentLogs = useMemo(() => logs.slice(0, 10), [logs]);

    // 告警表格列
    const alertColumns: ColumnsType<InventoryWithProduct> = [
        {title: '商品名称', dataIndex: 'name', key: 'name', ellipsis: true},
        {title: '规格', dataIndex: 'spec', key: 'spec', width: 100, ellipsis: true},
        {
            title: '当前库存',
            dataIndex: 'stock_qty',
            key: 'stock_qty',
            width: 80,
            align: 'right',
            render: (v: number, record) => (
                <span style={{color: v === 0 ? '#ff4d4f' : '#faad14'}}>
          {v} {record.min_unit}
        </span>
            ),
        },
        {
            title: '告警阈值',
            dataIndex: 'alert_threshold',
            key: 'alert_threshold',
            width: 80,
            align: 'right',
            render: (v: number, record) => `${v} ${record.min_unit}`,
        },
        {
            title: '库存占比',
            key: 'ratio',
            width: 140,
            render: (_: unknown, record) => {
                const pct = Math.round((record.stock_qty / record.alert_threshold) * 100);
                return (
                    <Progress
                        percent={pct}
                        size="small"
                        strokeColor={pct <= 30 ? '#ff4d4f' : pct <= 60 ? '#faad14' : '#1677ff'}
                        format={(p) => `${p}%`}
                    />
                );
            },
        },
    ];

    // 最近进货表格列（使用名称替代ID）
    const purchaseColumns: ColumnsType<PurchaseOrder> = [
        {title: '单号', dataIndex: 'order_no', key: 'order_no', width: 130},
        {
            title: '商品',
            dataIndex: 'product_id',
            key: 'product_id',
            width: 140,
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
            title: '日期',
            dataIndex: 'purchase_date',
            key: 'purchase_date',
            width: 100,
            render: (v: string) => dayjs(v).format('YYYY-MM-DD'),
        },
        {title: '数量', dataIndex: 'quantity', key: 'quantity', width: 70, align: 'right'},
        {
            title: '金额',
            dataIndex: 'total_amount',
            key: 'total_amount',
            width: 100,
            align: 'right',
            render: (v: number) => (v == null || isNaN(v) ? '-' : `¥${v.toFixed(2)}`),
        },
    ];

    // 图表配置
    const stockPieConfig = {
        data: stockDistData,
        angleField: 'value',
        colorField: 'name',
        innerRadius: 0.6,
        label: {
            text: (d: { name: string; value: number }) => `${d.name}: ${d.value}`,
            position: 'outside' as const,
        },
        legend: {color: {position: 'right' as const, layout: {justifyContent: 'center'}}},
        style: {stroke: '#fff', lineWidth: 2},
    };

    const purchaseColumnConfig = {
        data: purchaseTrendData,
        xField: 'date',
        yField: 'amount',
        color: '#1677ff',
        axis: {y: {labelFormatter: (v: number) => `¥${v}`}},
        tooltip: {
            title: (d: { date: string }) => d.date,
            items: [(d: { amount: number }) => ({name: '金额', value: `¥${d.amount.toFixed(2)}`})],
        },
    };

    const changeTypeColumnConfig = {
        data: changeTypeData,
        xField: 'type',
        yField: 'count',
        style: {
            fill: (d: { type: string }) => {
                if (d.type.includes('入')) return '#52c41a';
                if (d.type.includes('出')) return '#faad14';
                return '#1677ff';
            },
        },
        axis: {y: {labelFormatter: (v: number) => `${v}`}},
        tooltip: {
            title: (d: { type: string }) => d.type,
            items: [(d: { count: number }) => ({name: '数量', value: `${d.count}`})],
        },
    };

    return (
        <div>
            {/* 第1行：6个 KPI 统计卡片 */}
            <Row gutter={16} style={{marginBottom: 16}}>
                <Col span={4}>
                    <Card style={{height: '100%'}}>
                        <Statistic
                            title="商品总数"
                            value={stats.activeProductCount}
                            prefix={<ShoppingOutlined style={{color: '#1677ff'}}/>}
                            suffix="种"
                            loading={loading}
                        />
                    </Card>
                </Col>
                <Col span={4}>
                    <Card style={{height: '100%'}}>
                        <Statistic
                            title="库存总价值"
                            value={stats.totalStockValue}
                            prefix={<DollarOutlined style={{color: '#1677ff'}}/>}
                            precision={2}
                            loading={loading}
                            styles={{content: {fontSize: 20}}}
                        />
                    </Card>
                </Col>
                <Col span={4}>
                    <Card style={{height: '100%'}}>
                        <Statistic
                            title="库存告警"
                            value={stats.alertCount}
                            prefix={<WarningOutlined style={{color: stats.alertCount > 0 ? '#faad14' : '#52c41a'}}/>}
                            suffix="种"
                            loading={loading}
                            styles={{content: {color: stats.alertCount > 0 ? '#faad14' : undefined}}}
                        />
                    </Card>
                </Col>
                <Col span={4}>
                    <Card style={{height: '100%'}}>
                        <Statistic
                            title="缺货商品"
                            value={stats.outOfStockCount}
                            prefix={<AlertOutlined style={{color: stats.outOfStockCount > 0 ? '#ff4d4f' : '#52c41a'}}/>}
                            suffix="种"
                            loading={loading}
                            styles={{content: {color: stats.outOfStockCount > 0 ? '#ff4d4f' : undefined}}}
                        />
                    </Card>
                </Col>
                <Col span={4}>
                    <Card style={{height: '100%'}}>
                        <Statistic
                            title="本月进货额"
                            value={thisMonthPurchase}
                            prefix={<FundOutlined style={{color: '#1677ff'}}/>}
                            precision={2}
                            loading={loading}
                            styles={{content: {fontSize: 20}}}
                        />
                    </Card>
                </Col>
                <Col span={4}>
                    <Card style={{height: '100%'}}>
                        <Statistic
                            title="毛利估算"
                            value={stats.grossProfitEstimate}
                            prefix={<RiseOutlined
                                style={{color: stats.grossProfitEstimate > 0 ? '#52c41a' : '#ff4d4f'}}/>}
                            precision={2}
                            loading={loading}
                            styles={{
                                content: {
                                    fontSize: 20,
                                    color: stats.grossProfitEstimate > 0 ? '#52c41a' : '#ff4d4f'
                                }
                            }}
                        />
                    </Card>
                </Col>
            </Row>

            {/* 第2行：告警面板 + 库存分布饼图 */}
            <Row gutter={16} style={{marginBottom: 16}}>
                <Col span={10}>
                    <Card
                        title={
                            <span>
                <WarningOutlined
                    style={{color: stats.alertProducts.length > 0 ? '#faad14' : '#52c41a', marginRight: 8}}/>
                库存告警{stats.alertProducts.length > 0 ? ` (${stats.alertProducts.length})` : ''}
              </span>
                        }
                        size="small"
                        loading={loading}
                        style={{height: '100%'}}
                    >
                        {stats.alertProducts.length === 0 ? (
                            <div style={{
                                height: 80,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: '#52c41a'
                            }}>
                                暂无库存告警
                            </div>
                        ) : (
                            <div style={{maxHeight: 240, overflow: 'auto'}}>
                                <Table
                                    columns={alertColumns}
                                    dataSource={stats.alertProducts}
                                    rowKey="product_id"
                                    pagination={false}
                                    size="small"
                                />
                            </div>
                        )}
                    </Card>
                </Col>
                <Col span={14}>
                    <Card title="库存分布" size="small" loading={loading}>
                        <div style={{height: 320}}>
                            {stockDistData.length > 0 ? (
                                <Pie {...stockPieConfig} />
                            ) : (
                                <div style={{
                                    height: '100%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: '#999'
                                }}>
                                    暂无库存数据
                                </div>
                            )}
                        </div>
                    </Card>
                </Col>
            </Row>

            {/* 第3行：进货趋势 + 变动统计 */}
            <Row gutter={16} style={{marginBottom: 16}}>
                <Col span={14}>
                    <Card title="近期进货趋势" size="small" loading={loading}>
                        <div style={{height: 320}}>
                            {purchaseTrendData.length > 0 ? (
                                <Column {...purchaseColumnConfig} />
                            ) : (
                                <div style={{
                                    height: '100%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: '#999'
                                }}>
                                    暂无进货数据
                                </div>
                            )}
                        </div>
                    </Card>
                </Col>
                <Col span={10}>
                    <Card title="库存变动统计" size="small" loading={loading}>
                        <div style={{height: 320}}>
                            {changeTypeData.length > 0 ? (
                                <Column {...changeTypeColumnConfig} />
                            ) : (
                                <div style={{
                                    height: '100%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: '#999'
                                }}>
                                    暂无变动数据
                                </div>
                            )}
                        </div>
                    </Card>
                </Col>
            </Row>

            {/* 第4行：最近活动 */}
            <Row gutter={16} style={{alignItems: 'stretch'}}>
                <Col span={12}>
                    <Card title="最近进货记录" size="small" style={{height: '100%'}}>
                        <Table
                            columns={purchaseColumns}
                            dataSource={recentPurchases}
                            rowKey="id"
                            loading={loading}
                            pagination={false}
                            size="small"
                            scroll={{x: 660}}
                        />
                    </Card>
                </Col>
                <Col span={12}>
                    <Card title="最近库存变动" size="small" style={{height: '100%'}}>
                        <div style={{maxHeight: 320, overflow: 'auto'}}>
                            {recentLogs.length === 0 ? (
                                <div style={{
                                    height: 80,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: '#999'
                                }}>
                                    暂无变动记录
                                </div>
                            ) : (
                                <Timeline
                                    items={recentLogs.map((log) => {
                                        const info = typeLabels[log.type] ?? {text: log.type, color: 'default'};
                                        return {
                                            key: log.id,
                                            color: log.change_qty > 0 ? 'green' : 'red',
                                            content: (
                                                <div>
                                                    <div style={{display: 'flex', alignItems: 'center', gap: 8}}>
                                                        <Tag color={info.color}>{info.text}</Tag>
                                                        <span style={{
                                                            fontWeight: 600,
                                                            color: log.change_qty > 0 ? '#52c41a' : '#ff4d4f'
                                                        }}>
                              {log.change_qty > 0 ? '+' : ''}{log.change_qty}
                            </span>
                                                        <span style={{color: 'rgba(0,0,0,0.45)', fontSize: 12}}>
                              {getProductName(log.product_id)}
                            </span>
                                                    </div>
                                                    <div
                                                        style={{fontSize: 12, color: 'rgba(0,0,0,0.45)', marginTop: 2}}>
                                                        {log.before_qty} → {log.after_qty}
                                                        {log.related_no && ` | ${log.related_no}`}
                                                        {' | '}{dayjs(log.create_time).format('MM-DD HH:mm')}
                                                    </div>
                                                </div>
                                            ),
                                        };
                                    })}
                                />
                            )}
                        </div>
                    </Card>
                </Col>
            </Row>
        </div>
    );
}
