import {create} from 'zustand';
import type {Supplier} from '@/types';
import {suppliersApi} from '@/api/suppliers';

interface SupplierState {
    suppliers: Supplier[];
    includeDisabled: boolean;
    loading: boolean;
    setIncludeDisabled: (include: boolean) => void;
    fetchSuppliers: () => Promise<void>;
}

export const useSupplierStore = create<SupplierState>((set, get) => ({
    suppliers: [],
    includeDisabled: false,
    loading: false,
    setIncludeDisabled: (includeDisabled) => set({includeDisabled}),
    fetchSuppliers: async () => {
        set({loading: true});
        try {
            const {includeDisabled} = get();
            const suppliers = await suppliersApi.list(includeDisabled);
            set({suppliers, loading: false});
        } catch {
            set({loading: false});
        }
    },
}));
