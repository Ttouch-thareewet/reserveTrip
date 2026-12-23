import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, HashRouter, Routes, Route, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Layout } from './components/layout';
import { Loading } from './components/common';
import './styles.css';
const Home = React.lazy(() => import('./pages/home').then((m) => ({ default: m.Home })));
const Listing = React.lazy(() => import('./pages/listing').then((m) => ({ default: m.Listing })));
const Detail = React.lazy(() => import('./pages/detail').then((m) => ({ default: m.Detail })));
const BookingForm = React.lazy(() =>
  import('./pages/booking-form').then((m) => ({ default: m.BookingForm })),
);
const Checkout = React.lazy(() =>
  import('./pages/checkout').then((m) => ({ default: m.Checkout })),
);
const Confirmation = React.lazy(() =>
  import('./pages/confirmation').then((m) => ({ default: m.Confirmation })),
);
const Information = React.lazy(() =>
  import('./pages/information').then((m) => ({ default: m.Information })),
);
const MyBooking = React.lazy(() =>
  import('./pages/information').then((m) => ({ default: m.MyBooking })),
);
const NotFound = React.lazy(() =>
  import('./pages/information').then((m) => ({ default: m.NotFound })),
);
const client = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 15_000, refetchOnWindowFocus: true } },
});
// GitHub Pages serves static files without an SPA rewrite rule.
const Router = import.meta.env.VITE_ROUTER_MODE === 'hash' ? HashRouter : BrowserRouter;
function ScrollToTop() {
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
        <ScrollToTop />
        <React.Suspense fallback={<Loading />}>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="boats" element={<Listing />} />
              <Route path="boats/:boatId" element={<Detail />} />
              <Route path="booking/:boatId" element={<BookingForm />} />
              <Route path="checkout/:bookingId" element={<Checkout />} />
              <Route path="confirmation/:bookingId" element={<Confirmation />} />
              <Route path="my-booking" element={<MyBooking />} />
              <Route path="information/:section" element={<Information />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </React.Suspense>
      </Router>
    </QueryClientProvider>
  </React.StrictMode>,
);
