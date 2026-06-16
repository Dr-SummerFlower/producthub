import {create} from 'zustand';
import type {InventoryWithProduct} from '@/types';
import {inventoryApi} from '@/api/inventory';

interface InventoryState {
    inventory: InventoryWithProduct[];
    keyword: string;
    includeDisabled: boolean;
    loading: boolean;
    setKeyword: (keyword: string) => void;
    setIncludeDisabled: (include: boolean) => void;
    fetchInventory: () => Promise<void>;
}

export const useInventoryStore = create<InventoryState>((set, get) => ({
    inventory: [],
    keyword: '',
    includeDisabled: false,
    loading: false,
    setKeyword: (keyword) => set({keyword}),
    setIncludeDisabled: (includeDisabled) => set({includeDisabled}),
    fetchInventory: async () => {
        set({loading: true});
        try {
            const {keyword, includeDisabled} = get();
            const inventory = await inventoryApi.list(keyword, includeDisabled);
            set({inventory, loading: false});
        } catch {
            set({loading: false});
        }
    },
}));
