import { useLocation } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import useAuth from '@/hooks/useAuth';

const routeTitles: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/clients': 'Clients',
  '/campaigns': 'Campaigns',
  '/campaigns/new': 'New Campaign',
  '/reports': 'Reports',
  '/audit': 'Audit Log',
  '/settings': 'Settings',
};

function getPageTitle(pathname: string): string {
  // Handle dynamic routes like /clients/:id or /campaigns/:id
  if (routeTitles[pathname]) return routeTitles[pathname];
  if (/^\/clients\//.test(pathname)) return 'Client Details';
  if (/^\/campaigns\/[^/]+$/.test(pathname)) return 'Campaign Details';
  return 'AttackSimulator';
}

export default function Header() {
  const { admin, logout } = useAuth();
  const { pathname } = useLocation();
  const pageTitle = getPageTitle(pathname);

  const initials = admin?.full_name
    ? admin.full_name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : '?';

  return (
    <header
      className="fixed top-0 right-0 z-20 flex items-center justify-between px-6 h-16 bg-white border-b border-border"
      style={{
        left: '256px',
      }}
    >
      {/* Page title */}
      <h1 className="text-base font-semibold text-foreground">
        {pageTitle}
      </h1>

      {/* Right side: admin + logout */}
      <div className="flex items-center gap-3">
        {admin && (
          <>
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0 bg-primary/20 text-primary"
            >
              {initials}
            </div>
            <span className="text-sm font-medium hidden sm:block text-muted-foreground">
              {admin.full_name}
            </span>
          </>
        )}
        <button
          onClick={logout}
          className="p-1.5 rounded-md transition-colors ml-1 cursor-pointer text-muted-foreground hover:text-destructive hover:bg-destructive/10"
          title="Logout"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
