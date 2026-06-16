import {useEffect, useState, useCallback} from 'react';
import type {Product, Supplier} from '@/types';
import {productsApi} from '@/api/products';
import {suppliersApi} from '@/api/suppliers';

// 模块级缓存，避免重复请求
let cachedProducts: Product[] | null = null;
let cachedSuppliers: Supplier[] | null = null;
let cachePromise: Promise<void> | null = null;

async function loadCache() {
    if (cachePromise) return cachePromise;
    cachePromise = Promise.all([
        productsApi.list(undefined, true),
        suppliersApi.list(true),
    ]).then(([products, suppliers]) => {
        cachedProducts = products ?? [];
        cachedSuppliers = suppliers ?? [];
        cachePromise = null;
    }).catch(() => {
        cachePromise = null;
    });
    return cachePromise;
}

export function useNameResolver() {
    const [products, setProducts] = useState<Product[]>(cachedProducts ?? []);
    const [suppliers, setSuppliers] = useState<Supplier[]>(cachedSuppliers ?? []);
    const [loading, setLoading] = useState(false);

    const refresh = useCallback(async () => {
        setLoading(true);
        try {
            await loadCache();
            setProducts(cachedProducts ?? []);
            setSuppliers(cachedSuppliers ?? []);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (!cachedProducts || !cachedSuppliers) {
            refresh();
        }
    }, [refresh]);

    const productMap = new Map(products.map((p) => [p.id, p]));
    const supplierMap = new Map(suppliers.map((s) => [s.id, s]));

    const getProductName = useCallback(
        (id: number): string => {
            const p = productMap.get(id);
            return p ? `${p.name}${p.spec ? ` (${p.spec})` : ''}` : `商品#${id}`;
        },
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [products],
    );

    const getSupplierName = useCallback(
        (id: number): string => {
            const s = supplierMap.get(id);
            return s ? s.name : `供货商#${id}`;
        },
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [suppliers],
    );

    return {
        products,
        suppliers,
        productMap,
        supplierMap,
        getProductName,
        getSupplierName,
        loading,
        refresh,
    };
}
