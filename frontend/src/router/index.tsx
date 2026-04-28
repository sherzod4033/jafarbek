import { createBrowserRouter, Navigate } from 'react-router-dom';
import { App } from '../app/App';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';
import { EmployeesPage } from '../pages/EmployeesPage';
import { CoursesPage } from '../pages/CoursesPage';
import { TestPage } from '../pages/TestPage';
import { ReportsPage } from '../pages/ReportsPage';
import { ProfilePage } from '../pages/ProfilePage';
import { LandingPage } from '../pages/LandingPage';
import { PricingPage } from '../pages/PricingPage';
import { RequireAuth, RequireRoles } from './guards';

const hrAdminRoles = ['hr', 'admin'] as const;

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />
  },
  {
    path: '/landing',
    element: <LandingPage />
  },
  {
    path: '/pricing',
    element: <PricingPage />
  },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <App />,
        children: [
          { path: '/', element: <Navigate to="/dashboard" replace /> },
          { path: '/dashboard', element: <DashboardPage /> },
          {
            element: <RequireRoles roles={[...hrAdminRoles]} />,
            children: [
              { path: '/employees', element: <EmployeesPage /> },
              { path: '/reports', element: <ReportsPage /> }
            ]
          },
          { path: '/courses', element: <CoursesPage /> },
          { path: '/test', element: <TestPage /> },
          { path: '/profile', element: <ProfilePage /> }
        ]
      }
    ]
  },
  {
    path: '*',
    element: <Navigate to="/dashboard" replace />
  }
]);
