import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  Target,
  FileText,
  ClipboardList,
  Settings,
  Shield,
} from 'lucide-react';
import useAuth from '@/hooks/useAuth';
import { cn } from '@/lib/utils';

const navItems = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Clients', to: '/clients', icon: Building2 },
  { label: 'Campaigns', to: '/campaigns', icon: Target },
  { label: 'Reports', to: '/reports', icon: FileText },
  { label: 'Audit Log', to: '/audit', icon: ClipboardList },
  { label: 'Settings', to: '/settings', icon: Settings },
];

export default function Sidebar() {
  const { admin } = useAuth();

  return (
    <aside
      className="fixed left-0 top-0 h-full w-64 flex flex-col z-30 bg-white border-r border-border"
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-border">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 bg-primary/10"
        >
          <Shield className="w-5 h-5 text-primary" />
        </div>
        <span className="font-bold text-sm tracking-wide text-foreground">
          AttackSimulator
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {navItems.map(({ label, to, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors w-full',
                isActive
                  ? 'bg-primary/10 text-primary border-l-2 border-primary pl-[10px]'
                  : 'text-muted-foreground hover:bg-secondary hover:text-foreground border-l-2 border-transparent',
              )
            }
          >
            <Icon className="w-4 h-4 flex-shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Admin info */}
      {admin && (
        <div
          className="px-4 py-4 border-t border-border"
        >
          <div className="flex items-center gap-2.5">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-semibold bg-primary/20 text-primary"
            >
              {admin.full_name
                .split(' ')
                .map((n) => n[0])
                .join('')
                .toUpperCase()
                .slice(0, 2)}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium truncate text-foreground">
                {admin.full_name}
              </p>
              <p className="text-xs truncate text-muted-foreground">
                {admin.email}
              </p>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
