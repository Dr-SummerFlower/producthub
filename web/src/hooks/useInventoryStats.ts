import {useMemo} from 'react';
import type {InventoryWithProduct} from '@/types';

export interface InventoryStats {
    totalStockValue: number;
    totalSellValue: number;
    grossProfitEstimate: number;
    alertCount: number;
    outOfStockCount: number;
    activeProductCount: number;
    disabledProductCount: number;
    alertProducts: InventoryWithProduct[];
    outOfStockProducts: InventoryWithProduct[];
}

export function useInventoryStats(inventory: InventoryWithProduct[] | null): InventoryStats {
    return useMemo(() => {
        const items = inventory ?? [];
        let totalStockValue = 0;
        let totalSellValue = 0;
        let alertCount = 0;
        let outOfStockCount = 0;
        let activeProductCount = 0;
        let disabledProductCount = 0;
        const alertProducts: InventoryWithProduct[] = [];
        const outOfStockProducts: InventoryWithProduct[] = [];

        for (const item of items) {
            const qty = item.stock_qty ?? 0;
            const cost = item.cost_price ?? 0;
            const sell = item.sell_price ?? 0;
            totalStockValue += qty * cost;
            totalSellValue += qty * sell;

            if (item.status === 1) {
                activeProductCount++;
            } else {
                disabledProductCount++;
            }

            if (item.stock_qty === 0 && item.status === 1) {
                outOfStockCount++;
                outOfStockProducts.push(item);
            }

            if (item.alert_threshold > 0 && item.stock_qty <= item.alert_threshold && item.status === 1) {
                alertCount++;
                alertProducts.push(item);
            }
        }

        // 按紧急程度排序（库存/阈值比越低越紧急）
        alertProducts.sort(
            (a, b) => (a.stock_qty ?? 0) / a.alert_threshold - (b.stock_qty ?? 0) / b.alert_threshold,
        );

        return {
            totalStockValue,
            totalSellValue,
            grossProfitEstimate: totalSellValue - totalStockValue,
            alertCount,
            outOfStockCount,
            activeProductCount,
            disabledProductCount,
            alertProducts,
            outOfStockProducts,
        };
    }, [inventory]);
}
