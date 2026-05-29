import { useNavigate } from 'react-router-dom';
import {
  Dumbbell, Plus, TrendingUp, AlertCircle, CheckSquare, BarChart2,
  Users, Zap, ArrowUp, ArrowDown, RefreshCw,
} from 'lucide-react';
import { Card, StatCard } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { ReadinessBar } from '../../components/ui/ReadinessBar';
import { mockAthletes, mockPrograms, mockComplianceData, mockPerformanceTests, mockExercises } from '../../lib/mockData';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';
import { useAuth } from '../../context/AuthContext';
import { useTeamData } from '../../hooks/useTeamData';

export function StrengthDashboard() {
  const navigate = useNavigate();
  const { isDemoMode } = useAuth();
  const real = useTeamData();

  // ── Data source ────────────────────────────────────────────────────────────
  const athletes     = isDemoMode ? mockAthletes      : real.members;
  const programs     = isDemoMode ? mockPrograms       : real.programs;
  const compliance   = isDemoMode ? mockComplianceData : real.complianceData;
  const perfTests    = isDemoMode ? mockPerformanceTests : real.perfTests;
  const exercises    = isDemoMode ? mockExercises      : real.exercises;
  const missedAlert  = athletes.filter((a: any) => a.status === 'unavailable' || a.status === 'rtp');

  const today = new Date().toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric' });

  if (!isDemoMode && real.loading) {
    return (
      <div className="flex items-center justify-center h-64 gap-3 text-content-muted">
        <RefreshCw size={18} className="animate-spin" />
        <span className="text-sm">Loading team data…</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-content-primary">Strength & Conditioning</h1>
          <p className="text-content-secondary text-sm mt-0.5">
            {today} · {programs.length} program{programs.length !== 1 ? 's' : ''} · {athletes.length} athletes
            {isDemoMode && <span className="ml-2 text-xs text-status-yellow bg-status-yellow/10 px-2 py-0.5 rounded-full">Demo</span>}
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button variant="secondary" icon={<Plus size={14} />} onClick={() => navigate('/app/training')}>Create Workout</Button>
          <Button variant="primary" icon={<Dumbbell size={14} />} onClick={() => navigate('/app/training')}>Assign Program</Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard label="Active Programs" value={programs.filter((p: any) => p.status === 'active').length} accent="orange" icon={<Dumbbell size={16} />} />
        <StatCard label="Athletes Training" value={`${athletes.filter((a: any) => a.status === 'available').length}/${athletes.length}`} accent="green" icon={<Users size={16} />} />
        <StatCard
          label="Avg Compliance"
          value={compliance.length ? `${Math.round(compliance.reduce((s: number, c: any) => s + c.compliance, 0) / compliance.length)}%` : '—'}
          change="check-in rate"
          changePositive
          accent="blue"
          icon={<CheckSquare size={16} />}
        />
        <StatCard label="Missed Alerts" value={missedAlert.length} accent="red" icon={<AlertCircle size={16} />} />
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Programs + compliance */}
        <div className="lg:col-span-2 space-y-4">
          {/* Active programs */}
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h2 className="section-title">Active Programs</h2>
              <div className="flex items-center gap-2">
                {!isDemoMode && (
                  <button onClick={real.refetch} className="text-content-muted hover:text-content-primary transition-colors">
                    <RefreshCw size={13} />
                  </button>
                )}
                <Button variant="ghost" size="sm" onClick={() => navigate('/app/training')}>Manage</Button>
              </div>
            </div>
            {programs.length === 0 ? (
              <div className="text-center py-8 text-content-muted">
                <Dumbbell size={32} className="mx-auto mb-2 opacity-30" />
                <p className="text-sm">No programs yet. Create one and assign it to athletes via the mobile app.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {programs.map((prog: any) => (
                  <div key={prog.id} className="p-3 rounded-lg bg-bg-elevated border border-border hover:border-status-orange/30 transition-colors cursor-pointer">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold text-content-primary">{prog.name}</span>
                          <Badge variant={prog.status === 'active' ? 'orange' : prog.status === 'draft' ? 'default' : 'yellow'} size="sm">
                            {prog.status}
                          </Badge>
                        </div>
                        <p className="text-xs text-content-muted mt-0.5">
                          {prog.assignedAthletes ?? athletes.length} athletes · {prog.weeks ?? 4} weeks · {prog.type}
                        </p>
                      </div>
                      <span className="text-sm font-bold text-status-orange">{prog.progress ?? 0}%</span>
                    </div>
                    <div className="mt-2 h-1.5 bg-bg rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-status-orange transition-all duration-500"
                        style={{ width: `${prog.progress ?? 0}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Compliance chart */}
          <Card>
            <h2 className="section-title mb-4">Athlete Check-In Compliance</h2>
            {compliance.length === 0 ? (
              <div className="h-44 flex items-center justify-center text-content-muted text-sm">
                No compliance data yet — athletes need to submit check-ins on mobile.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={compliance} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2A2A3A" />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: '#8888AA', fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v: string) => v.split(' ')[0]}
                  />
                  <YAxis domain={[0, 100]} tick={{ fill: '#8888AA', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1A1A25', border: '1px solid #2A2A3A', borderRadius: 8 }}
                    labelStyle={{ color: '#F0F0FF' }}
                    formatter={(v: number) => [`${v}%`, 'Compliance']}
                  />
                  <Bar dataKey="compliance" radius={[4, 4, 0, 0]}>
                    {compliance.map((entry: any) => (
                      <Cell
                        key={entry.name}
                        fill={entry.compliance >= 85 ? '#00E5A0' : entry.compliance >= 70 ? '#FFD166' : '#FF4D6A'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </Card>

          {/* Performance tests */}
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h2 className="section-title">Performance Testing Results</h2>
              <Badge variant="blue" size="sm">Latest Tests</Badge>
            </div>
            {perfTests.length === 0 ? (
              <p className="text-content-muted text-sm py-4 text-center">No performance tests logged yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-content-muted text-xs border-b border-border">
                      <th className="pb-2 text-left font-medium">Athlete</th>
                      <th className="pb-2 text-right font-medium">Squat 1RM</th>
                      <th className="pb-2 text-right font-medium">Vert Jump</th>
                      <th className="pb-2 text-right font-medium">10m Sprint</th>
                    </tr>
                  </thead>
                  <tbody>
                    {perfTests.map((t: any) => (
                      <tr key={t.athleteId} className="border-b border-border/40 last:border-0">
                        <td className="py-2.5 font-medium text-content-primary">{(t.name ?? 'Unknown').split(' ')[0]}</td>
                        <td className="py-2.5 text-right">
                          {t.squat1RM ? (
                            <>
                              <span className="font-mono">{t.squat1RM}kg</span>
                              {t.squat1RMChange !== 0 && (
                                <span className={`ml-1.5 text-xs ${t.squat1RMChange > 0 ? 'text-status-green' : 'text-status-red'}`}>
                                  {t.squat1RMChange > 0 ? <ArrowUp size={10} className="inline" /> : <ArrowDown size={10} className="inline" />}{Math.abs(t.squat1RMChange)}
                                </span>
                              )}
                            </>
                          ) : <span className="text-content-muted">—</span>}
                        </td>
                        <td className="py-2.5 text-right">
                          {t.vertJump ? (
                            <>
                              <span className="font-mono">{t.vertJump}cm</span>
                              {t.vertJumpChange !== 0 && (
                                <span className={`ml-1.5 text-xs ${t.vertJumpChange > 0 ? 'text-status-green' : 'text-status-red'}`}>
                                  {t.vertJumpChange > 0 ? <ArrowUp size={10} className="inline" /> : <ArrowDown size={10} className="inline" />}{Math.abs(t.vertJumpChange)}
                                </span>
                              )}
                            </>
                          ) : <span className="text-content-muted">—</span>}
                        </td>
                        <td className="py-2.5 text-right">
                          {t.tenMSprint ? (
                            <>
                              <span className="font-mono">{t.tenMSprint}s</span>
                              {t.tenMSprintChange !== 0 && (
                                <span className={`ml-1.5 text-xs ${t.tenMSprintChange < 0 ? 'text-status-green' : 'text-status-red'}`}>
                                  {t.tenMSprintChange < 0 ? <ArrowDown size={10} className="inline" /> : <ArrowUp size={10} className="inline" />}{Math.abs(t.tenMSprintChange).toFixed(2)}
                                </span>
                              )}
                            </>
                          ) : <span className="text-content-muted">—</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>

        {/* Right column */}
        <div className="space-y-4">
          {/* Team load */}
          <Card>
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp size={16} className="text-status-orange" />
              <h2 className="section-title">Athlete Load Status</h2>
            </div>
            {athletes.length === 0 ? (
              <p className="text-xs text-content-muted">No athletes in team yet.</p>
            ) : (
              <div className="space-y-2">
                {athletes.slice(0, 8).map((a: any) => (
                  <div key={a.id} className="flex items-center gap-2">
                    <span className="text-xs text-content-muted w-4 text-right">{a.jerseyNumber ?? '—'}</span>
                    <span className="text-xs text-content-primary flex-1 truncate">{(a.name ?? '').split(' ')[0]}</span>
                    <div className="w-16">
                      <ReadinessBar value={a.readiness} size="sm" showLabel={false} />
                    </div>
                    <span className="text-xs font-mono w-8 text-right" style={{
                      color: a.acwr ? (a.acwr > 1.3 ? '#FF4D6A' : a.acwr > 1.1 ? '#FFD166' : '#00E5A0') : '#555570',
                    }}>
                      {a.acwr?.toFixed(2) ?? (a.load?.acwr?.toFixed(2) ?? '—')}
                    </span>
                  </div>
                ))}
                <p className="text-[10px] text-content-muted text-right mt-1">ACWR ratio</p>
              </div>
            )}
          </Card>

          {/* Exercise library */}
          <Card>
            <div className="flex items-center gap-2 mb-3">
              <Dumbbell size={16} className="text-content-secondary" />
              <h2 className="section-title">Exercise Library</h2>
            </div>
            {exercises.length === 0 ? (
              <p className="text-xs text-content-muted">No exercises found.</p>
            ) : (
              <div className="space-y-1.5">
                {exercises.slice(0, 7).map((ex: any) => (
                  <div key={ex.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-bg-elevated transition-colors cursor-pointer">
                    <div>
                      <p className="text-xs font-medium text-content-primary">{ex.name}</p>
                      <p className="text-[10px] text-content-muted capitalize">{ex.category}</p>
                    </div>
                    <span className="text-[10px] text-content-muted">{ex.defaultSets ?? ex.default_sets}×{ex.defaultReps ?? ex.default_reps}</span>
                  </div>
                ))}
              </div>
            )}
            <Button variant="ghost" size="sm" className="w-full mt-2" onClick={() => navigate('/app/training')}>
              View all exercises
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
                { label: 'Create Workout', icon: <Plus size={13} /> },
                { label: 'Assign Program', icon: <Dumbbell size={13} /> },
                { label: 'Review Lifts', icon: <CheckSquare size={13} /> },
                { label: 'Load Report', icon: <BarChart2 size={13} /> },
              ].map(a => (
                <button
                  key={a.label}
                  onClick={() => navigate('/app/training')}
                  className="flex items-center gap-1.5 p-2.5 rounded-lg bg-bg-elevated hover:bg-status-orange/10 hover:text-status-orange hover:border-status-orange/30 border border-transparent text-content-secondary text-xs font-medium transition-all duration-200"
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
