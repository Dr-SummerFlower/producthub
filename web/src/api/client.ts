import axios from 'axios';
import type {ApiError} from '@/types';

type ErrorHandler = (msg: string) => void;

let errorHandler: ErrorHandler = (msg) => {
    console.error(msg);
};

export function setErrorHandler(handler: ErrorHandler) {
    errorHandler = handler;
}

const client = axios.create({
    baseURL: '/api',
    timeout: 10000,
});

client.interceptors.response.use(
    (response) => response.data,
    (error) => {
        if (axios.isAxiosError(error) && error.response) {
            const data = error.response.data as ApiError;
            const msg = data?.error ?? '请求失败';
            errorHandler(msg);
        } else {
            errorHandler('网络异常，请检查连接');
        }
        return Promise.reject(error);
    },
);

export default client;
