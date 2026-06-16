import {create} from 'zustand';
import type {Product} from '@/types';
import {productsApi} from '@/api/products';

interface ProductState {
    products: Product[];
    keyword: string;
    includeDisabled: boolean;
    loading: boolean;
    setKeyword: (keyword: string) => void;
    setIncludeDisabled: (include: boolean) => void;
    fetchProducts: () => Promise<void>;
}

export const useProductStore = create<ProductState>((set, get) => ({
    products: [],
    keyword: '',
    includeDisabled: false,
    loading: false,
    setKeyword: (keyword) => set({keyword}),
    setIncludeDisabled: (includeDisabled) => set({includeDisabled}),
    fetchProducts: async () => {
        set({loading: true});
        try {
            const {keyword, includeDisabled} = get();
            const products = await productsApi.list(keyword, includeDisabled);
            set({products, loading: false});
        } catch {
            set({loading: false});
        }
    },
}));
