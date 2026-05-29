import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, Dumbbell, Calendar, Heart, Activity,
  BarChart2, MessageSquare, Settings, LogOut, ChevronLeft,
  Zap, Shield, X
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import type { UserRole } from '../../types';

interface SidebarProps {
  collapsed: boolean;
  onCollapse: (v: boolean) => void;
  mobileOpen: boolean;
  onMobileClose: () => void;
}

interface NavItem {
  label: string;
  path: string;
  icon: React.ReactNode;
  roles?: UserRole[];
}

const navItems: NavItem[] = [
  { label: 'Overview', path: '/app', icon: <LayoutDashboard size={18} /> },
  { label: 'Athletes', path: '/app/athletes', icon: <Users size={18} />, roles: ['coach', 'strength_coach', 'physio', 'trainer'] },
  { label: 'Training', path: '/app/training', icon: <Dumbbell size={18} /> },
  { label: 'Calendar', path: '/app/calendar', icon: <Calendar size={18} /> },
  { label: 'Wellness', path: '/app/wellness', icon: <Heart size={18} /> },
  { label: 'Recovery', path: '/app/recovery', icon: <Activity size={18} /> },
  { label: 'Analytics', path: '/app/analytics', icon: <BarChart2 size={18} />, roles: ['coach', 'strength_coach', 'physio', 'trainer'] },
  { label: 'Messages', path: '/app/messages', icon: <MessageSquare size={18} /> },
  { label: 'Settings', path: '/app/settings', icon: <Settings size={18} /> },
];

const roleColor: Record<string, string> = {
  coach: '#7B5CFA',
  strength_coach: '#FF8C42',
  physio: '#4DA6FF',
  trainer: '#4DA6FF',
  athlete: '#00E5A0',
};

const roleLabel: Record<string, string> = {
  coach: 'Coach',
  strength_coach: 'S&C Coach',
  physio: 'Physio',
  trainer: 'Trainer',
  athlete: 'Athlete',
};

export function Sidebar({ collapsed, onCollapse, mobileOpen, onMobileClose }: SidebarProps) {
  const { profile, demoRole, signOut } = useAuth();
  const navigate = useNavigate();
  const role = profile?.role ?? demoRole ?? 'coach';
  const color = roleColor[role] ?? '#00E5A0';

  const visibleItems = navItems.filter(item =>
    !item.roles || item.roles.includes(role as UserRole)
  );

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const inner = (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className={`flex items-center gap-3 px-4 py-5 border-b border-border ${collapsed ? 'justify-center' : ''}`}>
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center flex-shrink-0">
          <Zap size={16} className="text-bg" />
        </div>
        {!collapsed && (
          <span className="font-bold text-lg tracking-tight text-content-primary">
            P3rformX
          </span>
        )}
        {/* Mobile close */}
        <button onClick={onMobileClose} className="ml-auto lg:hidden text-content-secondary hover:text-content-primary">
          <X size={20} />
        </button>
      </div>

      {/* Role badge */}
      {!collapsed && (
        <div className="px-4 py-3 border-b border-border">
          <div className="flex items-center gap-2">
            <Shield size={12} style={{ color }} />
            <span className="text-xs font-medium" style={{ color }}>
              {roleLabel[role]}
            </span>
          </div>
          <p className="text-xs text-content-muted mt-0.5 truncate">
            {profile?.full_name ?? 'Demo Mode'}
          </p>
        </div>
      )}

      {/* Nav items */}
      <nav className="flex-1 py-3 px-2 overflow-y-auto no-scrollbar">
        <div className="flex flex-col gap-0.5">
          {visibleItems.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/app'}
              onClick={onMobileClose}
              className={({ isActive }) =>
                `nav-link ${isActive ? 'active' : ''} ${collapsed ? 'justify-center px-2' : ''}`
              }
            >
              <span className="flex-shrink-0">{item.icon}</span>
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          ))}
        </div>
      </nav>

      {/* Footer */}
      <div className="border-t border-border p-2">
        <button
          onClick={handleSignOut}
          className={`nav-link w-full text-status-red/70 hover:text-status-red hover:bg-status-red/10 ${collapsed ? 'justify-center' : ''}`}
        >
          <LogOut size={18} />
          {!collapsed && <span>Sign Out</span>}
        </button>
        {/* Collapse toggle — desktop only */}
        <button
          onClick={() => onCollapse(!collapsed)}
          className={`hidden lg:flex nav-link w-full mt-0.5 ${collapsed ? 'justify-center' : ''}`}
        >
          <ChevronLeft size={18} className={`transition-transform duration-300 ${collapsed ? 'rotate-180' : ''}`} />
          {!collapsed && <span className="text-xs">Collapse</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={`hidden lg:flex flex-col bg-bg-card border-r border-border flex-shrink-0 transition-all duration-300 ${
          collapsed ? 'w-[60px]' : 'w-[220px]'
        }`}
      >
        {inner}
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/60" onClick={onMobileClose} />
          <aside className="relative z-10 w-64 bg-bg-card border-r border-border flex flex-col animate-slide-up">
            {inner}
          </aside>
        </div>
      )}
    </>
  );
}
