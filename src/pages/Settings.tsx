import { useState } from 'react';
import { Save, Shield, Bell, Palette, Database, RefreshCw, CheckCircle, LogOut } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { useTeamData } from '../hooks/useTeamData';
import { supabase } from '../lib/supabase';
import type { UserRole } from '../types';

function Toggle({ defaultChecked = true, label, desc }: { defaultChecked?: boolean; label: string; desc: string }) {
  const [on, setOn] = useState(defaultChecked);
  return (
    <div
      className="flex items-center justify-between p-3 rounded-lg hover:bg-bg-elevated transition-colors cursor-pointer"
      onClick={() => setOn(!on)}
    >
      <div>
        <p className="text-sm font-medium text-content-primary">{label}</p>
        <p className="text-xs text-content-muted">{desc}</p>
      </div>
      <div
        className={`relative w-10 h-5 rounded-full border transition-all flex-shrink-0 ${on ? 'bg-primary/80 border-primary' : 'bg-bg-elevated border-border'}`}
      >
        <div className={`absolute top-0.5 w-4 h-4 bg-bg rounded-full transition-transform shadow-sm ${on ? 'translate-x-5' : 'translate-x-0.5'}`} />
      </div>
    </div>
  );
}

export function SettingsPage() {
  const { profile, demoRole, setDemoRole, isDemoMode, signOut } = useAuth();
  const real = useTeamData();

  const [tab, setTab]       = useState<'profile' | 'notifications' | 'appearance' | 'data'>('profile');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved]   = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Profile form
  const [fullName, setFullName]       = useState(profile?.full_name ?? '');
  const [position, setPosition]       = useState(profile?.position ?? '');
  const [jerseyNum, setJerseyNum]     = useState(String(profile?.jersey_number ?? ''));

  const role = profile?.role ?? demoRole;

  async function handleSaveProfile() {
    if (isDemoMode) {
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
      return;
    }
    if (!profile) return;

    setSaving(true);
    setSaveError(null);

    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name:     fullName.trim() || profile.full_name,
          position:      position.trim() || null,
          jersey_number: jerseyNum ? parseInt(jerseyNum) : null,
          updated_at:    new Date().toISOString(),
        })
        .eq('id', profile.id);

      if (error) throw error;

      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err: any) {
      setSaveError(err.message ?? 'Failed to save');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6 animate-fade-in max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-content-primary">Settings</h1>
        <p className="text-content-secondary text-sm mt-0.5">
          Manage your account and preferences
          {isDemoMode && <span className="ml-2 text-xs text-status-yellow bg-status-yellow/10 px-2 py-0.5 rounded-full">Demo</span>}
        </p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border gap-0 flex-wrap">
        {[
          { id: 'profile',       label: 'Profile',        icon: <Shield size={14} /> },
          { id: 'notifications', label: 'Notifications',  icon: <Bell size={14} /> },
          { id: 'appearance',    label: 'Appearance',     icon: <Palette size={14} /> },
          { id: 'data',          label: 'Data & Privacy', icon: <Database size={14} /> },
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as typeof tab)}
            className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors ${tab === t.id ? 'border-primary text-primary' : 'border-transparent text-content-secondary hover:text-content-primary'}`}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* PROFILE */}
      {tab === 'profile' && (
        <Card>
          <h2 className="section-title mb-5">Account Profile</h2>
          <div className="space-y-5">
            {/* Avatar + name */}
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-2xl font-bold text-bg flex-shrink-0">
                {(fullName || profile?.full_name || 'D')[0]?.toUpperCase()}
              </div>
              <div>
                <p className="font-semibold text-content-primary">{fullName || profile?.full_name || 'Demo User'}</p>
                <p className="text-sm text-content-muted capitalize">{role} {real.teamName ? `· ${real.teamName}` : ''}</p>
                <button className="text-xs text-primary mt-1 hover:underline opacity-50 cursor-not-allowed" disabled>Change photo (coming soon)</button>
              </div>
            </div>

            {/* Form fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-content-muted block mb-1">Full Name</label>
                <input
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  className="input"
                  placeholder="Your full name"
                />
              </div>
              <div>
                <label className="text-xs text-content-muted block mb-1">Role</label>
                <input
                  value={role ?? 'coach'}
                  className="input opacity-50 cursor-not-allowed capitalize"
                  readOnly
                />
              </div>
              {(role === 'athlete') && (
                <>
                  <div>
                    <label className="text-xs text-content-muted block mb-1">Position</label>
                    <select value={position} onChange={e => setPosition(e.target.value)} className="input capitalize">
                      <option value="">Select position…</option>
                      {['GK', 'DEF', 'MID', 'FWD'].map(p => <option key={p}>{p}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-content-muted block mb-1">Jersey Number</label>
                    <input
                      type="number" min={1} max={99}
                      value={jerseyNum}
                      onChange={e => setJerseyNum(e.target.value)}
                      className="input"
                      placeholder="#"
                    />
                  </div>
                </>
              )}
              <div className="sm:col-span-2">
                <label className="text-xs text-content-muted block mb-1">Email</label>
                <input
                  value={(profile as any)?.email ?? 'demo@p3rformx.com'}
                  className="input opacity-50 cursor-not-allowed"
                  readOnly
                />
              </div>
            </div>

            {/* Team info */}
            {real.teamId && (
              <div className="bg-bg-elevated border border-border rounded-xl p-4">
                <p className="text-xs font-semibold text-content-muted uppercase tracking-wider mb-2">Team</p>
                <p className="text-sm font-semibold text-content-primary">{real.teamName}</p>
                <p className="text-xs text-content-muted mt-0.5">{real.stats.total} members · {real.stats.available} available</p>
              </div>
            )}

            {/* Demo mode switcher */}
            <div className="bg-bg-elevated border border-border rounded-xl p-4">
              <p className="text-sm font-semibold text-content-primary mb-0.5">Demo Role Switcher</p>
              <p className="text-xs text-content-muted mb-3">Preview any role without signing in with a real account</p>
              <div className="flex flex-wrap gap-2">
                {(['coach', 'strength_coach', 'physio', 'athlete'] as UserRole[]).map(r => (
                  <button
                    key={r}
                    onClick={() => setDemoRole(r)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${demoRole === r && isDemoMode ? 'bg-primary/10 text-primary border-primary/30' : 'text-content-secondary border-border hover:border-content-muted/40'}`}
                  >
                    {r === 'strength_coach' ? 'S&C Coach' : r.charAt(0).toUpperCase() + r.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {saveError && (
              <div className="bg-status-red/10 border border-status-red/30 rounded-lg p-3 text-sm text-status-red">
                {saveError}
              </div>
            )}

            <div className="flex items-center gap-3">
              <Button
                variant="primary"
                icon={saved ? <CheckCircle size={14} /> : saving ? <RefreshCw size={14} className="animate-spin" /> : <Save size={14} />}
                onClick={handleSaveProfile}
                disabled={saving}
              >
                {saved ? 'Saved!' : saving ? 'Saving…' : 'Save Changes'}
              </Button>
              {isDemoMode && <span className="text-xs text-content-muted">Demo mode — changes won't persist</span>}
            </div>
          </div>
        </Card>
      )}

      {/* NOTIFICATIONS */}
      {tab === 'notifications' && (
        <Card>
          <h2 className="section-title mb-5">Notification Preferences</h2>
          <div className="space-y-1 mb-6">
            <Toggle label="Match day reminders"        desc="Get notified 24h and 2h before matches" />
            <Toggle label="Missed check-in alerts"     desc="Remind athletes who haven't checked in by 10am" />
            <Toggle label="High-risk athlete alerts"   desc="Instant alerts when readiness drops below 50%" defaultChecked />
            <Toggle label="Workout completion updates" desc="Notify when athletes complete sessions" />
            <Toggle label="Recovery task reminders"    desc="Daily reminders for assigned recovery work" defaultChecked />
            <Toggle label="Staff messages"             desc="Notifications for new messages in staff channels" defaultChecked />
            <Toggle label="Injury status changes"      desc="Alert when injury severity or RTP stage changes" defaultChecked />
          </div>

          <p className="text-xs text-content-muted mb-4">Push notifications are delivered via the P3rformX mobile app. Web notifications require browser permission.</p>

          <Button variant="primary" icon={<Save size={14} />}>
            Save Preferences
          </Button>
        </Card>
      )}

      {/* APPEARANCE */}
      {tab === 'appearance' && (
        <Card>
          <h2 className="section-title mb-5">Appearance</h2>
          <div className="space-y-6">
            <div>
              <p className="text-sm font-medium text-content-primary mb-1">Theme</p>
              <p className="text-xs text-content-muted mb-3">P3rformX is designed dark-first for stadium environments</p>
              <div className="flex gap-3">
                <button className="px-4 py-2 rounded-lg text-sm border border-primary/50 bg-primary/10 text-primary font-medium">Dark</button>
                <button className="px-4 py-2 rounded-lg text-sm border border-border text-content-muted font-medium opacity-40 cursor-not-allowed" disabled>Light (coming soon)</button>
              </div>
            </div>

            <div>
              <p className="text-sm font-medium text-content-primary mb-1">Accent Color</p>
              <p className="text-xs text-content-muted mb-3">Customise your dashboard highlight color</p>
              <div className="flex gap-3">
                {[
                  { color: '#00E5A0', name: 'Mint' },
                  { color: '#7B5CFA', name: 'Purple' },
                  { color: '#4DA6FF', name: 'Blue' },
                  { color: '#FF8C42', name: 'Orange' },
                  { color: '#FF4D6A', name: 'Red' },
                ].map(({ color, name }) => (
                  <button
                    key={color}
                    title={name}
                    className={`w-9 h-9 rounded-full border-2 transition-all ${color === '#00E5A0' ? 'border-white scale-110 shadow-lg' : 'border-transparent opacity-60 hover:opacity-100 hover:scale-105'}`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>

            <div>
              <p className="text-sm font-medium text-content-primary mb-1">Sidebar</p>
              <div className="flex gap-3">
                <button className="px-4 py-2 rounded-lg text-sm border border-primary/50 bg-primary/10 text-primary font-medium">Expanded</button>
                <button className="px-4 py-2 rounded-lg text-sm border border-border text-content-secondary hover:border-border/60 font-medium">Collapsed</button>
              </div>
            </div>

            <div>
              <p className="text-sm font-medium text-content-primary mb-1">Data Density</p>
              <div className="flex gap-3">
                <button className="px-4 py-2 rounded-lg text-sm border border-border text-content-secondary hover:border-border/60 font-medium">Compact</button>
                <button className="px-4 py-2 rounded-lg text-sm border border-primary/50 bg-primary/10 text-primary font-medium">Comfortable</button>
                <button className="px-4 py-2 rounded-lg text-sm border border-border text-content-secondary hover:border-border/60 font-medium">Spacious</button>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* DATA */}
      {tab === 'data' && (
        <div className="space-y-4">
          <Card>
            <h2 className="section-title mb-4">Data & Privacy</h2>
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-bg-elevated border border-border">
                <p className="font-semibold text-content-primary mb-1 text-sm">Your Data Storage</p>
                <p className="text-content-muted text-xs leading-relaxed">
                  P3rformX stores your wellness check-ins, workout logs, and performance data securely on Supabase with Row-Level Security (RLS).
                  Only authorised team members can access your data based on your role and team membership.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-bg-elevated border border-border">
                <p className="font-semibold text-content-primary mb-1 text-sm">Supabase Connection</p>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2 h-2 rounded-full bg-status-green" />
                  <span className="text-xs text-status-green">Connected</span>
                  <span className="text-xs text-content-muted ml-1">· zybhuaqwstzxjffzacyf.supabase.co</span>
                </div>
                <p className="text-xs text-content-muted">Real-time sync enabled · RLS active on all tables</p>
              </div>

              <div className="p-4 rounded-xl bg-bg-elevated border border-border">
                <p className="font-semibold text-content-primary mb-1 text-sm">Export Your Data</p>
                <p className="text-content-muted text-xs mb-3">Download a CSV of your wellness history, workout logs, and performance tests</p>
                <button className="px-3 py-1.5 text-xs font-medium border border-border rounded-lg text-content-secondary hover:border-border/60 transition-colors">
                  Request Data Export
                </button>
              </div>
            </div>
          </Card>

          {/* Sign out */}
          {!isDemoMode && profile && (
            <Card>
              <h2 className="section-title mb-4">Session</h2>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-content-primary">Signed in as <span className="font-semibold">{(profile as any).email ?? profile.full_name}</span></p>
                  <p className="text-xs text-content-muted mt-0.5">Role: {profile.role}</p>
                </div>
                <Button variant="secondary" icon={<LogOut size={14} />} onClick={signOut}>
                  Sign Out
                </Button>
              </div>
            </Card>
          )}

          <Card>
            <div className="p-1">
              <p className="font-semibold text-status-red text-sm mb-1">Danger Zone</p>
              <p className="text-content-muted text-xs mb-3">Permanently delete your account and all associated data. This cannot be undone.</p>
              <button className="text-xs text-status-red hover:underline border border-status-red/30 px-3 py-1.5 rounded-lg hover:bg-status-red/10 transition-colors">
                Delete My Account
              </button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
