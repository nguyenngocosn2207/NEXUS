import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import TrackerPage from './pages/TrackerPage';
import PlansPage from './pages/PlansPage';
import OrdersPage from './pages/OrdersPage';
import ConnectionsPage from './pages/ConnectionsPage';
import BillingPage from './pages/BillingPage';
import InventoryPage from './pages/InventoryPage';
import OrganizationPage from './pages/OrganizationPage';
import FeedbackPage from './pages/FeedbackPage';

function Protected({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Layout>{children}</Layout>;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/public-tracker" element={<TrackerPage />} />
          <Route path="/" element={<Protected><DashboardPage /></Protected>} />
          <Route path="/tracker" element={<Protected><TrackerPage /></Protected>} />
          <Route path="/plans" element={<Protected><PlansPage /></Protected>} />
          <Route path="/orders" element={<Protected><OrdersPage /></Protected>} />
          <Route path="/connections" element={<Protected><ConnectionsPage /></Protected>} />
          <Route path="/billing" element={<Protected><BillingPage /></Protected>} />
          <Route path="/inventory" element={<Protected><InventoryPage /></Protected>} />
          <Route path="/organization" element={<Protected><OrganizationPage /></Protected>} />
          <Route path="/feedback" element={<Protected><FeedbackPage /></Protected>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
