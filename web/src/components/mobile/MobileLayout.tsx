import {
    createContext,
    useContext,
    useEffect,
    useRef,
    useCallback,
} from 'react';
import {NavBar, TabBar, Toast, ConfigProvider, PullToRefresh} from 'antd-mobile';
import zhCN from 'antd-mobile/es/locales/zh-CN';
import {
    AppOutline,
    ShopbagOutline,
    TeamOutline,
    UnorderedListOutline,
    BillOutline,
} from 'antd-mobile-icons';
import {Outlet, useNavigate, useLocation} from 'react-router-dom';
import {setErrorHandler} from '@/api/client';

// RefreshContext: 子页面通过 registerRefreshHandler 注册刷新回调
interface RefreshContextValue {
    registerRefreshHandler: (handler: () => Promise<void>) => void;
}

const RefreshContext = createContext<RefreshContextValue>({
    registerRefreshHandler: () => {
    },
});

export function useRefresh() {
    return useContext(RefreshContext);
}

const tabItems = [
    {key: '/m', title: '首页', icon: <AppOutline/>},
    {key: '/m/products', title: '商品', icon: <ShopbagOutline/>},
    {key: '/m/suppliers', title: '供货商', icon: <TeamOutline/>},
    {key: '/m/inventory', title: '库存', icon: <UnorderedListOutline/>},
    {key: '/m/purchases', title: '进货', icon: <BillOutline/>},
];

const titleMap: Record<string, string> = {
    '/m': '仪表盘',
    '/m/products': '商品管理',
    '/m/suppliers': '供货商',
    '/m/inventory': '库存查询',
    '/m/purchases': '进货管理',
    '/m/stock_logs': '库存流水',
};

export default function MobileLayout() {
    const navigate = useNavigate();
    const location = useLocation();
    const handlersRef = useRef<Set<() => Promise<void>>>(new Set());

    useEffect(() => {
        setErrorHandler((msg) => {
            Toast.show({icon: 'fail', content: msg});
        });
    }, []);

    const registerRefreshHandler = useCallback((handler: () => Promise<void>) => {
        handlersRef.current.add(handler);
        return () => {
            handlersRef.current.delete(handler);
        };
    }, []);

    const onRefresh = useCallback(async () => {
        await Promise.all(
            Array.from(handlersRef.current).map((h) => h().catch(() => {
            })),
        );
    }, []);

    const currentTitle = titleMap[location.pathname] ?? '商品库存管理';
    const activeTab =
        location.pathname === '/m/stock_logs' ? '/m/inventory' : location.pathname;

    return (
        <ConfigProvider locale={zhCN}>
            <div style={{display: 'flex', flexDirection: 'column', minHeight: '100vh', background: '#f5f5f5'}}>
                <NavBar
                    backIcon={null}
                    style={{
                        background: '#fff',
                        borderBottom: '1px solid #eee',
                        '--height': '46px',
                        fontWeight: 600,
                        fontSize: 16,
                        flexShrink: 0,
                    }}
                >
                    {currentTitle}
                </NavBar>

                <div style={{flex: 1, overflow: 'auto', paddingBottom: 50}}>
                    <RefreshContext.Provider value={{registerRefreshHandler}}>
                        <PullToRefresh onRefresh={onRefresh}>
                            <Outlet/>
                        </PullToRefresh>
                    </RefreshContext.Provider>
                </div>

                <div style={{
                    position: 'fixed',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    background: '#fff',
                    borderTop: '1px solid #eee',
                    zIndex: 100,
                }}>
                    <TabBar
                        activeKey={activeTab}
                        onChange={(key) => navigate(key)}
                    >
                        {tabItems.map((item) => (
                            <TabBar.Item key={item.key} icon={item.icon} title={item.title}/>
                        ))}
                    </TabBar>
                </div>
            </div>
        </ConfigProvider>
    );
}
