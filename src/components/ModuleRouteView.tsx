import React, { useEffect, ReactNode, useState } from 'react';
import { useLocation, useNavigate, Navigate } from 'react-router-dom';
import { useModules } from '../context/ModuleContext';
import { DefaultLayout } from '../layouts/DefaultLayout';
import { AdminLayout } from '../layouts/AdminLayout';
import { AuthLayout } from '../layouts/AuthLayout';

interface ModuleRouteViewProps {
  children: ReactNode;
  moduleId?: string;
  requiredRole?: string;
  requiresAuth?: boolean;
}

export const ModuleRouteView: React.FC<ModuleRouteViewProps> = ({
  children,
  moduleId,
  requiredRole,
  requiresAuth
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { isLoaded, ensureLoaded, currentUser, findByPath, resolveLayout } = useModules();
  const [loading, setLoading] = useState(false);

  const matchedModule = moduleId ? undefined : findByPath(location.pathname);
  const targetModuleId = moduleId || matchedModule?.id;
  const needsAuth = requiresAuth || Boolean(matchedModule?.requiresAuth);
  const roleConstraint = requiredRole || matchedModule?.requiredRole;

  useEffect(() => {
    if (targetModuleId && !isLoaded(targetModuleId)) {
      setLoading(true);
      ensureLoaded(targetModuleId).finally(() => {
        setLoading(false);
      });
    }
  }, [targetModuleId, isLoaded, ensureLoaded]);

  // Auth guard
  if (needsAuth && !currentUser) {
    const returnUrl = encodeURIComponent(location.pathname.replace(/^\//, ''));
    return <Navigate to={`/login?returnUrl=${returnUrl}`} replace />;
  }

  // Role guard
  if (roleConstraint && currentUser?.role.toLowerCase() !== roleConstraint.toLowerCase()) {
    return (
      <DefaultLayout>
        <div className="panel" style={{ borderLeft: '4px solid var(--danger)' }}>
          <h2 className="error-text" style={{ marginTop: 0 }}>Access Denied</h2>
          <p>
            You do not have the required <code>{roleConstraint}</code> role to access this module.
          </p>
          <button className="btn btn-primary" onClick={() => navigate('/')}>
            Return to Home
          </button>
        </div>
      </DefaultLayout>
    );
  }

  const layoutKey = resolveLayout(location.pathname);

  const content = loading ? (
    <div className="route-loading">
      <span className="spinner"></span>
      <span>Loading module assembly <code>{targetModuleId}</code>…</span>
    </div>
  ) : (
    children
  );

  if (layoutKey === 'auth') {
    return <AuthLayout>{content}</AuthLayout>;
  }

  if (layoutKey === 'admin') {
    return <AdminLayout>{content}</AdminLayout>;
  }

  return <DefaultLayout>{content}</DefaultLayout>;
};
