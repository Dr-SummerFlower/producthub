import client from './client';
import type {Product, CreateProductBody, UpdateProductBody} from '@/types';

export const productsApi = {
    list: (keyword?: string, includeDisabled?: boolean): Promise<Product[]> => {
        const params: Record<string, string> = {};
        if (keyword) params.keyword = keyword;
        if (includeDisabled) params.include_disabled = '1';
        return client.get('/products', {params});
    },

    getById: (id: number): Promise<Product> => {
        return client.get(`/products/${id}`);
    },

    create: (data: CreateProductBody): Promise<Product> => {
        return client.post('/products', data);
    },

    update: (id: number, data: UpdateProductBody): Promise<void> => {
        return client.put(`/products/${id}`, data);
    },

    disable: (id: number): Promise<void> => {
        return client.delete(`/products/${id}`);
    },
};
