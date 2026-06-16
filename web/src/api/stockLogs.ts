import client from './client';
import type {StockLog, StockLogQuery} from '@/types';

export const stockLogsApi = {
    list: (params?: StockLogQuery): Promise<StockLog[]> => {
        return client.get('/stock_logs', {params});
    },
};
