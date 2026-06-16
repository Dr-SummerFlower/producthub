import {create} from 'zustand';
import type {StockLog, StockLogQuery} from '@/types';
import {stockLogsApi} from '@/api/stockLogs';

interface StockLogState {
    stockLogs: StockLog[];
    filters: StockLogQuery;
    loading: boolean;
    setFilters: (filters: Partial<StockLogQuery>) => void;
    fetchStockLogs: () => Promise<void>;
}

export const useStockLogStore = create<StockLogState>((set, get) => ({
    stockLogs: [],
    filters: {},
    loading: false,
    setFilters: (filters) =>
        set((state) => ({filters: {...state.filters, ...filters}})),
    fetchStockLogs: async () => {
        set({loading: true});
        try {
            const {filters} = get();
            const stockLogs = await stockLogsApi.list(filters);
            set({stockLogs, loading: false});
        } catch {
            set({loading: false});
        }
    },
}));
