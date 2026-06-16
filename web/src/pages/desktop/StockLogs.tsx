import {useCallback, useEffect, useState} from 'react';
import {Button, Card, DatePicker, Empty, Radio, Select, Space, Table, Tag, Timeline} from 'antd';
import {UnorderedListOutlined, NodeIndexOutlined} from '@ant-design/icons';
import type {ColumnsType} from 'antd/es/table';
import type {StockLog} from '@/types';
import {useStockLogStore} from '@/stores/useStockLogStore';
import {typeLabels} from '@/components/shared/constants';
import {useNameResolver} from '@/hooks/useNameResolver';
import dayjs from 'dayjs';

const {RangePicker} = DatePicker;

export default function StockLogs() {
    const {stockLogs, filters, loading, setFilters, fetchStockLogs} = useStockLogStore();
    const {products, getProductName} = useNameResolver();
    const [viewMode, setViewMode] = useState<'table' | 'timeline'>('table');

    const loadData = useCallback(() => {
        fetchStockLogs();
    }, [fetchStockLogs]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleDateChange = (
        dates: [dayjs.Dayjs | null, dayjs.Dayjs | null] | null,
    ) => {
        if (dates && dates[0] && dates[1]) {
            setFilters({
                start_time: dates[0].format('YYYY-MM-DD'),
                end_time: dates[1].format('YYYY-MM-DD'),
            });
        } else {
            setFilters({start_time: undefined, end_time: undefined});
        }
    };

    const productOptions = products.map((p) => ({
        value: p.id,
        label: `${p.name}${p.spec ? ` (${p.spec})` : ''}`,
    }));

    const columns: ColumnsType<StockLog> = [
        {
            title: '商品名称',
            dataIndex: 'product_id',
            key: 'product_id',
            width: 160,
            ellipsis: true,
            render: (id: number) => getProductName(id),
        },
        {
            title: '变动类型',
            dataIndex: 'type',
            key: 'type',
            width: 100,
            render: (type: string) => {
                const info = typeLabels[type] ?? {text: type, color: 'default'};
                return <Tag color={info.color}>{info.text}</Tag>;
            },
        },
        {
            title: '变动数量',
            dataIndex: 'change_qty',
            key: 'change_qty',
            width: 100,
            align: 'right',
            render: (v: number) => (
                <span style={{color: v > 0 ? '#52c41a' : '#ff4d4f', fontWeight: 600}}>
          {v > 0 ? '+' : ''}{v}
        </span>
            ),
        },
        {title: '变动前', dataIndex: 'before_qty', key: 'before_qty', width: 80, align: 'right'},
        {title: '变动后', dataIndex: 'after_qty', key: 'after_qty', width: 80, align: 'right'},
        {title: '关联单号', dataIndex: 'related_no', key: 'related_no', width: 140},
        {title: '操作人', dataIndex: 'operator', key: 'operator', width: 100},
        {
            title: '时间',
            dataIndex: 'create_time',
            key: 'create_time',
            width: 170,
            render: (v: string) => dayjs(v).format('YYYY-MM-DD HH:mm:ss'),
        },
    ];

    return (
        <Card
            title="库存变动流水"
            extra={
                <Space>
                    <Select
                        placeholder="选择商品"
                        allowClear
                        showSearch
                        filterOption={(input, option) =>
                            (option?.label as string)?.toLowerCase().includes(input.toLowerCase())
                        }
                        style={{width: 200}}
                        value={filters.product_id}
                        onChange={(v) => setFilters({product_id: v ?? undefined})}
                        options={productOptions}
                    />
                    <Select
                        placeholder="变动类型"
                        allowClear
                        style={{width: 130}}
                        value={filters.type}
                        onChange={(v) => setFilters({type: v})}
                        options={[
                            {value: 'purchase_in', label: '进货入库'},
                            {value: 'shelf_out', label: '上架扣减'},
                        ]}
                    />
                    <RangePicker
                        onChange={handleDateChange}
                        value={
                            filters.start_time && filters.end_time
                                ? [dayjs(filters.start_time), dayjs(filters.end_time)]
                                : null
                        }
                    />
                    <Button onClick={loadData}>查询</Button>
                    <Radio.Group
                        value={viewMode}
                        onChange={(e) => setViewMode(e.target.value)}
                        optionType="button"
                        buttonStyle="solid"
                        size="small"
                    >
                        <Radio.Button value="table"><UnorderedListOutlined/></Radio.Button>
                        <Radio.Button value="timeline"><NodeIndexOutlined/></Radio.Button>
                    </Radio.Group>
                </Space>
            }
        >
            {viewMode === 'table' ? (
                <Table
                    columns={columns}
                    dataSource={stockLogs}
                    rowKey="id"
                    loading={loading}
                    pagination={{pageSize: 20, showSizeChanger: true, showTotal: (t) => `共 ${t} 条`}}
                    size="middle"
                    scroll={{x: 1000}}
                    locale={{emptyText: <Empty description="暂无变动记录"/>}}
                />
            ) : (
                stockLogs.length === 0 ? (
                    <Empty description="暂无变动记录" style={{padding: 32}}/>
                ) : (
                    <Timeline
                        items={stockLogs.map((log) => {
                            const info = typeLabels[log.type] ?? {text: log.type, color: 'default'};
                            return {
                                key: log.id,
                                color: log.change_qty > 0 ? 'green' : 'red',
                                children: (
                                    <div>
                                        <div style={{display: 'flex', alignItems: 'center', gap: 8}}>
                                            <Tag color={info.color}>{info.text}</Tag>
                                            <span style={{
                                                fontWeight: 600,
                                                color: log.change_qty > 0 ? '#52c41a' : '#ff4d4f'
                                            }}>
                        {log.change_qty > 0 ? '+' : ''}{log.change_qty}
                      </span>
                                            <span style={{fontWeight: 500}}>{getProductName(log.product_id)}</span>
                                        </div>
                                        <div style={{fontSize: 12, color: 'rgba(0,0,0,0.45)', marginTop: 4}}>
                                            {log.before_qty} → {log.after_qty}
                                            {log.related_no && ` | ${log.related_no}`}
                                            {log.operator && ` | ${log.operator}`}
                                            {' | '}{dayjs(log.create_time).format('YYYY-MM-DD HH:mm:ss')}
                                        </div>
                                    </div>
                                ),
                            };
                        })}
                    />
                )
            )}
        </Card>
    );
}
