import {useCallback, useEffect, useState} from 'react';
import {Button, DatePicker, Empty, List, Toast} from 'antd-mobile';
import {AddOutline} from 'antd-mobile-icons';
import type {CreatePurchaseBody} from '@/types';
import {purchasesApi} from '@/api/purchases';
import {usePurchaseStore} from '@/stores/usePurchaseStore';
import {useNameResolver} from '@/hooks/useNameResolver';
import MobilePurchaseForm from '@/components/mobile/PurchaseForm';
import {useRefresh} from '@/components/mobile/MobileLayout';
import dayjs from 'dayjs';

export default function MobilePurchases() {
    const {purchases, loading, fetchPurchases, setStartDate, setEndDate} = usePurchaseStore();
    const [modalOpen, setModalOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [startDatePickerVisible, setStartDatePickerVisible] = useState(false);
    const [endDatePickerVisible, setEndDatePickerVisible] = useState(false);
    const [startDate, setStart] = useState('');
    const [endDate, setEnd] = useState('');
    const {getProductName, getSupplierName} = useNameResolver();
    const {registerRefreshHandler} = useRefresh();

    const loadData = useCallback(async () => {
        await fetchPurchases();
    }, [fetchPurchases]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    useEffect(() => {
        return registerRefreshHandler(loadData);
    }, [registerRefreshHandler, loadData]);

    const handleSubmit = async (data: CreatePurchaseBody) => {
        setSubmitting(true);
        try {
            await purchasesApi.create(data);
            Toast.show({icon: 'success', content: '进货单录入成功'});
            setModalOpen(false);
            loadData();
        } catch {
            // error handled by interceptor
        } finally {
            setSubmitting(false);
        }
    };

    const handleClearFilter = () => {
        setStart('');
        setEnd('');
        setStartDate('');
        setEndDate('');
    };

    return (
        <div style={{padding: '8px 12px'}}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12}}>
                <div style={{display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap'}}>
                    <Button
                        size="mini"
                        onClick={() => setStartDatePickerVisible(true)}
                        style={{fontSize: 12}}
                    >
                        {startDate ? dayjs(startDate).format('MM-DD') : '开始日期'}
                    </Button>
                    <DatePicker
                        visible={startDatePickerVisible}
                        onClose={() => setStartDatePickerVisible(false)}
                        onConfirm={(val) => {
                            const v = dayjs(val).format('YYYY-MM-DD');
                            setStart(v);
                            setStartDate(v);
                            setStartDatePickerVisible(false);
                        }}
                    />
                    <span style={{color: 'rgba(0,0,0,0.35)'}}>~</span>
                    <Button
                        size="mini"
                        onClick={() => setEndDatePickerVisible(true)}
                        style={{fontSize: 12}}
                    >
                        {endDate ? dayjs(endDate).format('MM-DD') : '结束日期'}
                    </Button>
                    <DatePicker
                        visible={endDatePickerVisible}
                        onClose={() => setEndDatePickerVisible(false)}
                        onConfirm={(val) => {
                            const v = dayjs(val).format('YYYY-MM-DD');
                            setEnd(v);
                            setEndDate(v);
                            setEndDatePickerVisible(false);
                        }}
                    />
                    {(startDate || endDate) && (
                        <Button size="mini" fill="none" onClick={handleClearFilter} style={{fontSize: 12}}>
                            清除
                        </Button>
                    )}
                </div>
                <Button size="small" color="primary" onClick={() => setModalOpen(true)} style={{flexShrink: 0}}>
                    <span style={{display: 'inline-flex', alignItems: 'center', gap: 3}}>
                        <AddOutline/> 录入
                    </span>
                </Button>
            </div>

            <List>
                {purchases.map((item) => (
                    <List.Item
                        key={item.id}
                        description={
                            <div style={{fontSize: 12, color: 'rgba(0,0,0,0.45)'}}>
                                <div>{getProductName(item.product_id)} — {getSupplierName(item.supplier_id)}</div>
                                <div>
                                    {dayjs(item.purchase_date).format('YYYY-MM-DD')} | {item.unit} x{item.quantity} |
                                    单价:
                                    ¥{(item.unit_price == null || isNaN(item.unit_price) ? 0 : item.unit_price).toFixed(2)}
                                </div>
                                {item.remark && <div>备注: {item.remark}</div>}
                            </div>
                        }
                    >
                        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                            <span style={{fontWeight: 500}}>{item.order_no}</span>
                            <span style={{
                                fontWeight: 700,
                                color: '#1677ff'
                            }}>¥{(item.total_amount == null || isNaN(item.total_amount) ? 0 : item.total_amount).toFixed(2)}</span>
                        </div>
                    </List.Item>
                ))}
            </List>

            {purchases.length === 0 && !loading && (
                <Empty description="暂无进货记录" style={{padding: 32}}/>
            )}

            <MobilePurchaseForm
                open={modalOpen}
                loading={submitting}
                onCancel={() => setModalOpen(false)}
                onSubmit={handleSubmit}
            />
        </div>
    );
}
