import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import type { UserRole } from '@/types';
import {
  LayoutDashboard, UserCog, UserPlus,
  CreditCard, CalendarCheck, Monitor, FileBarChart,
  Settings, UserCircle, LogOut, ChevronLeft, ChevronRight,
  Shield, GraduationCap
} from 'lucide-react';

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

interface NavItem {
  label: string;
  icon: React.ElementType;
  path: string;
  roles: UserRole[];
}

const navItems: NavItem[] = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/', roles: ['super_admin', 'admin', 'teacher', 'reception', 'viewer'] },
  { label: 'Students', icon: GraduationCap, path: '/students', roles: ['super_admin', 'admin', 'teacher', 'reception'] },
  { label: 'Staff', icon: UserCog, path: '/staff', roles: ['super_admin', 'admin'] },
  { label: 'Parents', icon: UserPlus, path: '/parents', roles: ['super_admin', 'admin', 'reception'] },
  { label: 'RFID Registration', icon: CreditCard, path: '/rfid-registration', roles: ['super_admin', 'admin'] },
  { label: 'Live Attendance', icon: CalendarCheck, path: '/live-attendance', roles: ['super_admin', 'admin', 'teacher', 'reception'] },
  { label: 'Devices', icon: Monitor, path: '/devices', roles: ['super_admin', 'admin'] },
  { label: 'Reports', icon: FileBarChart, path: '/reports', roles: ['super_admin', 'admin', 'teacher'] },
  { label: 'Settings', icon: Settings, path: '/settings', roles: ['super_admin', 'admin'] },
  { label: 'Profile', icon: UserCircle, path: '/profile', roles: ['super_admin', 'admin', 'teacher', 'reception', 'viewer'] },
];

export default function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { userData, logout } = useAuth();

  const visibleNavItems = navItems.filter(
    (item) => userData && item.roles.includes(userData.role)
  );

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <aside
      className={`fixed left-0 top-0 h-full z-40 transition-all duration-300 ${
        collapsed ? 'w-20' : 'w-72'
      }`}
    >
      <div className="h-full bg-white/80 backdrop-blur-xl border-r border-[#0B7A3B]/10 shadow-lg shadow-[#0B7A3B]/5 flex flex-col">
        {/* School Branding */}
        <div className={`flex items-center gap-3 p-4 border-b border-[#0B7A3B]/10 ${collapsed ? 'justify-center' : ''}`}>
          <img
            src="/assets/logo.png"
            alt="De-Best Gloryland School"
            className="w-10 h-10 object-contain flex-shrink-0"
          />
          {!collapsed && (
            <div className="overflow-hidden">
              <h1 className="text-sm font-bold text-[#0B7A3B] leading-tight truncate">De-Best Gloryland</h1>
              <p className="text-xs text-[#4B5563] truncate">School</p>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-1">
          {visibleNavItems.map((item) => {
            const active = isActive(item.path);
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group ${
                  active
                    ? 'bg-[#0B7A3B] text-white shadow-md shadow-[#0B7A3B]/30'
                    : 'text-[#4B5563] hover:bg-[#D1FAE5]/50 hover:text-[#0B7A3B]'
                } ${collapsed ? 'justify-center' : ''}`}
                title={collapsed ? item.label : undefined}
              >
                <item.icon className={`w-5 h-5 flex-shrink-0 ${active ? 'text-[#B8E620]' : 'text-[#4B5563] group-hover:text-[#0B7A3B]'}`} />
                {!collapsed && <span className="truncate">{item.label}</span>}
                {active && !collapsed && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-[#B8E620]" />}
              </button>
            );
          })}
        </nav>

        {/* Bottom Section */}
        <div className="p-2 border-t border-[#0B7A3B]/10 space-y-1">
          {/* User Info */}
          {!collapsed && userData && (
            <div className="px-3 py-2 mb-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-[#0B7A3B] flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                  {userData.displayName?.charAt(0).toUpperCase() || 'U'}
                </div>
                <div className="overflow-hidden flex-1 min-w-0">
                  <p className="text-sm font-medium text-[#111827] truncate">{userData.displayName}</p>
                  <p className="text-xs text-[#4B5563] truncate capitalize flex items-center gap-1">
                    <Shield className="w-3 h-3 text-[#0B7A3B]" />
                    {userData.role?.replace('_', ' ')}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Logout */}
          <button
            onClick={handleLogout}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-[#EF4444] hover:bg-[#EF4444]/10 transition-all duration-200 ${collapsed ? 'justify-center' : ''}`}
            title={collapsed ? 'Logout' : undefined}
          >
            <LogOut className="w-5 h-5 flex-shrink-0" />
            {!collapsed && <span>Logout</span>}
          </button>

          {/* Collapse Toggle */}
          <button
            onClick={onToggle}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-[#4B5563] hover:bg-[#D1FAE5]/50 transition-all duration-200 ${collapsed ? 'justify-center' : ''}`}
          >
            {collapsed ? <ChevronRight className="w-5 h-5" /> : <><ChevronLeft className="w-5 h-5" /> <span>Collapse</span></>}
          </button>
        </div>
      </div>
    </aside>
  );
}
