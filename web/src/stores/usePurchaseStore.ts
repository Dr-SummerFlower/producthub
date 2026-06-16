import {create} from 'zustand';
import type {PurchaseOrder} from '@/types';
import {purchasesApi} from '@/api/purchases';

interface PurchaseState {
    purchases: PurchaseOrder[];
    startDate: string;
    endDate: string;
    loading: boolean;
    setStartDate: (date: string) => void;
    setEndDate: (date: string) => void;
    fetchPurchases: () => Promise<void>;
}

export const usePurchaseStore = create<PurchaseState>((set, get) => ({
    purchases: [],
    startDate: '',
    endDate: '',
    loading: false,
    setStartDate: (startDate) => set({startDate}),
    setEndDate: (endDate) => set({endDate}),
    fetchPurchases: async () => {
        set({loading: true});
        try {
            const {startDate, endDate} = get();
            const purchases = await purchasesApi.list(startDate, endDate);
            set({purchases, loading: false});
        } catch {
            set({loading: false});
        }
    },
}));
