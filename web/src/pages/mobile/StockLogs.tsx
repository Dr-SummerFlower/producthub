import {useCallback, useEffect, useState} from 'react';
import {Button, DatePicker, Empty, List, Picker, Tag} from 'antd-mobile';
import {useNavigate} from 'react-router-dom';
import {LeftOutline} from 'antd-mobile-icons';
import {useStockLogStore} from '@/stores/useStockLogStore';
import {typeLabels} from '@/components/shared/constants';
import {useNameResolver} from '@/hooks/useNameResolver';
import {useRefresh} from '@/components/mobile/MobileLayout';
import dayjs from 'dayjs';

const typeOptions = [
    [
        {label: '全部', value: ''},
        {label: '进货入库', value: 'purchase_in'},
        {label: '上架扣减', value: 'shelf_out'},
    ],
];

export default function MobileStockLogs() {
    const navigate = useNavigate();
    const {stockLogs, filters, loading, setFilters, fetchStockLogs} = useStockLogStore();
    const {products, getProductName} = useNameResolver();
    const [typePickerVisible, setTypePickerVisible] = useState(false);
    const [productPickerVisible, setProductPickerVisible] = useState(false);
    const [startDatePickerVisible, setStartDatePickerVisible] = useState(false);
    const [endDatePickerVisible, setEndDatePickerVisible] = useState(false);
    const {registerRefreshHandler} = useRefresh();

    const loadData = useCallback(async () => {
        await fetchStockLogs();
    }, [fetchStockLogs]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    useEffect(() => {
        return registerRefreshHandler(loadData);
    }, [registerRefreshHandler, loadData]);

    const productColumns = [
        [
            {label: '全部', value: ''},
            ...products.map((p) => ({
                label: `${p.name}${p.spec ? ` (${p.spec})` : ''}`,
                value: String(p.id),
            })),
        ],
    ];

    const hasFilter = filters.product_id || filters.type || filters.start_time || filters.end_time;

    return (
        <div style={{padding: '8px 12px'}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12}}>
                <Button size="mini" fill="none" onClick={() => navigate('/m/inventory')}>
                    <LeftOutline/> 返回
                </Button>
            </div>

            {/* Filter bar */}
            <div style={{display: 'flex', gap: 6, marginBottom: 8, flexWrap: 'wrap', alignItems: 'center'}}>
                <Button size="mini" onClick={() => setProductPickerVisible(true)} style={{fontSize: 12}}>
                    {filters.product_id ? getProductName(filters.product_id) : '选择商品'}
                </Button>
                <Picker
                    visible={productPickerVisible}
                    onClose={() => setProductPickerVisible(false)}
                    columns={productColumns}
                    value={[filters.product_id ? String(filters.product_id) : '']}
                    onConfirm={(val) => {
                        const v = val[0] as string;
                        setFilters({product_id: v ? Number(v) : undefined});
                        setProductPickerVisible(false);
                    }}
                />
                <Button size="mini" onClick={() => setTypePickerVisible(true)} style={{fontSize: 12}}>
                    {filters.type ? typeLabels[filters.type]?.text ?? filters.type : '类型'}
                </Button>
                <Picker
                    visible={typePickerVisible}
                    onClose={() => setTypePickerVisible(false)}
                    columns={typeOptions}
                    value={[filters.type ?? '']}
                    onConfirm={(val) => {
                        const v = val[0] as string;
                        setFilters({type: v || undefined});
                        setTypePickerVisible(false);
                    }}
                />
                <Button size="mini" onClick={() => setStartDatePickerVisible(true)} style={{fontSize: 12}}>
                    {filters.start_time ? dayjs(filters.start_time).format('MM-DD') : '开始'}
                </Button>
                <DatePicker
                    visible={startDatePickerVisible}
                    onClose={() => setStartDatePickerVisible(false)}
                    onConfirm={(val) => {
                        setFilters({start_time: dayjs(val).format('YYYY-MM-DD')});
                        setStartDatePickerVisible(false);
                    }}
                />
                <Button size="mini" onClick={() => setEndDatePickerVisible(true)} style={{fontSize: 12}}>
                    {filters.end_time ? dayjs(filters.end_time).format('MM-DD') : '结束'}
                </Button>
                <DatePicker
                    visible={endDatePickerVisible}
                    onClose={() => setEndDatePickerVisible(false)}
                    onConfirm={(val) => {
                        setFilters({end_time: dayjs(val).format('YYYY-MM-DD')});
                        setEndDatePickerVisible(false);
                    }}
                />
                {hasFilter && (
                    <Button size="mini" fill="none" onClick={() => setFilters({})} style={{fontSize: 12}}>
                        清除
                    </Button>
                )}
            </div>

            <List>
                {stockLogs.map((log) => {
                    const info = typeLabels[log.type] ?? {text: log.type, color: 'default'};
                    return (
                        <List.Item
                            key={log.id}
                            description={
                                <div style={{fontSize: 12, color: 'rgba(0,0,0,0.45)'}}>
                                    <div>
                                        {getProductName(log.product_id)}
                                        {log.related_no && ` | 单号: ${log.related_no}`}
                                    </div>
                                    <div>
                                        {log.before_qty} → {log.after_qty}
                                        {log.operator && ` | ${log.operator}`}
                                    </div>
                                    <div>{dayjs(log.create_time).format('YYYY-MM-DD HH:mm:ss')}</div>
                                </div>
                            }
                        >
                            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                                <Tag
                                    color={info.color === 'green' ? 'success' : info.color === 'orange' ? 'warning' : 'primary'}>
                                    {info.text}
                                </Tag>
                                <span style={{fontWeight: 600, color: log.change_qty > 0 ? '#52c41a' : '#ff4d4f'}}>
                  {log.change_qty > 0 ? '+' : ''}{log.change_qty}
                </span>
                            </div>
                        </List.Item>
                    );
                })}
            </List>

            {stockLogs.length === 0 && !loading && (
                <Empty description="暂无变动记录" style={{padding: 32}}/>
            )}
        </div>
    );
}
