import { useNavigate } from 'react-router-dom';
import {
  Plus, AlertTriangle, Activity, CheckCircle, Clock, Zap, Flag, RefreshCw,
} from 'lucide-react';
import { Card, StatCard } from '../../components/ui/Card';
import { Badge, AvailabilityBadge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { mockAthletes, mockInjuries, mockRecoveryPrograms } from '../../lib/mockData';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { useAuth } from '../../context/AuthContext';
import { useTeamData } from '../../hooks/useTeamData';

const severityColor: Record<string, string> = {
  mild: '#00E5A0', moderate: '#FFD166', severe: '#FF4D6A',
};

const PAIN_TREND_PLACEHOLDER = [
  { day: 'Mon', avg: 0 }, { day: 'Tue', avg: 0 }, { day: 'Wed', avg: 0 },
  { day: 'Thu', avg: 0 }, { day: 'Fri', avg: 0 }, { day: 'Sat', avg: 0 }, { day: 'Sun', avg: 0 },
];

const DEMO_PAIN_TREND = [
  { day: 'Mon', avg: 4.2 }, { day: 'Tue', avg: 3.8 }, { day: 'Wed', avg: 3.5 },
  { day: 'Thu', avg: 3.1 }, { day: 'Fri', avg: 2.9 }, { day: 'Sat', avg: 2.6 }, { day: 'Sun', avg: 2.4 },
];

export function PhysioDashboard() {
  const navigate = useNavigate();
  const { isDemoMode } = useAuth();
  const real = useTeamData();

  // ── Data source ────────────────────────────────────────────────────────────
  const athletes      = isDemoMode ? mockAthletes       : real.members;
  const injuries      = isDemoMode ? mockInjuries        : real.injuries;
  const rehabPrograms = isDemoMode ? mockRecoveryPrograms : real.rehabPrograms;
  const painTrend     = isDemoMode ? DEMO_PAIN_TREND : PAIN_TREND_PLACEHOLDER;

  const injured    = athletes.filter((a: any) => a.status !== 'available');
  const redFlags   = isDemoMode
    ? mockInjuries.filter((i: any) => i.severity === 'severe' || i.painLevel >= 6)
    : real.injuries.filter(i => i.severity === 'severe');
  const rtpCount   = athletes.filter((a: any) => a.status === 'rtp').length;
  const modCount   = athletes.filter((a: any) => a.status === 'modified').length;

  const today = new Date().toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric' });

  if (!isDemoMode && real.loading) {
    return (
      <div className="flex items-center justify-center h-64 gap-3 text-content-muted">
        <RefreshCw size={18} className="animate-spin" />
        <span className="text-sm">Loading medical data…</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-content-primary">Physiotherapy Dashboard</h1>
          <p className="text-content-secondary text-sm mt-0.5">
            {today} · {injured.length} athletes under management · {redFlags.length} red flag{redFlags.length !== 1 ? 's' : ''}
            {isDemoMode && <span className="ml-2 text-xs text-status-yellow bg-status-yellow/10 px-2 py-0.5 rounded-full">Demo</span>}
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button variant="secondary" icon={<Plus size={14} />} onClick={() => navigate('/app/recovery')}>Assign Recovery</Button>
          <Button variant="primary" icon={<Plus size={14} />} onClick={() => navigate('/app/recovery')}>Add Treatment Note</Button>
        </div>
      </div>

      {/* Red flag alert */}
      {redFlags.length > 0 && (
        <div className="bg-status-red/10 border border-status-red/30 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-1">
            <Flag size={15} className="text-status-red" />
            <span className="font-semibold text-status-red text-sm">Red Flags Require Attention</span>
          </div>
          <div className="space-y-1">
            {redFlags.map((i: any) => (
              <p key={i.id} className="text-sm text-content-secondary">
                <span className="font-medium text-content-primary">{i.athleteName}</span> — {i.bodyPart}
                {i.type ? `: ${i.type}` : ''}{i.painLevel ? ` (pain ${i.painLevel}/10)` : ''}
              </p>
            ))}
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard label="Active Injuries" value={injuries.length} accent="red" icon={<AlertTriangle size={16} />} />
        <StatCard label="In RTP" value={rtpCount} accent="blue" icon={<Activity size={16} />} />
        <StatCard label="Modified Only" value={modCount} accent="yellow" icon={<Clock size={16} />} />
        <StatCard label="Cleared Today" value={0} change="no changes" changePositive accent="green" icon={<CheckCircle size={16} />} />
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: injuries + recovery */}
        <div className="lg:col-span-2 space-y-4">
          {/* Active injuries */}
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h2 className="section-title">Active Injury Cases</h2>
              <div className="flex items-center gap-2">
                {!isDemoMode && (
                  <button onClick={real.refetch} className="text-content-muted hover:text-content-primary transition-colors">
                    <RefreshCw size={13} />
                  </button>
                )}
                <Badge variant="red" size="sm">{injuries.length} cases</Badge>
              </div>
            </div>
            {injuries.length === 0 ? (
              <div className="text-center py-8 text-content-muted">
                <CheckCircle size={32} className="mx-auto mb-2 opacity-30 text-status-green" />
                <p className="text-sm text-status-green">No active injury cases.</p>
                <p className="text-xs text-content-muted mt-1">Injuries logged on the mobile app will appear here.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {injuries.map((inj: any) => (
                  <div key={inj.id} className="p-3 rounded-xl bg-bg-elevated border border-border hover:border-status-blue/30 transition-colors cursor-pointer">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-sm text-content-primary">{inj.athleteName}</span>
                          <Badge variant={inj.severity === 'severe' ? 'red' : inj.severity === 'moderate' ? 'yellow' : 'green'} size="sm">
                            {inj.severity}
                          </Badge>
                          {inj.rtpStage && <Badge variant="blue" size="sm">Stage {inj.rtpStage}</Badge>}
                        </div>
                        <p className="text-xs text-content-secondary mt-1">
                          <span style={{ color: severityColor[inj.severity] ?? '#FFD166' }}>■</span>{' '}
                          {inj.bodyPart}{inj.type ? ` · ${inj.type}` : ''}
                        </p>
                        <p className="text-[11px] text-content-muted mt-0.5">
                          {inj.dateOccurred ? `Occurred: ${inj.dateOccurred}` : ''}
                          {inj.expectedReturn ? ` · Expected return: ${inj.expectedReturn}` : ''}
                        </p>
                      </div>
                      {inj.painLevel > 0 && (
                        <div className="text-right flex-shrink-0">
                          <div className="text-lg font-bold" style={{ color: inj.painLevel >= 7 ? '#FF4D6A' : inj.painLevel >= 4 ? '#FFD166' : '#00E5A0' }}>
                            {inj.painLevel}/10
                          </div>
                          <p className="text-[10px] text-content-muted">pain</p>
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2 mt-2">
                      <button className="text-[11px] text-primary hover:underline">Treatment note</button>
                      <span className="text-content-muted text-[11px]">·</span>
                      <button className="text-[11px] text-primary hover:underline">Update status</button>
                      {inj.rtpStage && (
                        <><span className="text-content-muted text-[11px]">·</span>
                          <button className="text-[11px] text-status-blue hover:underline">RTP tracker</button></>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Recovery programs */}
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h2 className="section-title">Rehab & Recovery Programs</h2>
              <Button variant="ghost" size="sm" onClick={() => navigate('/app/recovery')}>Manage</Button>
            </div>
            {rehabPrograms.length === 0 ? (
              <div className="text-center py-6 text-content-muted">
                <p className="text-sm">No rehab programs assigned yet.</p>
                <p className="text-xs mt-1">Create programs via the mobile app.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {rehabPrograms.map((prog: any) => (
                  <div key={prog.id} className="p-3 rounded-xl bg-bg-elevated border border-border">
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <span className="text-sm font-semibold text-content-primary">{prog.title}</span>
                          <Badge variant={prog.type === 'Rehab' ? 'red' : prog.type === 'RTP' ? 'blue' : 'yellow'} size="sm">
                            {prog.type}
                          </Badge>
                        </div>
                        <p className="text-xs text-content-muted">
                          {prog.athleteName} · {prog.sessionsPerWeek}×/week · Next: {prog.nextSession}
                        </p>
                        {prog.exercises?.length > 0 && (
                          <div className="flex items-center gap-2 mt-1 text-xs text-content-secondary flex-wrap">
                            {prog.exercises.map((e: string) => (
                              <span key={e} className="bg-bg px-1.5 py-0.5 rounded text-[10px]">{e}</span>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="text-right flex-shrink-0 ml-3">
                        <div className="text-lg font-bold" style={{ color: prog.completionRate >= 80 ? '#00E5A0' : prog.completionRate >= 60 ? '#FFD166' : '#FF4D6A' }}>
                          {prog.completionRate}%
                        </div>
                        <p className="text-[10px] text-content-muted">completion</p>
                      </div>
                    </div>
                    <div className="mt-2 h-1 bg-bg rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${prog.completionRate}%`,
                          backgroundColor: prog.completionRate >= 80 ? '#00E5A0' : prog.completionRate >= 60 ? '#FFD166' : '#FF4D6A',
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Right column */}
        <div className="space-y-4">
          {/* Pain trend */}
          <Card>
            <h2 className="section-title mb-1">Team Pain Level Trend</h2>
            <p className="text-xs text-content-muted mb-3">7-day average across all injury cases</p>
            <ResponsiveContainer width="100%" height={130}>
              <LineChart data={painTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2A2A3A" />
                <XAxis dataKey="day" tick={{ fill: '#8888AA', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 10]} tick={{ fill: '#8888AA', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1A1A25', border: '1px solid #2A2A3A', borderRadius: 8 }}
                  labelStyle={{ color: '#F0F0FF' }}
                  itemStyle={{ color: '#4DA6FF' }}
                />
                <Line type="monotone" dataKey="avg" stroke="#4DA6FF" strokeWidth={2} dot={{ fill: '#4DA6FF', r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
            {!isDemoMode && (
              <p className="text-[10px] text-content-muted text-center mt-1">Live pain data coming from symptom logs</p>
            )}
          </Card>

          {/* Availability overview */}
          <Card>
            <h2 className="section-title mb-3">Availability Overview</h2>
            {injured.length === 0 ? (
              <p className="text-sm text-status-green">All athletes available</p>
            ) : (
              <div className="space-y-2">
                {injured.map((a: any) => (
                  <div key={a.id} className="flex items-center justify-between gap-2 py-1.5 border-b border-border last:border-0">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-content-primary truncate">{a.name}</p>
                      <p className="text-[10px] text-content-muted truncate">{a.activeInjury ?? '—'}</p>
                    </div>
                    <AvailabilityBadge status={a.status} />
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Quick actions */}
          <Card>
            <div className="flex items-center gap-2 mb-3">
              <Zap size={16} className="text-primary" />
              <h2 className="section-title">Quick Actions</h2>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: 'Assign Recovery', onClick: () => navigate('/app/recovery') },
                { label: 'Treatment Note', onClick: () => navigate('/app/recovery') },
                { label: 'Update Injury', onClick: () => navigate('/app/recovery') },
                { label: 'Clear Athlete', onClick: () => navigate('/app/athletes') },
              ].map(a => (
                <button
                  key={a.label}
                  onClick={a.onClick}
                  className="flex items-center gap-1.5 p-2.5 rounded-lg bg-bg-elevated hover:bg-status-blue/10 hover:text-status-blue hover:border-status-blue/30 border border-transparent text-content-secondary text-xs font-medium transition-all duration-200"
                >
                  {a.label}
                </button>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
