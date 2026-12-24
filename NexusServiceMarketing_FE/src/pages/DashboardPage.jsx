import React from 'react';
import { useAuth } from '../context/AuthContext';
import AdminDashboard from '../components/dashboards/AdminDashboard';
import RetailDashboard from '../components/dashboards/RetailDashboard';
import TechnicalDashboard from '../components/dashboards/TechnicalDashboard';
import AccountsDashboard from '../components/dashboards/AccountsDashboard';
import CustomerDashboard from '../components/dashboards/CustomerDashboard';

export default function DashboardPage() {
  const { user } = useAuth();
  switch (user?.role) {
    case 'Retail':
      return <RetailDashboard user={user} />;
    case 'Technical':
      return <TechnicalDashboard user={user} />;
    case 'Accounts':
      return <AccountsDashboard user={user} />;
    case 'Customer':
      return <CustomerDashboard user={user} />;
    default:
      return <AdminDashboard user={user} />;
  }
}
