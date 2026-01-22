import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Protected from './components/Protected';
import AppShell from './components/AppShell';
import MenuPage from './pages/MenuPage';
import OrdersPage from './pages/OrdersPage';
import OrderPage from './pages/OrderPage';
import TrackOrderPage from './pages/TrackOrderPage';
import MyTrackingPage from './pages/MyTrackingPage';
import HomePage from './pages/HomePage';
import TablesPage from './pages/TablesPage';
import { OrderHistoryPage } from './pages/OrderHistoryPage';
import ContactPage from './pages/ContactPage';
import ReservationPage from './pages/ReservationPage';
import ReservationsAdminPage from './pages/ReservationsAdminPage';

export default function App() {
  return (
    <Routes>
      {/* Pages publiques (gèrent leur propre layout/navbar) */}
      <Route path="/" element={<HomePage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/order" element={<OrderPage />} />
      <Route path="/track" element={<TrackOrderPage />} />
      <Route path="/my-tracking" element={<MyTrackingPage />} />
      <Route path="/reservation" element={<ReservationPage />} />
      
      {/* Redirection de /login vers l'accueil (login est maintenant une modal) */}
      <Route path="/login" element={<Navigate to="/" replace />} />

      {/* Back-office (protégé) */}
      <Route
        path="/admin/menu"
        element={
          <Protected>
            <AppShell>
              <MenuPage />
            </AppShell>
          </Protected>
        }
      />

      <Route
        path="/admin/orders"
        element={
          <Protected>
            <AppShell>
              <OrdersPage />
            </AppShell>
          </Protected>
        }
      />

      <Route
        path="/admin/tables"
        element={
          <Protected>
            <AppShell>
              <TablesPage />
            </AppShell>
          </Protected>
        }
      />

      <Route
        path="/admin/order-history"
        element={
          <Protected>
            <AppShell>
              <OrderHistoryPage />
            </AppShell>
          </Protected>
        }
      />

      <Route
        path="/admin/reservations"
        element={
          <Protected>
            <AppShell>
              <ReservationsAdminPage />
            </AppShell>
          </Protected>
        }
      />

      {/* Redirection des anciennes routes vers le back-office */}
      <Route path="/menu" element={<Navigate to="/admin/menu" replace />} />
      <Route path="/orders" element={<Navigate to="/admin/orders" replace />} />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
