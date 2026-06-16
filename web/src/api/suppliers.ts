import client from './client';
import type {Supplier, CreateSupplierBody, UpdateSupplierBody} from '@/types';

export const suppliersApi = {
    list: (includeDisabled?: boolean): Promise<Supplier[]> => {
        const params: Record<string, string> = {};
        if (includeDisabled) params.include_disabled = '1';
        return client.get('/suppliers', {params});
    },

    getById: (id: number): Promise<Supplier> => {
        return client.get(`/suppliers/${id}`);
    },

    create: (data: CreateSupplierBody): Promise<Supplier> => {
        return client.post('/suppliers', data);
    },

    update: (id: number, data: UpdateSupplierBody): Promise<void> => {
        return client.put(`/suppliers/${id}`, data);
    },
};
