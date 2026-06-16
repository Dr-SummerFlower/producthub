import {useCallback, useEffect, useState} from 'react';
import {Button, Dialog, Empty, List, SearchBar, Switch, Tag, Toast} from 'antd-mobile';
import {AddOutline} from 'antd-mobile-icons';
import type {Product, CreateProductBody} from '@/types';
import {productsApi} from '@/api/products';
import {useProductStore} from '@/stores/useProductStore';
import MobileProductForm from '@/components/mobile/ProductForm';
import SwipeableListItem from '@/components/mobile/SwipeableListItem';
import {useRefresh} from '@/components/mobile/MobileLayout';

export default function MobileProducts() {
    const {products, keyword, includeDisabled, loading, setKeyword, setIncludeDisabled, fetchProducts} =
        useProductStore();
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<Product | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [searchValue, setSearchValue] = useState(keyword);
    const {registerRefreshHandler} = useRefresh();

    const loadData = useCallback(async () => {
        await fetchProducts();
    }, [fetchProducts]);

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
                Toast.show({icon: 'success', content: '商品更新成功'});
            } else {
                await productsApi.create(values);
                Toast.show({icon: 'success', content: '商品创建成功'});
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
        Dialog.confirm({
            title: '确认停用',
            content: `确定要停用商品「${record.name}」吗？`,
            confirmText: '确认停用',
            onConfirm: async () => {
                try {
                    await productsApi.disable(record.id);
                    Toast.show({icon: 'success', content: '商品已停用'});
                    loadData();
                } catch {
                    // error handled by interceptor
                }
            },
        });
    };

    return (
        <div style={{padding: '8px 12px'}}>
            <div style={{display: 'flex', gap: 8, marginBottom: 12}}>
                <SearchBar
                    placeholder="搜索商品名称/规格"
                    value={searchValue}
                    onSearch={handleSearch}
                    onChange={setSearchValue}
                    style={{flex: 1}}
                />
                <Button
                    size="small"
                    color="primary"
                    onClick={handleAdd}
                    style={{flexShrink: 0}}
                >
                    <span style={{display: 'inline-flex', alignItems: 'center', gap: 3}}>
                        <AddOutline/> 新增
                    </span>
                </Button>
            </div>

            <div style={{
                display: 'flex',
                alignItems: 'center',
                marginBottom: 8,
                gap: 6,
                fontSize: 13,
                color: 'rgba(0,0,0,0.45)'
            }}>
                <span>显示停用</span>
                <Switch checked={includeDisabled} onChange={setIncludeDisabled}
                        style={{'--height': '20px', '--width': '36px'}}/>
                <span style={{marginLeft: 'auto', fontSize: 12}}>共 {products.length} 项 · 左滑操作</span>
            </div>

            <List>
                {products.map((item) => (
                    <SwipeableListItem
                        key={item.id}
                        onEdit={() => handleEdit(item)}
                        onDisable={item.status === 1 ? () => handleDisable(item) : undefined}
                        disableText="停用"
                        description={
                            <div style={{fontSize: 12, color: 'rgba(0,0,0,0.45)'}}>
                                <div>{item.spec} |
                                    单位: {item.min_unit}{item.large_unit && ` / ${item.large_unit}(${item.conversion_rate})`}</div>
                                <div>
                                    {item.shelf_life_days > 0 && <span>保质期: {item.shelf_life_days}天</span>}
                                    {item.shelf_life_days > 0 && item.alert_threshold > 0 && <span> | </span>}
                                    {item.alert_threshold > 0 &&
                                        <span>告警: {item.alert_threshold}{item.min_unit}</span>}
                                </div>
                            </div>
                        }
                    >
                        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                            <span style={{fontWeight: 500}}>{item.name}</span>
                            <Tag color={item.status === 1 ? 'success' : 'default'} style={{fontSize: 11}}>
                                {item.status === 1 ? '启用' : '停用'}
                            </Tag>
                        </div>
                    </SwipeableListItem>
                ))}
            </List>

            {products.length === 0 && !loading && (
                <Empty description="暂无商品数据" style={{padding: 32}}/>
            )}

            <MobileProductForm
                open={modalOpen}
                editing={editing}
                loading={submitting}
                onCancel={() => setModalOpen(false)}
                onSubmit={handleSubmit}
            />
        </div>
    );
}
