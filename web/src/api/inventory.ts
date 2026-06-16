import client from './client';
import type {
    InventoryWithProduct,
    ProductInventory,
    UpdatePriceBody,
    DeductBody,
    StockDeductionResult,
} from '@/types';

export const inventoryApi = {
    list: (keyword?: string, includeDisabled?: boolean): Promise<InventoryWithProduct[]> => {
        const params: Record<string, string> = {};
        if (keyword) params.keyword = keyword;
        if (includeDisabled) params.include_disabled = '1';
        return client.get('/inventory', {params});
    },

    getByProductId: (productId: number): Promise<ProductInventory> => {
        return client.get(`/inventory/${productId}`);
    },

    updatePrice: (productId: number, data: UpdatePriceBody): Promise<void> => {
        return client.put(`/inventory/${productId}/price`, data);
    },

    deduct: (productId: number, data: DeductBody): Promise<StockDeductionResult> => {
        return client.post(`/inventory/${productId}/deduct`, data);
    },
};
