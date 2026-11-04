import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ModuleProvider } from './context/ModuleContext';
import { ModuleRouteView } from './components/ModuleRouteView';
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Reports } from './pages/Reports';
import { ReportDetail } from './pages/ReportDetail';
import { AdminHome } from './pages/AdminHome';
import { AdminUsers } from './pages/AdminUsers';
import { AdminTenants } from './pages/AdminTenants';
import { AdminPackages } from './pages/AdminPackages';
import { ApiDocs } from './pages/ApiDocs';

export const App: React.FC = () => {
  return (
    <ModuleProvider>
      <BrowserRouter>
        <Routes>
          <Route
            path="/"
            element={
              <ModuleRouteView>
                <Home />
              </ModuleRouteView>
            }
          />

          <Route
            path="/login"
            element={
              <ModuleRouteView moduleId="Module.Auth">
                <Login />
              </ModuleRouteView>
            }
          />

          <Route
            path="/dashboard"
            element={
              <ModuleRouteView moduleId="Module.Dashboard" requiresAuth={true}>
                <Dashboard />
              </ModuleRouteView>
            }
          />

          <Route
            path="/reports"
            element={
              <ModuleRouteView moduleId="Module.Reports" requiresAuth={true}>
                <Reports />
              </ModuleRouteView>
            }
          />

          <Route
            path="/reports/:id"
            element={
              <ModuleRouteView moduleId="Module.Reports" requiresAuth={true}>
                <ReportDetail />
              </ModuleRouteView>
            }
          />

          <Route
            path="/admin"
            element={
              <ModuleRouteView moduleId="Module.Admin" requiresAuth={true} requiredRole="admin">
                <AdminHome />
              </ModuleRouteView>
            }
          />

          <Route
            path="/admin/users"
            element={
              <ModuleRouteView moduleId="Module.Admin" requiresAuth={true} requiredRole="admin">
                <AdminUsers />
              </ModuleRouteView>
            }
          />

          <Route
            path="/admin/tenants"
            element={
              <ModuleRouteView moduleId="Module.Admin" requiresAuth={true} requiredRole="admin">
                <AdminTenants />
              </ModuleRouteView>
            }
          />

          <Route
            path="/admin/packages"
            element={
              <ModuleRouteView moduleId="Module.Admin" requiresAuth={true} requiredRole="admin">
                <AdminPackages />
              </ModuleRouteView>
            }
          />

          <Route
            path="/api-docs"
            element={
              <ModuleRouteView>
                <ApiDocs />
              </ModuleRouteView>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ModuleProvider>
  );
};

export default App;
