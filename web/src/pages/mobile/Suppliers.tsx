import {useCallback, useEffect, useState} from 'react';
import {Button, Dialog, Empty, List, Switch, Tag, Toast} from 'antd-mobile';
import {AddOutline} from 'antd-mobile-icons';
import type {Supplier, CreateSupplierBody} from '@/types';
import {suppliersApi} from '@/api/suppliers';
import {useSupplierStore} from '@/stores/useSupplierStore';
import MobileSupplierForm from '@/components/mobile/SupplierForm';
import SwipeableListItem from '@/components/mobile/SwipeableListItem';
import {useRefresh} from '@/components/mobile/MobileLayout';

export default function MobileSuppliers() {
    const {suppliers, includeDisabled, loading, setIncludeDisabled, fetchSuppliers} =
        useSupplierStore();
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<Supplier | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const {registerRefreshHandler} = useRefresh();

    const loadData = useCallback(async () => {
        await fetchSuppliers();
    }, [fetchSuppliers]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    useEffect(() => {
        return registerRefreshHandler(loadData);
    }, [registerRefreshHandler, loadData]);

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
                Toast.show({icon: 'success', content: '供货商更新成功'});
            } else {
                await suppliersApi.create(values);
                Toast.show({icon: 'success', content: '供货商创建成功'});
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
        Dialog.confirm({
            title: `确认${actionText}`,
            content: `确定要对供货商「${record.name}」执行${actionText}操作吗？`,
            confirmText: '确认',
            onConfirm: async () => {
                try {
                    await suppliersApi.update(record.id, {
                        name: record.name,
                        contact_person: record.contact_person,
                        phone: record.phone,
                        address: record.address,
                        status: newStatus,
                    });
                    Toast.show({icon: 'success', content: `${actionText}成功`});
                    loadData();
                } catch {
                    // error handled by interceptor
                }
            },
        });
    };

    return (
        <div style={{padding: '8px 12px'}}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12}}>
                <div style={{display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'rgba(0,0,0,0.45)'}}>
                    <span>显示停用</span>
                    <Switch checked={includeDisabled} onChange={setIncludeDisabled}
                            style={{'--height': '20px', '--width': '36px'}}/>
                </div>
                <div style={{display: 'flex', alignItems: 'center', gap: 8}}>
                    <span style={{fontSize: 12, color: 'rgba(0,0,0,0.45)'}}>左滑操作</span>
                    <Button size="small" color="primary" onClick={handleAdd}>
                        <span style={{display: 'inline-flex', alignItems: 'center', gap: 3}}>
                            <AddOutline/> 新增
                        </span>
                    </Button>
                </div>
            </div>

            <List>
                {suppliers.map((item) => (
                    <SwipeableListItem
                        key={item.id}
                        onEdit={() => handleEdit(item)}
                        onDisable={() => handleToggleStatus(item)}
                        disableText={item.status === 1 ? '停止合作' : '恢复合作'}
                        disableColor={item.status === 1 ? '#ff4d4f' : '#1677ff'}
                        description={
                            <div style={{fontSize: 12, color: 'rgba(0,0,0,0.45)'}}>
                                <div>
                                    {item.contact_person && <span>联系人: {item.contact_person}</span>}
                                    {item.phone && (
                                        <span>
                      {item.contact_person ? ' | ' : ''}
                                            <a href={`tel:${item.phone}`} style={{color: '#1677ff'}}>{item.phone}</a>
                    </span>
                                    )}
                                </div>
                                {item.address && <div style={{marginTop: 2}}>{item.address}</div>}
                            </div>
                        }
                    >
                        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                            <span style={{fontWeight: 500}}>{item.name}</span>
                            <Tag color={item.status === 1 ? 'success' : 'default'} style={{fontSize: 11}}>
                                {item.status === 1 ? '合作中' : '停止合作'}
                            </Tag>
                        </div>
                    </SwipeableListItem>
                ))}
            </List>

            {suppliers.length === 0 && !loading && (
                <Empty description="暂无供货商数据" style={{padding: 32}}/>
            )}

            <MobileSupplierForm
                open={modalOpen}
                editing={editing}
                loading={submitting}
                onCancel={() => setModalOpen(false)}
                onSubmit={handleSubmit}
            />
        </div>
    );
}
