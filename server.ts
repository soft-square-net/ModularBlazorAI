import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Tenant', 'X-API-Key'],
  exposedHeaders: ['x-elsa-workflow-instance-id']
}));

app.use(express.json());

// In-memory data store replicating ModularBlazor Multi-Tenancy & Identity
interface User {
  id: string;
  userName: string;
  email: string;
  role: string;
  isActive: boolean;
  tenantId: string;
}

interface Tenant {
  id: string;
  identifier: string;
  name: string;
  provider: string;
  connectionString: string;
  adminEmail: string;
  isActive: boolean;
  validUpto: string;
}

interface ApiKey {
  id: string;
  name: string;
  keyPrefix: string;
  createdAt: string;
  expiresAt: string;
}

interface ModulePackage {
  id: string;
  name: string;
  version: string;
  target: 'Client' | 'Host';
  kind: 'dll' | 'nupkg';
  enabled: boolean;
  routePrefixes?: string[];
  layout?: string;
  rebuildRequired?: boolean;
}

const tenants: Tenant[] = [
  {
    id: 'root',
    identifier: 'root',
    name: 'Root Platform',
    provider: 'PostgreSql',
    connectionString: 'Host=localhost;Database=ModularBlazorRoot',
    adminEmail: 'admin@root.com',
    isActive: true,
    validUpto: '2030-12-31T23:59:59Z'
  },
  {
    id: 'tenant-alpha',
    identifier: 'alpha',
    name: 'Alpha Corp',
    provider: 'PostgreSql',
    connectionString: 'Host=localhost;Database=ModularBlazor_Alpha',
    adminEmail: 'admin@alphacorp.internal',
    isActive: true,
    validUpto: '2028-06-30T23:59:59Z'
  },
  {
    id: 'tenant-beta',
    identifier: 'beta',
    name: 'Beta Global Logistics',
    provider: 'SqlServer',
    connectionString: 'Server=localhost;Database=ModularBlazor_Beta',
    adminEmail: 'ops@betaglobal.internal',
    isActive: true,
    validUpto: '2027-12-31T23:59:59Z'
  }
];

const users: User[] = [
  { id: '1', userName: 'admin', email: 'admin@root.com', role: 'admin', isActive: true, tenantId: 'root' },
  { id: '2', userName: 'alice', email: 'alice@example.com', role: 'user', isActive: true, tenantId: 'root' },
  { id: '3', userName: 'bob', email: 'bob@example.com', role: 'user', isActive: true, tenantId: 'root' },
  { id: '4', userName: 'alpha-manager', email: 'manager@alpha.com', role: 'admin', isActive: true, tenantId: 'tenant-alpha' }
];

const apiKeys: ApiKey[] = [
  { id: 'k1', name: 'CLI CI/CD Key', keyPrefix: 'mbk_98f1***', createdAt: new Date().toISOString(), expiresAt: '2027-01-01' },
  { id: 'k2', name: 'External Reporter', keyPrefix: 'mbk_33a2***', createdAt: new Date().toISOString(), expiresAt: '2026-12-31' }
];

const modulePackages: ModulePackage[] = [
  { id: 'Layouts.Default', name: 'Default layout', version: '1.0.0', target: 'Client', kind: 'dll', enabled: true },
  { id: 'Module.Auth', name: 'Authentication (login page + auth layout)', version: '1.0.0', target: 'Client', kind: 'dll', enabled: true, routePrefixes: ['login'], layout: 'auth' },
  { id: 'Module.Dashboard', name: 'Dashboard', version: '1.0.0', target: 'Client', kind: 'dll', enabled: true, routePrefixes: ['dashboard'], layout: 'default' },
  { id: 'Module.Reports', name: 'Reports', version: '1.0.0', target: 'Client', kind: 'nupkg', enabled: true, routePrefixes: ['reports'], layout: 'default' },
  { id: 'Layouts.Admin', name: 'Admin layout', version: '1.0.0', target: 'Client', kind: 'dll', enabled: true },
  { id: 'Module.Admin', name: 'Administration', version: '1.0.0', target: 'Client', kind: 'dll', enabled: true, routePrefixes: ['admin'], layout: 'admin' },
  { id: 'Host.ElsaWorkflows', name: 'Elsa 3 Workflows Host Module', version: '3.1.0', target: 'Host', kind: 'dll', enabled: true }
];

const provisioningLogs = [
  { id: 'p1', tenantId: 'root', action: 'Initial migration & seed', status: 'Succeeded', timestamp: '2026-11-01T10:00:00Z' },
  { id: 'p2', tenantId: 'tenant-alpha', action: 'Provision database & schema', status: 'Succeeded', timestamp: '2026-11-02T14:30:00Z' },
  { id: 'p3', tenantId: 'tenant-beta', action: 'Provision database & schema', status: 'Succeeded', timestamp: '2026-11-03T09:15:00Z' }
];

// Multi-tenancy middleware
app.use((req: Request, _res: Response, next: NextFunction) => {
  const tenantHeader = (req.headers['x-tenant'] as string) || 'root';
  (req as any).currentTenant = tenants.find(t => t.id === tenantHeader || t.identifier === tenantHeader) || tenants[0];
  next();
});

// ---------------- API Routes ----------------

// Core startup modules
app.get('/api/modules/core', (_req: Request, res: Response) => {
  res.json({
    modules: [
      {
        id: "Layouts.Default",
        name: "Default layout",
        version: "1.0.0",
        kind: "dll",
        url: "modules/soft.square.net.Layouts.Default.dll",
        loadOnStartup: true,
        hidden: true
      },
      {
        id: "Module.Auth",
        name: "Authentication (login page + auth layout)",
        version: "1.0.0",
        kind: "dll",
        url: "modules/soft.square.net.Module.Auth.dll",
        loadOnStartup: true,
        hidden: true,
        routePrefixes: ["login"],
        layout: "auth"
      }
    ]
  });
});

// User modules based on role/auth
app.get('/api/me/modules', (req: Request, res: Response) => {
  const role = (req.query.role as string) || 'admin';
  if (role.toLowerCase() === 'admin') {
    res.json({
      modules: [
        {
          id: "Module.Dashboard",
          name: "Dashboard",
          version: "1.0.0",
          kind: "dll",
          url: "modules/soft.square.net.Module.Dashboard.dll",
          requiresAuth: true,
          routePrefixes: ["dashboard"],
          layout: "default",
          nav: [{ title: "Dashboard", href: "dashboard", order: 10 }]
        },
        {
          id: "Module.Reports",
          name: "Reports",
          version: "1.0.0",
          kind: "nupkg",
          url: "modules/soft.square.net.Module.Reports.1.0.0.nupkg",
          requiresAuth: true,
          routePrefixes: ["reports"],
          layout: "default",
          styles: ["reports.css"],
          nav: [{ title: "Reports", href: "reports", order: 20 }]
        },
        {
          id: "Layouts.Admin",
          name: "Admin layout",
          version: "1.0.0",
          kind: "dll",
          url: "modules/soft.square.net.Layouts.Admin.dll",
          hidden: true
        },
        {
          id: "Module.Admin",
          name: "Administration",
          version: "1.0.0",
          kind: "dll",
          url: "modules/soft.square.net.Module.Admin.dll",
          requiresAuth: true,
          requiredRole: "admin",
          routePrefixes: ["admin"],
          layout: "admin",
          dependencies: ["Layouts.Admin"],
          nav: [{ title: "Administration", href: "admin", order: 90 }]
        }
      ]
    });
  } else {
    res.json({
      modules: [
        {
          id: "Module.Dashboard",
          name: "Dashboard",
          version: "1.0.0",
          kind: "dll",
          url: "modules/soft.square.net.Module.Dashboard.dll",
          requiresAuth: true,
          routePrefixes: ["dashboard"],
          layout: "default",
          nav: [{ title: "Dashboard", href: "dashboard", order: 10 }]
        },
        {
          id: "Module.Reports",
          name: "Reports",
          version: "1.0.0",
          kind: "nupkg",
          url: "modules/soft.square.net.Module.Reports.1.0.0.nupkg",
          requiresAuth: true,
          routePrefixes: ["reports"],
          layout: "default",
          styles: ["reports.css"],
          nav: [{ title: "Reports", href: "reports", order: 20 }]
        }
      ]
    });
  }
});

// Identity: Token generation (Login)
app.post('/api/v1/identity/tokens', (req: Request, res: Response) => {
  const { userName, password, tenant } = req.body;
  const userTrim = (userName || '').trim().toLowerCase();
  const targetTenant = tenant || 'root';

  if (!userTrim) {
    return res.status(400).json({ error: 'User name is required.' });
  }

  const role = userTrim === 'admin' ? 'admin' : 'user';
  let user = users.find(u => u.userName.toLowerCase() === userTrim);
  if (!user) {
    user = {
      id: String(users.length + 1),
      userName: userName.trim(),
      email: `${userName.trim()}@${targetTenant}.internal`,
      role,
      isActive: true,
      tenantId: targetTenant
    };
    users.push(user);
  }

  const token = `jwt_mock_${Buffer.from(JSON.stringify({ sub: user.id, name: user.userName, role, tenant: targetTenant })).toString('base64')}`;
  const refreshToken = `ref_${Math.random().toString(36).substring(2, 15)}`;

  res.json({
    token,
    refreshToken,
    tokenType: 'Bearer',
    expiresIn: 3600,
    user: {
      id: user.id,
      userName: user.userName,
      email: user.email,
      role: user.role,
      tenant: targetTenant
    }
  });
});

app.post('/api/v1/identity/tokens/refresh', (_req: Request, res: Response) => {
  res.json({
    token: `jwt_mock_${Date.now()}`,
    refreshToken: `ref_${Math.random().toString(36).substring(2, 15)}`,
    expiresIn: 3600
  });
});

app.post('/api/v1/identity/tokens/revoke', (_req: Request, res: Response) => {
  res.json({ message: 'Token revoked successfully' });
});

// Identity: Users
app.get('/api/v1/identity/users', (_req: Request, res: Response) => {
  res.json({ data: users, totalCount: users.length });
});

app.post('/api/v1/identity/users/register', (req: Request, res: Response) => {
  const { userName, email, role, tenantId } = req.body;
  if (!userName) return res.status(400).json({ error: 'User name is required' });
  const newUser: User = {
    id: String(Date.now()),
    userName,
    email: email || `${userName}@example.com`,
    role: role || 'user',
    isActive: true,
    tenantId: tenantId || 'root'
  };
  users.push(newUser);
  res.status(201).json(newUser);
});

// Identity: Roles & Permissions
app.get('/api/v1/identity/roles', (_req: Request, res: Response) => {
  res.json([
    { id: 'admin', name: 'admin', description: 'System Administrator with full access to all host & client modules' },
    { id: 'user', name: 'basic', description: 'Standard user with Dashboard and Reports module permissions' }
  ]);
});

// Identity: API Keys
app.get('/api/v1/identity/api-keys', (_req: Request, res: Response) => {
  res.json(apiKeys);
});

app.post('/api/v1/identity/api-keys', (req: Request, res: Response) => {
  const { name } = req.body;
  const newKey: ApiKey = {
    id: `k${Date.now()}`,
    name: name || 'API Key',
    keyPrefix: `mbk_${Math.random().toString(36).substring(2, 7)}***`,
    createdAt: new Date().toISOString(),
    expiresAt: '2028-01-01'
  };
  apiKeys.push(newKey);
  res.status(201).json(newKey);
});

// Multitenancy Endpoints
app.get('/api/v1/tenants', (_req: Request, res: Response) => {
  res.json({ data: tenants, totalCount: tenants.length });
});

app.post('/api/v1/tenants', (req: Request, res: Response) => {
  const { name, identifier, adminEmail, provider } = req.body;
  if (!name || !identifier) return res.status(400).json({ error: 'Name and identifier are required' });
  const newTenant: Tenant = {
    id: `tenant-${identifier.toLowerCase()}`,
    identifier: identifier.toLowerCase(),
    name,
    provider: provider || 'PostgreSql',
    connectionString: `Host=localhost;Database=ModularBlazor_${identifier}`,
    adminEmail: adminEmail || `admin@${identifier}.com`,
    isActive: true,
    validUpto: '2029-12-31T23:59:59Z'
  };
  tenants.push(newTenant);
  provisioningLogs.push({
    id: `p${Date.now()}`,
    tenantId: newTenant.id,
    action: 'Provision database & schema',
    status: 'Succeeded',
    timestamp: new Date().toISOString()
  });
  res.status(201).json(newTenant);
});

app.post('/api/v1/tenants/:id/activate', (req: Request, res: Response) => {
  const tenant = tenants.find(t => t.id === req.params.id);
  if (!tenant) return res.status(404).json({ error: 'Tenant not found' });
  tenant.isActive = true;
  res.json({ message: 'Tenant activated', tenant });
});

app.post('/api/v1/tenants/:id/deactivate', (req: Request, res: Response) => {
  const tenant = tenants.find(t => t.id === req.params.id);
  if (!tenant) return res.status(404).json({ error: 'Tenant not found' });
  tenant.isActive = false;
  res.json({ message: 'Tenant deactivated', tenant });
});

app.get('/api/v1/tenants/provisioning', (_req: Request, res: Response) => {
  res.json(provisioningLogs);
});

// Module Store & Catalog Endpoints
app.get('/api/v1/modules/packages', (_req: Request, res: Response) => {
  res.json(modulePackages);
});

app.put('/api/v1/modules/packages/:id/enabled', (req: Request, res: Response) => {
  const pkg = modulePackages.find(p => p.id === req.params.id);
  if (!pkg) return res.status(404).json({ error: 'Module package not found' });
  pkg.enabled = Boolean(req.body.enabled);
  pkg.rebuildRequired = true;
  res.json(pkg);
});

app.post('/api/v1/modules/packages', (req: Request, res: Response) => {
  const { id, name, version, target, kind } = req.body;
  if (!id || !name) return res.status(400).json({ error: 'Package ID and name required' });
  const newPkg: ModulePackage = {
    id,
    name,
    version: version || '1.0.0',
    target: target || 'Client',
    kind: kind || 'dll',
    enabled: true
  };
  modulePackages.push(newPkg);
  res.status(201).json(newPkg);
});

// Elsa Host info
app.get('/api/v1/elsa/info', (req: Request, res: Response) => {
  res.json({
    apiBasePath: '/elsa/api',
    currentTenant: (req as any).currentTenant.identifier,
    status: 'Running',
    version: 'Elsa 3.1.0'
  });
});

// OpenAPI Spec endpoint
app.get('/openapi/v1.json', (_req: Request, res: Response) => {
  res.json({
    openapi: '3.0.1',
    info: {
      title: 'Modular Blazor API',
      version: 'v1',
      description: 'Identity (users, roles, API keys), tenants and module catalog for the Modular Blazor WebAssembly client.'
    },
    paths: {
      '/api/modules/core': { get: { summary: 'Get startup modules manifest' } },
      '/api/me/modules': { get: { summary: 'Get current user module manifest' } },
      '/api/v1/identity/tokens': { post: { summary: 'Sign in to obtain JWT and refresh token' } },
      '/api/v1/identity/users': { get: { summary: 'List users' } },
      '/api/v1/tenants': { get: { summary: 'List tenants' }, post: { summary: 'Create tenant' } },
      '/api/v1/modules/packages': { get: { summary: 'List module store packages' } }
    }
  });
});

// Vite or Static Serving
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Modular Blazor server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
