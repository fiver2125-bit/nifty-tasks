import React from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';
import { AppProvider, useApp } from './context/AppContext';
import { AdminConsolePage } from './pages/AdminConsolePage';
import { LoginPage, RegisterPage } from './pages/AuthPages';
import { CreateTaskPage, EmployerDashboardPage } from './pages/EmployerDashboardPage';
import {
  ContactUsPage,
  HelpPage,
  PrivacyPage,
  ReportTaskPage,
  TermsPage,
} from './pages/InfoPages';
import { LandingPage } from './pages/LandingPage';
import { MarketplacePage } from './pages/MarketplacePage';
import { ProfilePage } from './pages/ProfilePage';
import { TaskDetailPage } from './pages/TaskDetailPage';
import { PaymentMethodsPage, WalletPage, WithdrawalsPage } from './pages/WalletPages';
import { SubmissionsPage, WorkerDashboardPage } from './pages/WorkerDashboardPage';

function PageRouter() {
  const { route } = useApp();

  switch (route.page) {
    case 'landing':
      return <LandingPage />;
    case 'marketplace':
      return <MarketplacePage />;
    case 'task-detail':
      return <TaskDetailPage taskId={route.taskId} />;
    case 'register':
      return <RegisterPage />;
    case 'login':
      return <LoginPage />;
    case 'worker-dashboard':
      return <WorkerDashboardPage />;
    case 'employer-dashboard':
      return <EmployerDashboardPage />;
    case 'create-task':
      return <CreateTaskPage />;
    case 'submissions':
      return <SubmissionsPage />;
    case 'wallet':
      return <WalletPage />;
    case 'withdrawals':
      return <WithdrawalsPage />;
    case 'payment-methods':
      return <PaymentMethodsPage />;
    case 'profile':
      return <ProfilePage />;
    case 'admin':
      return <AdminConsolePage />;
    case 'help':
      return <HelpPage />;
    case 'contact':
      return <ContactUsPage />;
    case 'terms':
      return <TermsPage />;
    case 'privacy':
      return <PrivacyPage />;
    case 'report':
      return <ReportTaskPage initialTaskId={route.taskId || ''} />;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <Layout>
          <PageRouter />
        </Layout>
      </AppProvider>
    </ErrorBoundary>
  );
}
