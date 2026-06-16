import {useEffect} from 'react';
import {Routes, Route, useNavigate, useLocation} from 'react-router-dom';
// Desktop
import DesktopAppLayout from '@/components/desktop/AppLayout';
import DesktopDashboard from '@/pages/desktop/Dashboard';
import DesktopProducts from '@/pages/desktop/Products';
import DesktopSuppliers from '@/pages/desktop/Suppliers';
import DesktopInventory from '@/pages/desktop/Inventory';
import DesktopPurchases from '@/pages/desktop/Purchases';
import DesktopStockLogs from '@/pages/desktop/StockLogs';
// Mobile
import MobileLayout from '@/components/mobile/MobileLayout';
import MobileDashboard from '@/pages/mobile/Dashboard';
import MobileProducts from '@/pages/mobile/Products';
import MobileSuppliers from '@/pages/mobile/Suppliers';
import MobileInventory from '@/pages/mobile/Inventory';
import MobilePurchases from '@/pages/mobile/Purchases';
import MobileStockLogs from '@/pages/mobile/StockLogs';

function MobileRedirect() {
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        if (location.pathname === '/') {
            const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
                navigator.userAgent,
            );
            if (isMobile) {
                navigate('/m', {replace: true});
            }
        }
    }, [location.pathname, navigate]);

    return null;
}

export default function App() {
    return (
        <>
            <MobileRedirect/>
            <Routes>
                {/* Desktop routes */}
                <Route element={<DesktopAppLayout/>}>
                    <Route path="/" element={<DesktopDashboard/>}/>
                    <Route path="/products" element={<DesktopProducts/>}/>
                    <Route path="/suppliers" element={<DesktopSuppliers/>}/>
                    <Route path="/inventory" element={<DesktopInventory/>}/>
                    <Route path="/purchases" element={<DesktopPurchases/>}/>
                    <Route path="/stock_logs" element={<DesktopStockLogs/>}/>
                </Route>
                {/* Mobile routes */}
                <Route path="/m" element={<MobileLayout/>}>
                    <Route index element={<MobileDashboard/>}/>
                    <Route path="products" element={<MobileProducts/>}/>
                    <Route path="suppliers" element={<MobileSuppliers/>}/>
                    <Route path="inventory" element={<MobileInventory/>}/>
                    <Route path="purchases" element={<MobilePurchases/>}/>
                    <Route path="stock_logs" element={<MobileStockLogs/>}/>
                </Route>
            </Routes>
        </>
    );
}
