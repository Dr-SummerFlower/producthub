import {useCallback, useEffect, useState} from 'react';
import {Card, Empty, Grid, List, ProgressBar, SearchBar, Switch, Tag, Toast} from 'antd-mobile';
import {useNavigate} from 'react-router-dom';
import type {InventoryWithProduct, DeductBody} from '@/types';
import {inventoryApi} from '@/api/inventory';
import {useInventoryStore} from '@/stores/useInventoryStore';
import {useInventoryStats} from '@/hooks/useInventoryStats';
import {getStockLevelColor} from '@/components/shared/constants';
import PriceAdjustPopup from '@/components/mobile/PriceAdjustPopup';
import StockDeductPopup from '@/components/mobile/StockDeductPopup';
import SwipeableListItem from '@/components/mobile/SwipeableListItem';
import {useRefresh} from '@/components/mobile/MobileLayout';
import dayjs from 'dayjs';

export default function MobileInventory() {
    const navigate = useNavigate();
    const {inventory, keyword, includeDisabled, loading, setKeyword, setIncludeDisabled, fetchInventory} =
        useInventoryStore();
    const [searchValue, setSearchValue] = useState(keyword);
    const [priceModalOpen, setPriceModalOpen] = useState(false);
    const [deductModalOpen, setDeductModalOpen] = useState(false);
    const [activeRecord, setActiveRecord] = useState<InventoryWithProduct | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const stats = useInventoryStats(inventory);
    const {registerRefreshHandler} = useRefresh();

    const loadData = useCallback(async () => {
        await fetchInventory();
    }, [fetchInventory]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    useEffect(() => {
        return registerRefreshHandler(loadData);
    }, [registerRefreshHandler, loadData]);

    const handleSearch = (val: string) => {
        setSearchValue(val);
        setKeyword(val);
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
            Toast.show({icon: 'success', content: '调价成功'});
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
            Toast.show({icon: 'success', content: '扣减成功'});
            setDeductModalOpen(false);
            loadData();
        } catch {
            // error handled by interceptor
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div style={{padding: '8px 12px'}}>
            {/* 统计卡片 */}
            <Grid columns={2} gap={8} style={{marginBottom: 8}}>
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
                        <div style={{color: 'rgba(0,0,0,0.45)', fontSize: 11}}>销售总价值</div>
                        <div style={{
                            fontSize: 16,
                            fontWeight: 700
                        }}>¥{(isNaN(stats.totalSellValue) ? 0 : stats.totalSellValue).toFixed(0)}</div>
                    </Card>
                </Grid.Item>
                <Grid.Item>
                    <Card style={{borderRadius: 8, padding: 6, background: '#fff', textAlign: 'center'}}>
                        <div style={{color: 'rgba(0,0,0,0.45)', fontSize: 11}}>毛利估算</div>
                        <div style={{
                            fontSize: 16,
                            fontWeight: 700,
                            color: stats.grossProfitEstimate > 0 ? '#52c41a' : '#ff4d4f'
                        }}>
                            ¥{(isNaN(stats.grossProfitEstimate) ? 0 : stats.grossProfitEstimate).toFixed(0)}
                        </div>
                    </Card>
                </Grid.Item>
                <Grid.Item>
                    <Card style={{borderRadius: 8, padding: 6, background: '#fff', textAlign: 'center'}}>
                        <div style={{color: 'rgba(0,0,0,0.45)', fontSize: 11}}>告警商品</div>
                        <div style={{
                            fontSize: 16,
                            fontWeight: 700,
                            color: stats.alertCount > 0 ? '#faad14' : '#52c41a'
                        }}>
                            {stats.alertCount}
                        </div>
                    </Card>
                </Grid.Item>
            </Grid>

            <div style={{display: 'flex', gap: 8, marginBottom: 8}}>
                <SearchBar
                    placeholder="搜索商品名称/规格"
                    value={searchValue}
                    onSearch={handleSearch}
                    onChange={setSearchValue}
                    style={{flex: 1}}
                />
            </div>

            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8}}>
                <div style={{display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'rgba(0,0,0,0.45)'}}>
                    <span>显示停用</span>
                    <Switch checked={includeDisabled} onChange={setIncludeDisabled}
                            style={{'--height': '20px', '--width': '36px'}}/>
                    <span style={{marginLeft: 4}}>左滑操作</span>
                </div>
                <a onClick={() => navigate('/m/stock_logs')} style={{fontSize: 13}}>
                    库存流水 →
                </a>
            </div>

            <List>
                {inventory.map((item) => {
                    const hasThreshold = item.alert_threshold > 0;
                    const pct = hasThreshold ? Math.round((item.stock_qty / item.alert_threshold) * 100) : 0;
                    const isAlert = hasThreshold && item.stock_qty <= item.alert_threshold;
                    const margin = item.cost_price > 0 && item.sell_price != null && !isNaN(item.sell_price) && !isNaN(item.cost_price)
                        ? ((item.sell_price - item.cost_price) / item.cost_price * 100).toFixed(0)
                        : null;

                    return (
                        <SwipeableListItem
                            key={item.product_id}
                            onEdit={() => handlePriceAdjust(item)}
                            onDisable={item.status === 1 ? () => handleDeduct(item) : undefined}
                            disableText="上架扣减"
                            disableColor="#52c41a"
                            description={
                                <div style={{fontSize: 12, color: 'rgba(0,0,0,0.45)'}}>
                                    {/* 库存进度条 */}
                                    {hasThreshold && (
                                        <div style={{marginBottom: 4}}>
                                            <ProgressBar
                                                percent={Math.min(pct, 100)}
                                                style={{
                                                    '--fill-color': getStockLevelColor(pct),
                                                    '--track-width': '4px'
                                                }}
                                            />
                                            <span
                                                style={{fontSize: 11}}>库存: {item.stock_qty} / 阈值: {item.alert_threshold} {item.min_unit}</span>
                                        </div>
                                    )}
                                    {!hasThreshold && (
                                        <div>
                                            库存: <span
                                            style={{fontWeight: 600, color: item.stock_qty === 0 ? '#ff4d4f' : '#333'}}>
                        {item.stock_qty}
                      </span> {item.min_unit}
                                        </div>
                                    )}
                                    <div>
                                        成本:
                                        ¥{(item.cost_price == null || isNaN(item.cost_price) ? 0 : item.cost_price).toFixed(2)}
                                        {' / '}售价:
                                        ¥{(item.sell_price == null || isNaN(item.sell_price) ? 0 : item.sell_price).toFixed(2)}
                                        {margin && <span style={{color: '#52c41a'}}> (毛利{margin}%)</span>}
                                    </div>
                                    {item.last_purchase_time && (
                                        <div>最后进货: {dayjs(item.last_purchase_time).format('MM-DD')}</div>
                                    )}
                                </div>
                            }
                        >
                            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                                <div>
                                    <span style={{fontWeight: 500}}>{item.name}</span>
                                    <span style={{
                                        color: 'rgba(0,0,0,0.45)',
                                        fontSize: 12,
                                        marginLeft: 6
                                    }}>{item.spec}</span>
                                </div>
                                <div style={{display: 'flex', alignItems: 'center', gap: 4}}>
                                    {isAlert && <Tag color="warning" style={{fontSize: 10}}>低库存</Tag>}
                                    <Tag color={item.status === 1 ? 'success' : 'default'} style={{fontSize: 11}}>
                                        {item.status === 1 ? '启用' : '停用'}
                                    </Tag>
                                </div>
                            </div>
                        </SwipeableListItem>
                    );
                })}
            </List>

            {inventory.length === 0 && !loading && (
                <Empty description="暂无库存数据" style={{padding: 32}}/>
            )}

            <PriceAdjustPopup
                open={priceModalOpen}
                record={activeRecord}
                loading={submitting}
                onCancel={() => setPriceModalOpen(false)}
                onSubmit={handlePriceSubmit}
            />
            <StockDeductPopup
                open={deductModalOpen}
                record={activeRecord}
                loading={submitting}
                onCancel={() => setDeductModalOpen(false)}
                onSubmit={handleDeductSubmit}
            />
        </div>
    );
}
