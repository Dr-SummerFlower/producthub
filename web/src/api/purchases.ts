import client from './client';
import type {PurchaseOrder, CreatePurchaseBody, PurchaseCreateResult} from '@/types';

export const purchasesApi = {
    list: (startDate?: string, endDate?: string): Promise<PurchaseOrder[]> => {
        const params: Record<string, string> = {};
        if (startDate) params.start_date = startDate;
        if (endDate) params.end_date = endDate;
        return client.get('/purchases', {params});
    },

    create: (data: CreatePurchaseBody): Promise<PurchaseCreateResult> => {
        return client.post('/purchases', data);
    },
};
