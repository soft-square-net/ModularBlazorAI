export type ModuleKind = 'dll' | 'nupkg';

export interface ModuleNavItem {
  title: string;
  href: string;
  order: number;
}

export interface ModuleDescriptor {
  id: string;
  name: string;
  version: string;
  kind: ModuleKind;
  url: string;
  sha256?: string;
  loadOnStartup?: boolean;
  requiresAuth?: boolean;
  requiredRole?: string;
  routePrefixes?: string[];
  layout?: string;
  dependencies?: string[];
  extraAssemblies?: string[];
  styles?: string[];
  hidden?: boolean;
  nav?: ModuleNavItem[];
}

export interface UserSession {
  userName: string;
  role: string;
  tenant: string;
  token?: string;
}
