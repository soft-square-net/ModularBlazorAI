import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { ModuleDescriptor, UserSession } from '../types/modules';

interface ModuleContextType {
  catalog: ModuleDescriptor[];
  loadedModuleIds: Set<string>;
  loadingModuleId: string | null;
  currentUser: UserSession | null;
  activeTenant: string;
  setActiveTenant: (tenant: string) => void;
  login: (userName: string, password?: string, tenant?: string) => Promise<boolean>;
  logout: () => void;
  ensureLoaded: (moduleId: string) => Promise<void>;
  isLoaded: (moduleId: string) => boolean;
  findByPath: (path: string) => ModuleDescriptor | undefined;
  resolveLayout: (path: string) => string;
}

const ModuleContext = createContext<ModuleContextType | null>(null);

const SESSION_KEY = 'modularblazor_user';
const TENANT_KEY = 'modularblazor_tenant';

export const ModuleProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [catalog, setCatalog] = useState<ModuleDescriptor[]>([]);
  const [loadedModuleIds, setLoadedModuleIds] = useState<Set<string>>(new Set());
  const [loadingModuleId, setLoadingModuleId] = useState<string | null>(null);
  const [activeTenant, setActiveTenantState] = useState<string>(() => {
    return localStorage.getItem(TENANT_KEY) || 'root';
  });

  const [currentUser, setCurrentUser] = useState<UserSession | null>(() => {
    const saved = localStorage.getItem(SESSION_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return null;
      }
    }
    return null;
  });

  const setActiveTenant = (t: string) => {
    setActiveTenantState(t);
    localStorage.setItem(TENANT_KEY, t);
  };

  // Phase 1: Load startup modules from /api/modules/core
  const loadStartupModules = useCallback(async () => {
    try {
      const res = await fetch('/api/modules/core');
      const data = await res.json();
      const coreMods: ModuleDescriptor[] = data.modules || [];

      setCatalog(prev => {
        const map = new Map<string, ModuleDescriptor>();
        prev.forEach(m => map.set(m.id, m));
        coreMods.forEach(m => map.set(m.id, m));
        return Array.from(map.values());
      });

      // Automatically mark startup modules as loaded
      const startupIds = coreMods.filter(m => m.loadOnStartup).map(m => m.id);
      setLoadedModuleIds(prev => {
        const next = new Set(prev);
        startupIds.forEach(id => next.add(id));
        return next;
      });
    } catch (err) {
      console.error('Error loading startup modules:', err);
    }
  }, []);

  // Phase 2: Load user modules based on role
  const loadUserModules = useCallback(async (role: string, tenant: string) => {
    try {
      const res = await fetch(`/api/me/modules?role=${encodeURIComponent(role)}`, {
        headers: {
          'X-Tenant': tenant
        }
      });
      const data = await res.json();
      const userMods: ModuleDescriptor[] = data.modules || [];

      setCatalog(prev => {
        const map = new Map<string, ModuleDescriptor>();
        // Keep core modules
        prev.filter(m => m.loadOnStartup).forEach(m => map.set(m.id, m));
        // Add or update with user modules
        userMods.forEach(m => map.set(m.id, m));
        return Array.from(map.values());
      });
    } catch (err) {
      console.error('Error loading user modules:', err);
    }
  }, []);

  // Initial boot
  useEffect(() => {
    loadStartupModules().then(() => {
      if (currentUser) {
        loadUserModules(currentUser.role, currentUser.tenant);
      }
    });
  }, [loadStartupModules, loadUserModules, currentUser]);

  // Phase 3: Dynamic module loading on navigation
  const ensureLoaded = useCallback(async (moduleId: string) => {
    if (loadedModuleIds.has(moduleId)) return;

    const descriptor = catalog.find(m => m.id === moduleId);
    if (!descriptor) return;

    setLoadingModuleId(moduleId);

    // If module has dependencies, load them first (e.g. Module.Admin depends on Layouts.Admin)
    if (descriptor.dependencies && descriptor.dependencies.length > 0) {
      for (const depId of descriptor.dependencies) {
        if (!loadedModuleIds.has(depId)) {
          await new Promise(r => setTimeout(r, 150));
          setLoadedModuleIds(prev => new Set(prev).add(depId));
        }
      }
    }

    // Simulate async network download and assembly initialization
    await new Promise(r => setTimeout(r, 250));

    setLoadedModuleIds(prev => new Set(prev).add(moduleId));
    setLoadingModuleId(null);
  }, [catalog, loadedModuleIds]);

  const login = async (userName: string, _password?: string, tenant?: string): Promise<boolean> => {
    const t = tenant || activeTenant || 'root';
    try {
      const res = await fetch('/api/v1/identity/tokens', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Tenant': t
        },
        body: JSON.stringify({ userName, tenant: t })
      });

      if (!res.ok) return false;

      const data = await res.json();
      const user: UserSession = {
        userName: data.user.userName,
        role: data.user.role,
        tenant: data.user.tenant,
        token: data.token
      };

      setCurrentUser(user);
      localStorage.setItem(SESSION_KEY, JSON.stringify(user));
      setActiveTenant(t);
      await loadUserModules(user.role, t);
      return true;
    } catch (err) {
      console.error('Login error:', err);
      return false;
    }
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem(SESSION_KEY);
    // Remove non-startup modules from catalog
    setCatalog(prev => prev.filter(m => m.loadOnStartup));
    // Reset loaded modules to startup only
    setLoadedModuleIds(prev => {
      const next = new Set<string>();
      if (prev.has('Layouts.Default')) next.add('Layouts.Default');
      if (prev.has('Module.Auth')) next.add('Module.Auth');
      return next;
    });
  };

  const isLoaded = (moduleId: string) => loadedModuleIds.has(moduleId);

  const findByPath = (path: string): ModuleDescriptor | undefined => {
    const cleanPath = path.replace(/^\/|\/$/g, '').split('?')[0];
    if (!cleanPath) return undefined;

    return catalog.find(m =>
      m.routePrefixes?.some(p => cleanPath === p || cleanPath.startsWith(p + '/'))
    );
  };

  const resolveLayout = (path: string): string => {
    const cleanPath = path.replace(/^\/|\/$/g, '').split('?')[0];
    if (cleanPath === 'login') return 'auth';
    if (cleanPath.startsWith('admin')) return 'admin';
    return 'default';
  };

  return (
    <ModuleContext.Provider
      value={{
        catalog,
        loadedModuleIds,
        loadingModuleId,
        currentUser,
        activeTenant,
        setActiveTenant,
        login,
        logout,
        ensureLoaded,
        isLoaded,
        findByPath,
        resolveLayout
      }}
    >
      {children}
    </ModuleContext.Provider>
  );
};

export const useModules = () => {
  const ctx = useContext(ModuleContext);
  if (!ctx) throw new Error('useModules must be used within a ModuleProvider');
  return ctx;
};
