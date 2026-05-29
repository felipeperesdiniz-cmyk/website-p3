import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Search, Menu, ChevronDown, User, Settings, LogOut, CheckCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSmartNotifications } from '../../hooks/useSmartNotifications';

interface TopBarProps {
  onMenuClick: () => void;
}

const TYPE_ICON: Record<string, string> = {
  alert:    '🔴',
  checkin:  '📋',
  match:    '⚽',
  recovery: '💊',
  workout:  '🏋️',
  update:   '📣',
};

export function TopBar({ onMenuClick }: TopBarProps) {
  const { profile, demoRole, signOut } = useAuth();
  const navigate = useNavigate();
  const notifications = useSmartNotifications();

  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen,   setNotifOpen]   = useState(false);
  const [readIds,     setReadIds]     = useState<Set<string>>(new Set());

  const profileRef = useRef<HTMLDivElement>(null);
  const notifRef   = useRef<HTMLDivElement>(null);

  const name   = profile?.full_name ?? (demoRole ? `${demoRole} (demo)` : 'User');
  const unread = notifications.filter(n => !n.read && !readIds.has(n.id)).length;

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
      if (notifRef.current   && !notifRef.current.contains(e.target as Node))   setNotifOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  function markAllRead() {
    setReadIds(new Set(notifications.map(n => n.id)));
  }

  function markRead(id: string) {
    setReadIds(prev => new Set([...prev, id]));
  }

  return (
    <header className="h-14 border-b border-border bg-bg-card flex items-center px-4 gap-3 flex-shrink-0">
      {/* Mobile menu */}
      <button
        onClick={onMenuClick}
        className="lg:hidden p-2 rounded-lg text-content-secondary hover:text-content-primary hover:bg-bg-elevated transition-colors"
      >
        <Menu size={20} />
      </button>

      {/* Search */}
      <div className="flex-1 max-w-sm hidden sm:flex items-center gap-2 bg-bg-elevated border border-border rounded-lg px-3 py-1.5">
        <Search size={14} className="text-content-muted flex-shrink-0" />
        <input
          type="text"
          placeholder="Search athletes, sessions…"
          className="bg-transparent text-sm text-content-primary placeholder-content-muted outline-none w-full"
        />
        <kbd className="text-[10px] text-content-muted bg-bg px-1.5 py-0.5 rounded border border-border hidden md:block">⌘K</kbd>
      </div>
      <div className="flex-1 lg:hidden" />

      {/* Right side */}
      <div className="flex items-center gap-2">

        {/* ── Notifications ───────────────────────────────────────────────── */}
        <div ref={notifRef} className="relative">
          <button
            onClick={() => { setNotifOpen(!notifOpen); setProfileOpen(false); }}
            className="relative p-2 rounded-lg text-content-secondary hover:text-content-primary hover:bg-bg-elevated transition-colors"
            aria-label="Notifications"
          >
            <Bell size={18} />
            {unread > 0 && (
              <span className="absolute top-1.5 right-1.5 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-status-red opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-status-red" />
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-full mt-2 w-84 bg-bg-elevated border border-border rounded-xl shadow-2xl z-50 overflow-hidden animate-fade-in"
              style={{ width: '340px' }}>
              {/* Header */}
              <div className="px-4 py-3 border-b border-border flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm text-content-primary">Notifications</span>
                  {unread > 0 && (
                    <span className="badge-red text-[10px] py-0.5 px-1.5">{unread} new</span>
                  )}
                </div>
                {unread > 0 && (
                  <button
                    onClick={markAllRead}
                    className="flex items-center gap-1 text-[11px] text-content-muted hover:text-primary transition-colors"
                  >
                    <CheckCheck size={12} /> Mark all read
                  </button>
                )}
              </div>

              {/* List */}
              <div className="max-h-96 overflow-y-auto divide-y divide-border/50">
                {notifications.map(n => {
                  const isRead = n.read || readIds.has(n.id);
                  return (
                    <div
                      key={n.id}
                      onClick={() => markRead(n.id)}
                      className={`px-4 py-3 hover:bg-bg-card transition-colors cursor-pointer ${!isRead ? 'bg-primary/5' : ''}`}
                    >
                      <div className="flex items-start gap-2.5">
                        <span className="text-base leading-none mt-0.5 flex-shrink-0">
                          {TYPE_ICON[n.type] ?? '📬'}
                        </span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-0.5">
                            <span className="text-xs font-semibold text-content-primary">{n.title}</span>
                            {n.urgent && !isRead && (
                              <span className="badge-red text-[9px] py-0 px-1.5 leading-tight">urgent</span>
                            )}
                          </div>
                          <p className="text-[11px] text-content-secondary leading-relaxed line-clamp-2">{n.message}</p>
                          <span className="text-[10px] text-content-muted mt-1 block">{n.time}</span>
                        </div>
                        {!isRead && (
                          <span className="w-2 h-2 rounded-full bg-primary flex-shrink-0 mt-1" />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Footer */}
              <div className="px-4 py-2.5 border-t border-border text-center">
                <button
                  onClick={() => { navigate('/app/analytics'); setNotifOpen(false); }}
                  className="text-[11px] text-primary hover:text-primary/80 transition-colors"
                >
                  View analytics dashboard →
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ── Profile ─────────────────────────────────────────────────────── */}
        <div ref={profileRef} className="relative">
          <button
            onClick={() => { setProfileOpen(!profileOpen); setNotifOpen(false); }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-bg-elevated transition-colors"
          >
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-xs font-bold text-bg">
              {name.slice(0, 1).toUpperCase()}
            </div>
            <span className="text-sm font-medium text-content-primary hidden md:block max-w-[120px] truncate capitalize">
              {name.split(' ')[0]}
            </span>
            <ChevronDown size={14} className="text-content-muted hidden md:block" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-full mt-2 w-52 bg-bg-elevated border border-border rounded-xl shadow-2xl z-50 overflow-hidden animate-fade-in">
              <div className="px-4 py-3 border-b border-border">
                <p className="text-sm font-semibold text-content-primary">{name}</p>
                <p className="text-xs text-content-muted capitalize">{profile?.role ?? demoRole}</p>
              </div>
              <div className="p-1">
                <button
                  onClick={() => { navigate('/app/settings'); setProfileOpen(false); }}
                  className="btn-ghost w-full justify-start text-sm"
                >
                  <User size={14} /> Profile
                </button>
                <button
                  onClick={() => { navigate('/app/settings'); setProfileOpen(false); }}
                  className="btn-ghost w-full justify-start text-sm"
                >
                  <Settings size={14} /> Settings
                </button>
                <div className="border-t border-border my-1" />
                <button
                  onClick={async () => { await signOut(); navigate('/'); }}
                  className="btn-ghost w-full justify-start text-sm text-status-red/80 hover:text-status-red hover:bg-status-red/10"
                >
                  <LogOut size={14} /> Sign out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
