import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle, Users, Calendar, TrendingUp, CheckCircle,
  Plus, MessageSquare, Eye, Zap, Clock, RefreshCw,
} from 'lucide-react';
import { Card, StatCard } from '../../components/ui/Card';
import { Badge, AvailabilityBadge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { ReadinessBar, ReadinessDot } from '../../components/ui/ReadinessBar';
import { mockAthletes, mockTeamStats, mockCalendarEvents, mockNotifications, mockWellnessTrend } from '../../lib/mockData';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { useAuth } from '../../context/AuthContext';
import { useTeamData } from '../../hooks/useTeamData';

const MATCH_DAY_COLORS: Record<string, string> = {
  'MD-5': '#4DA6FF', 'MD-4': '#7B5CFA', 'MD-3': '#FF8C42',
  'MD-2': '#FFD166', 'MD-1': '#FF4D6A', 'MD': '#00E5A0',
  'MD+1': '#555570', 'MD+2': '#2A2A3A',
};

const eventTypeColor: Record<string, string> = {
  match: '#00E5A0', training: '#7B5CFA', lift: '#FF8C42',
  recovery: '#4DA6FF', off: '#555570', staff: '#FFD166',
};

export function CoachDashboard() {
  const navigate = useNavigate();
  const { isDemoMode, profile } = useAuth();
  const real = useTeamData();
  const [selectedAthlete, setSelectedAthlete] = useState<string | null>(null);

  // ── Data source: real or demo ─────────────────────────────────────────────
  const athletes  = isDemoMode ? mockAthletes   : real.members;
  const stats     = isDemoMode ? mockTeamStats   : real.stats;
  const events    = isDemoMode ? mockCalendarEvents.slice(0, 5) : real.calendarEvents.slice(0, 5);
  const trend     = isDemoMode ? mockWellnessTrend : real.wellnessTrend.map(t => ({ date: t.date, readiness: t.avg }));
  const alerts    = isDemoMode
    ? mockNotifications.filter(n => n.urgent && !n.read)
    : real.injuries.filter(i => i.severity === 'severe').map(i => ({ id: i.id, message: `${i.athleteName} — ${i.bodyPart} (${i.severity})` }));
  const highRisk  = isDemoMode
    ? mockAthletes.filter(a => a.readiness < 60 || a.status !== 'available')
    : real.members.filter(m => m.readiness < 60 || m.status !== 'available');

  const today = new Date().toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric' });

  if (!isDemoMode && real.loading) {
    return (
      <div className="flex items-center justify-center h-64 gap-3 text-content-muted">
        <RefreshCw size={18} className="animate-spin" />
        <span className="text-sm">Loading team data…</span>
      </div>
    );
  }

  if (!isDemoMode && real.error) {
    return (
      <div className="bg-status-red/10 border border-status-red/30 rounded-xl p-6 text-center">
        <AlertTriangle size={24} className="text-status-red mx-auto mb-2" />
        <p className="text-sm text-status-red font-medium">{real.error}</p>
        <button onClick={real.refetch} className="mt-3 text-xs text-content-muted hover:text-content-primary underline">Retry</button>
      </div>
    );
  }

  const totalAthletes = isDemoMode ? mockTeamStats.totalAthletes : real.stats.total;
  const avgReadiness  = isDemoMode ? mockTeamStats.avgReadiness   : real.stats.avgReadiness;
  const available     = isDemoMode ? mockTeamStats.available       : real.stats.available;
  const checkedIn     = isDemoMode ? mockTeamStats.checkInToday    : real.stats.checkedInToday;
  const checkInRate   = isDemoMode ? mockTeamStats.checkInRate      : real.stats.checkInRate;
  const compliance    = isDemoMode ? mockTeamStats.complianceThisWeek : real.stats.checkInRate;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-content-primary">Team Command Center</h1>
          <p className="text-content-secondary text-sm mt-0.5">
            {today}{real.teamName ? ` · ${real.teamName}` : ''}
            {isDemoMode && <span className="ml-2 text-xs text-status-yellow bg-status-yellow/10 px-2 py-0.5 rounded-full">Demo</span>}
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button variant="secondary" icon={<Plus size={14} />} onClick={() => navigate('/app/calendar')}>Add Match</Button>
          <Button variant="secondary" icon={<Plus size={14} />} onClick={() => navigate('/app/training')}>Training Session</Button>
          <Button variant="primary" icon={<Eye size={14} />} onClick={() => navigate('/app/analytics')}>Team Readiness</Button>
        </div>
      </div>

      {/* Urgent alerts */}
      {alerts.length > 0 && (
        <div className="bg-status-red/10 border border-status-red/30 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle size={16} className="text-status-red" />
            <span className="font-semibold text-status-red text-sm">{alerts.length} urgent alert{alerts.length > 1 ? 's' : ''}</span>
          </div>
          <div className="space-y-1">
            {alerts.map((a: any) => (
              <p key={a.id} className="text-sm text-content-secondary">{a.message}</p>
            ))}
          </div>
        </div>
      )}

      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard label="Team Readiness" value={`${avgReadiness}%`} change="avg today" changePositive={avgReadiness >= 70} accent="yellow" icon={<TrendingUp size={16} />} />
        <StatCard label="Available" value={available} change={`${totalAthletes} total`} changePositive accent="green" icon={<Users size={16} />} />
        <StatCard label="Check-Ins Today" value={`${checkedIn}/${totalAthletes}`} change={`${checkInRate}% rate`} changePositive={checkInRate >= 70} accent="blue" icon={<CheckCircle size={16} />} />
        <StatCard label="Weekly Compliance" value={`${compliance}%`} change="training sessions" changePositive={compliance >= 75} accent="orange" icon={<Calendar size={16} />} />
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Squad availability */}
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h2 className="section-title">Squad Availability</h2>
              <div className="flex items-center gap-2">
                {!isDemoMode && (
                  <button onClick={real.refetch} className="text-content-muted hover:text-content-primary transition-colors">
                    <RefreshCw size={13} />
                  </button>
                )}
                <Button variant="ghost" size="sm" onClick={() => navigate('/app/athletes')}>View all</Button>
              </div>
            </div>

            {athletes.length === 0 ? (
              <div className="text-center py-8 text-content-muted">
                <Users size={32} className="mx-auto mb-2 opacity-30" />
                <p className="text-sm">No athletes in your team yet.</p>
                <p className="text-xs mt-1">Invite athletes via the mobile app using your team code.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {athletes.slice(0, 10).map((a: any) => (
                  <div
                    key={a.id}
                    className={`flex items-center gap-3 p-2.5 rounded-lg cursor-pointer transition-colors ${selectedAthlete === a.id ? 'bg-primary/10 border border-primary/20' : 'hover:bg-bg-elevated'}`}
                    onClick={() => setSelectedAthlete(selectedAthlete === a.id ? null : a.id)}
                  >
                    <div className="w-7 h-7 rounded-full bg-bg-elevated flex items-center justify-center text-xs font-bold text-content-secondary flex-shrink-0">
                      {a.jerseyNumber ?? '#'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-content-primary truncate">{a.name}</span>
                        <Badge variant="default" size="sm">{a.position}</Badge>
                      </div>
                      {a.activeInjury && (
                        <p className="text-[10px] text-status-yellow truncate">{a.activeInjury}</p>
                      )}
                    </div>
                    <div className="w-28 flex-shrink-0">
                      <ReadinessBar value={a.readiness} size="sm" />
                    </div>
                    <div className="flex-shrink-0 w-24 text-right">
                      <AvailabilityBadge status={a.status} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Readiness trend */}
          <Card>
            <h2 className="section-title mb-4">Team Readiness — This Week</h2>
            {trend.length === 0 ? (
              <div className="h-40 flex items-center justify-center text-content-muted text-sm">
                No wellness data yet — athletes need to submit check-ins on mobile.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={160}>
                <LineChart data={trend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2A2A3A" />
                  <XAxis dataKey="date" tick={{ fill: '#8888AA', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#8888AA', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1A1A25', border: '1px solid #2A2A3A', borderRadius: 8 }}
                    labelStyle={{ color: '#F0F0FF' }}
                    itemStyle={{ color: '#00E5A0' }}
                    formatter={(v: number) => [`${v}%`, 'Avg Readiness']}
                  />
                  <Line type="monotone" dataKey="readiness" stroke="#00E5A0" strokeWidth={2} dot={{ fill: '#00E5A0', r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </Card>
        </div>

        {/* Right column */}
        <div className="space-y-4">
          {/* High-risk athletes */}
          <Card>
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle size={16} className="text-status-red" />
              <h2 className="section-title">Requires Attention</h2>
            </div>
            {highRisk.length === 0 ? (
              <p className="text-content-muted text-sm">All athletes cleared ✓</p>
            ) : (
              <div className="space-y-2">
                {highRisk.slice(0, 5).map((a: any) => (
                  <div key={a.id} className="flex items-center gap-2 p-2 rounded-lg bg-bg-elevated">
                    <ReadinessDot value={a.readiness} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-content-primary truncate">{a.name}</p>
                      <p className="text-[11px] text-content-muted truncate">{a.activeInjury ?? `Readiness ${a.readiness}%`}</p>
                    </div>
                    <AvailabilityBadge status={a.status} />
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Upcoming schedule */}
          <Card>
            <div className="flex items-center gap-2 mb-3">
              <Clock size={16} className="text-content-secondary" />
              <h2 className="section-title">Upcoming Schedule</h2>
            </div>
            {events.length === 0 ? (
              <p className="text-content-muted text-sm">No upcoming events. Add one via the calendar.</p>
            ) : (
              <div className="space-y-2">
                {events.map((ev: any) => (
                  <div key={ev.id} className="flex items-start gap-3 p-2 rounded-lg hover:bg-bg-elevated transition-colors cursor-pointer">
                    <div
                      className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0"
                      style={{ backgroundColor: ev.matchDayTag ? MATCH_DAY_COLORS[ev.matchDayTag] : eventTypeColor[ev.type] ?? '#555570' }}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-content-primary truncate">{ev.title}</p>
                      <p className="text-[11px] text-content-muted">
                        {ev.date}{ev.time ? ` · ${ev.time}` : ''}{ev.matchDayTag ? ` · ${ev.matchDayTag}` : ''}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <Button variant="ghost" size="sm" className="w-full mt-2" onClick={() => navigate('/app/calendar')}>
              View full calendar
            </Button>
          </Card>

          {/* Quick actions */}
          <Card>
            <div className="flex items-center gap-2 mb-3">
              <Zap size={16} className="text-primary" />
              <h2 className="section-title">Quick Actions</h2>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: 'Add Match', icon: <Plus size={13} />, onClick: () => navigate('/app/calendar') },
                { label: 'Training', icon: <Calendar size={13} />, onClick: () => navigate('/app/training') },
                { label: 'Readiness', icon: <TrendingUp size={13} />, onClick: () => navigate('/app/analytics') },
                { label: 'Message', icon: <MessageSquare size={13} />, onClick: () => navigate('/app/messages') },
              ].map(a => (
                <button
                  key={a.label}
                  onClick={a.onClick}
                  className="flex items-center gap-1.5 p-2.5 rounded-lg bg-bg-elevated hover:bg-primary/10 hover:text-primary hover:border-primary/30 border border-transparent text-content-secondary text-xs font-medium transition-all duration-200"
                >
                  {a.icon} {a.label}
                </button>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
