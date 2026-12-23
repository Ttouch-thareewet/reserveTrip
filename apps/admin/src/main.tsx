import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, HashRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Layout } from './components/layout';
import { Overview } from './pages/overview';
import { Bookings } from './pages/bookings';
import { Inventory } from './pages/inventory';
import { Kitchen } from './pages/kitchen';
import './styles.css';
const Router = import.meta.env.VITE_ROUTER_MODE === 'hash' ? HashRouter : BrowserRouter;
const client = new QueryClient({
  defaultOptions: { queries: { staleTime: 3000, retry: 1, refetchOnWindowFocus: true } },
});
function Scroll() {
  const { pathname } = useLocation();
  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={client}>
      <Router>
        <Scroll />
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Overview />} />
            <Route path="bookings" element={<Bookings />} />
            <Route path="inventory" element={<Inventory />} />
            <Route path="kitchen" element={<Kitchen />} />
            <Route
              path="*"
              element={
                <div className="empty">
                  <h2>ไม่พบหน้าที่ต้องการ</h2>
                  <Link className="btn" to="/">
                    กลับภาพรวม
                  </Link>
                </div>
              }
            />
          </Route>
        </Routes>
      </Router>
    </QueryClientProvider>
  </React.StrictMode>,
);
