import {useEffect, useMemo, useState, useCallback} from 'react';
import {Card, Grid, List, ProgressBar, Tag} from 'antd-mobile';
import type {InventoryWithProduct, PurchaseOrder, StockLog} from '@/types';
import {inventoryApi} from '@/api/inventory';
import {purchasesApi} from '@/api/purchases';
import {stockLogsApi} from '@/api/stockLogs';
import {typeLabels} from '@/components/shared/constants';
import {useNameResolver} from '@/hooks/useNameResolver';
import {useInventoryStats} from '@/hooks/useInventoryStats';
import {useRefresh} from '@/components/mobile/MobileLayout';
import dayjs from 'dayjs';

export default function MobileDashboard() {
    const [inventory, setInventory] = useState<InventoryWithProduct[]>([]);
    const [purchases, setPurchases] = useState<PurchaseOrder[]>([]);
    const [logs, setLogs] = useState<StockLog[]>([]);
    const {getProductName} = useNameResolver();
    const stats = useInventoryStats(inventory);
    const {registerRefreshHandler} = useRefresh();

    const loadData = useCallback(async () => {
        const [inv, pchs, lgs] = await Promise.all([
            inventoryApi.list(),
            purchasesApi.list(),
            stockLogsApi.list(),
        ]);
        setInventory(inv ?? []);
        setPurchases(pchs ?? []);
        setLogs(lgs ?? []);
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    useEffect(() => {
        return registerRefreshHandler(loadData);
    }, [registerRefreshHandler, loadData]);

    // 本月进货额
    const thisMonthPurchase = useMemo(() => {
        const now = dayjs();
        return purchases
            .filter((p) => dayjs(p.purchase_date).isSame(now, 'month'))
            .reduce((sum, p) => sum + (p.total_amount ?? 0), 0);
    }, [purchases]);

    // 库存 Top8
    const topStock = useMemo(() => {
        return [...inventory]
            .filter((i) => i.stock_qty > 0)
            .sort((a, b) => (b.stock_qty ?? 0) - (a.stock_qty ?? 0))
            .slice(0, 8);
    }, [inventory]);

    const recentPurchases = useMemo(() => purchases.slice(0, 5), [purchases]);
    const recentLogs = useMemo(() => logs.slice(0, 8), [logs]);

    return (
        <div style={{padding: 12}}>
            {/* 统计卡片 3x2 */}
            <Grid columns={3} gap={8} style={{marginBottom: 12}}>
                <Grid.Item>
                    <Card style={{borderRadius: 8, padding: 6, background: '#fff', textAlign: 'center'}}>
                        <div style={{color: 'rgba(0,0,0,0.45)', fontSize: 11}}>商品总数</div>
                        <div style={{fontSize: 16, fontWeight: 700, color: '#1677ff'}}>{stats.activeProductCount}</div>
                    </Card>
                </Grid.Item>
                <Grid.Item>
                    <Card style={{borderRadius: 8, padding: 6, background: '#fff', textAlign: 'center'}}>
                        <div style={{color: 'rgba(0,0,0,0.45)', fontSize: 11}}>库存总价值</div>
                        <div style={{
                            fontSize: 16,
                            fontWeight: 700
                        }}>¥{(isNaN(stats.totalStockValue) ? 0 : stats.totalStockValue).toFixed(0)}</div>
                    </Card>
                </Grid.Item>
                <Grid.Item>
                    <Card style={{borderRadius: 8, padding: 6, background: '#fff', textAlign: 'center'}}>
                        <div style={{color: 'rgba(0,0,0,0.45)', fontSize: 11}}>库存告警</div>
                        <div style={{
                            fontSize: 16,
                            fontWeight: 700,
                            color: stats.alertCount > 0 ? '#faad14' : '#52c41a'
                        }}>
                            {stats.alertCount}
                        </div>
                    </Card>
                </Grid.Item>
                <Grid.Item>
                    <Card style={{borderRadius: 8, padding: 6, background: '#fff', textAlign: 'center'}}>
                        <div style={{color: 'rgba(0,0,0,0.45)', fontSize: 11}}>缺货商品</div>
                        <div style={{
                            fontSize: 16,
                            fontWeight: 700,
                            color: stats.outOfStockCount > 0 ? '#ff4d4f' : '#52c41a'
                        }}>
                            {stats.outOfStockCount}
                        </div>
                    </Card>
                </Grid.Item>
                <Grid.Item>
                    <Card style={{borderRadius: 8, padding: 6, background: '#fff', textAlign: 'center'}}>
                        <div style={{color: 'rgba(0,0,0,0.45)', fontSize: 11}}>本月进货</div>
                        <div style={{
                            fontSize: 16,
                            fontWeight: 700
                        }}>¥{(isNaN(thisMonthPurchase) ? 0 : thisMonthPurchase).toFixed(0)}</div>
                    </Card>
                </Grid.Item>
                <Grid.Item>
                    <Card style={{borderRadius: 8, padding: 6, background: '#fff', textAlign: 'center'}}>
                        <div style={{color: 'rgba(0,0,0,0.45)', fontSize: 11}}>毛利估算</div>
                        <div style={{
                            fontSize: 16,
                            fontWeight: 700,
                            color: stats.grossProfitEstimate > 0 ? '#52c41a' : '#ff4d4f',
                        }}>
                            ¥{(isNaN(stats.grossProfitEstimate) ? 0 : stats.grossProfitEstimate).toFixed(0)}
                        </div>
                    </Card>
                </Grid.Item>
            </Grid>

            {/* 库存告警 */}
            {stats.alertProducts.length > 0 && (
                <Card title="库存告警" style={{borderRadius: 8, marginBottom: 12}}>
                    <List>
                        {stats.alertProducts.map((item) => {
                            const pct = Math.round((item.stock_qty / item.alert_threshold) * 100);
                            const barColor = pct <= 30 ? '#ff4d4f' : pct <= 60 ? '#faad14' : '#1677ff';
                            return (
                                <List.Item key={item.product_id}>
                                    <div style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        marginBottom: 4
                                    }}>
                                        <span style={{fontWeight: 500}}>{item.name}</span>
                                        <span style={{fontSize: 12, color: 'rgba(0,0,0,0.45)'}}>
                      {item.stock_qty}/{item.alert_threshold} {item.min_unit}
                    </span>
                                    </div>
                                    <ProgressBar
                                        percent={pct}
                                        style={{'--fill-color': barColor, '--track-width': '6px'}}
                                    />
                                    {item.stock_qty === 0 && (
                                        <Tag color="danger" style={{fontSize: 10, marginTop: 4}}>缺货</Tag>
                                    )}
                                </List.Item>
                            );
                        })}
                    </List>
                </Card>
            )}

            {/* 库存 Top 8 */}
            {topStock.length > 0 && (
                <Card title="库存 Top 8" style={{borderRadius: 8, marginBottom: 12}}>
                    <List>
                        {topStock.map((item, idx) => (
                            <List.Item key={item.product_id}>
                                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                                    <div>
                                        <span style={{
                                            color: 'rgba(0,0,0,0.35)',
                                            fontSize: 12,
                                            marginRight: 6
                                        }}>{idx + 1}.</span>
                                        <span>{item.name}</span>
                                        <span style={{
                                            color: 'rgba(0,0,0,0.45)',
                                            fontSize: 12,
                                            marginLeft: 6
                                        }}>{item.spec}</span>
                                    </div>
                                    <span style={{fontWeight: 600}}>
                    {item.stock_qty} {item.min_unit}
                  </span>
                                </div>
                            </List.Item>
                        ))}
                    </List>
                </Card>
            )}

            {/* 最近进货 */}
            {recentPurchases.length > 0 && (
                <Card title="最近进货" style={{borderRadius: 8, marginBottom: 12}}>
                    <List>
                        {recentPurchases.map((p) => (
                            <List.Item key={p.id}>
                                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                                    <span style={{fontSize: 14}}>{getProductName(p.product_id)}</span>
                                    <span style={{
                                        fontWeight: 600,
                                        color: '#1677ff'
                                    }}>¥{(p.total_amount == null || isNaN(p.total_amount) ? 0 : p.total_amount).toFixed(2)}</span>
                                </div>
                                <div style={{fontSize: 12, color: 'rgba(0,0,0,0.45)', marginTop: 2}}>
                                    {dayjs(p.purchase_date).format('MM-DD')} | {p.unit} x{p.quantity}
                                </div>
                            </List.Item>
                        ))}
                    </List>
                </Card>
            )}

            {/* 最近变动 */}
            {recentLogs.length > 0 && (
                <Card title="最近变动" style={{borderRadius: 8, marginBottom: 12}}>
                    <List>
                        {recentLogs.map((log) => {
                            const info = typeLabels[log.type] ?? {text: log.type, color: 'default'};
                            return (
                                <List.Item key={log.id}>
                                    <div style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center'
                                    }}>
                                        <div style={{display: 'flex', alignItems: 'center', gap: 6}}>
                                            <Tag
                                                color={info.color === 'green' ? 'success' : info.color === 'orange' ? 'warning' : 'primary'}
                                                style={{fontSize: 11}}>
                                                {info.text}
                                            </Tag>
                                            <span style={{fontSize: 13}}>{getProductName(log.product_id)}</span>
                                        </div>
                                        <span style={{
                                            fontWeight: 600,
                                            color: log.change_qty > 0 ? '#52c41a' : '#ff4d4f'
                                        }}>
                      {log.change_qty > 0 ? '+' : ''}{log.change_qty}
                    </span>
                                    </div>
                                    <div style={{fontSize: 12, color: 'rgba(0,0,0,0.45)', marginTop: 2}}>
                                        {log.before_qty} → {log.after_qty} | {dayjs(log.create_time).format('MM-DD HH:mm')}
                                    </div>
                                </List.Item>
                            );
                        })}
                    </List>
                </Card>
            )}
        </div>
    );
}
