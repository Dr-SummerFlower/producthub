import {useEffect} from 'react';
import {Layout, Menu, ConfigProvider, App} from 'antd';
import zhCN from 'antd/locale/zh_CN';
import {
    DashboardOutlined,
    ShoppingOutlined,
    TeamOutlined,
    DatabaseOutlined,
    ImportOutlined,
    FileTextOutlined,
} from '@ant-design/icons';
import {Outlet, useNavigate, useLocation} from 'react-router-dom';
import type {MenuProps} from 'antd';
import {setErrorHandler} from '@/api/client';

const {Header, Sider, Content} = Layout;

type MenuItem = Required<MenuProps>['items'][number];

const menuItems: MenuItem[] = [
    {key: '/', icon: <DashboardOutlined/>, label: '仪表盘'},
    {key: '/products', icon: <ShoppingOutlined/>, label: '商品管理'},
    {key: '/suppliers', icon: <TeamOutlined/>, label: '供货商'},
    {key: '/inventory', icon: <DatabaseOutlined/>, label: '库存查询'},
    {key: '/purchases', icon: <ImportOutlined/>, label: '进货管理'},
    {key: '/stock_logs', icon: <FileTextOutlined/>, label: '库存流水'},
];

function AppLayoutInner() {
    const navigate = useNavigate();
    const location = useLocation();
    const {message} = App.useApp();

    useEffect(() => {
        setErrorHandler((msg) => {
            message.error(msg);
        });
    }, [message]);

    const onMenuClick: MenuProps['onClick'] = ({key}) => {
        navigate(key);
    };

    return (
        <Layout style={{minHeight: '100vh'}}>
            <Header
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '0 24px',
                    background: '#fff',
                    borderBottom: '1px solid #f0f0f0',
                    height: 56,
                }}
            >
                <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
                    <div
                        style={{
                            width: 32,
                            height: 32,
                            borderRadius: 6,
                            background: '#1677ff',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#fff',
                            fontSize: 16,
                            fontWeight: 700,
                        }}
                    >
                        P
                    </div>
                    <h1
                        style={{
                            color: 'rgba(0,0,0,0.88)',
                            fontSize: 17,
                            fontWeight: 600,
                            margin: 0,
                            whiteSpace: 'nowrap',
                        }}
                    >
                        商品库存管理系统
                    </h1>
                </div>
            </Header>
            <Layout>
                <Sider
                    width={200}
                    theme="light"
                    style={{
                        borderRight: '1px solid #f0f0f0',
                    }}
                >
                    <Menu
                        mode="inline"
                        selectedKeys={[location.pathname]}
                        items={menuItems}
                        onClick={onMenuClick}
                        style={{height: '100%', borderRight: 0, paddingTop: 8}}
                    />
                </Sider>
                <Content style={{padding: 24, background: '#f5f5f5', overflow: 'auto'}}>
                    <Outlet/>
                </Content>
            </Layout>
        </Layout>
    );
}

export default function DesktopAppLayout() {
    return (
        <ConfigProvider
            locale={zhCN}
            theme={{
                token: {
                    colorPrimary: '#1677ff',
                    borderRadius: 6,
                },
            }}
        >
            <App>
                <AppLayoutInner/>
            </App>
        </ConfigProvider>
    );
}
