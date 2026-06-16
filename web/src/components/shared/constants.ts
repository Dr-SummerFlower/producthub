export const typeLabels: Record<string, { text: string; color: string }> = {
    purchase_in: {text: '进货入库', color: 'green'},
    shelf_out: {text: '上架扣减', color: 'orange'},
    sale_out: {text: '销售出库', color: 'blue'},
};

export const statusLabels: Record<number, { text: string; color: string }> = {
    1: {text: '启用', color: 'success'},
    0: {text: '停用', color: 'default'},
};

export const supplierStatusLabels: Record<number, { text: string; color: string }> = {
    1: {text: '合作中', color: 'success'},
    0: {text: '停止合作', color: 'default'},
};

/**
 * 根据库存百分比返回颜色
 * @param percent 库存/告警阈值百分比（0-100+）
 */
export function getStockLevelColor(percent: number): string {
    if (percent <= 30) return '#ff4d4f';   // 红色 - 危险
    if (percent <= 60) return '#faad14';   // 橙色 - 警告
    return '#1677ff';                       // 蓝色 - 正常
}

/**
 * 格式化金额显示
 */
export function formatMoney(amount: number): string {
    return `¥${amount.toFixed(2)}`;
}

/**
 * 计算距今天数
 */
export function daysAgo(dateStr: string | null | undefined): string {
    if (!dateStr) return '';
    const diff = Math.floor(
        (Date.now() - new Date(dateStr).getTime()) / (1000 * 60 * 60 * 24),
    );
    if (diff === 0) return '今天';
    if (diff === 1) return '昨天';
    return `${diff}天前`;
}
