import { useMemo, useState } from 'react';
import { BarChart2, TrendingUp, Users, AlertTriangle, RefreshCw, Download } from 'lucide-react';
import { Card, StatCard } from '../components/ui/Card';
import { ReadinessBar } from '../components/ui/ReadinessBar';
import { AvailabilityBadge } from '../components/ui/Badge';
import {
  mockAthletes, mockWellnessTrend, mockLoadTrend, mockComplianceData, mockTeamStats,
} from '../lib/mockData';
import {
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell,
  AreaChart, Area, Legend, ReferenceLine, ComposedChart, Line, BarChart, Bar,
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { useTeamData } from '../hooks/useTeamData';

// ── Shared chart tooltip ──────────────────────────────────────────────────────
function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-bg-elevated border border-border rounded-xl px-3.5 py-2.5 shadow-2xl text-xs min-w-[140px]">
      <p className="font-semibold text-content-primary mb-2 pb-1.5 border-b border-border">{label}</p>
      <div className="space-y-1.5">
        {payload.map((p: any) => (
          <div key={p.name} className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: p.color }} />
              <span className="text-content-secondary">{p.name}</span>
            </div>
            <span className="font-mono font-bold" style={{ color: p.color }}>
              {typeof p.value === 'number'
                ? p.name.toLowerCase().includes('acwr') ? p.value.toFixed(2)
                  : p.value > 100 ? p.value.toLocaleString()
                  : Math.round(p.value)
                : p.value}
              {p.name.toLowerCase().includes('acwr') ? '' :
               p.value > 100 ? '' : '%'}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ComplianceTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload;
  const col = d.compliance >= 85 ? '#00E5A0' : d.compliance >= 70 ? '#FFD166' : '#FF4D6A';
  return (
    <div className="bg-bg-elevated border border-border rounded-xl px-3.5 py-2.5 shadow-2xl text-xs">
      <p className="font-semibold text-content-primary mb-2">{d.name}</p>
      <p style={{ color: col }}>Compliance: <span className="font-mono font-bold">{d.compliance}%</span></p>
      {d.workouts !== undefined && (
        <p className="text-content-muted mt-1">{d.workouts} completed · {d.missed} missed</p>
      )}
    </div>
  );
}

export function AnalyticsPage() {
  const { isDemoMode } = useAuth();
  const real = useTeamData();
  const [highlight, setHighlight] = useState<string | null>(null);

  const athletes      = isDemoMode ? mockAthletes      : real.members;
  const wellnessTrend = isDemoMode
    ? mockWellnessTrend
    : real.wellnessTrend.map(t => ({ date: t.date, readiness: t.avg }));
  const compliance    = isDemoMode ? mockComplianceData : real.complianceData;

  const avgReadiness   = isDemoMode ? mockTeamStats.avgReadiness   : real.stats.avgReadiness;
  const checkInRate    = isDemoMode ? mockTeamStats.checkInRate    : real.stats.checkInRate;
  const activeInjuries = isDemoMode ? mockTeamStats.activeInjuries : real.stats.activeInjuries;

  const highRisk = useMemo(
    () => athletes.filter((a: any) => a.readiness < 60 || a.status === 'unavailable'),
    [athletes],
  );

  const avgACWR = useMemo(() => {
    const with_ = athletes.filter((a: any) => a.acwr ?? a.load?.acwr);
    if (!with_.length) return null;
    return (with_.reduce((s: number, a: any) => s + (a.acwr ?? a.load?.acwr ?? 0), 0) / with_.length).toFixed(2);
  }, [athletes]);

  const sortedCompliance = useMemo(
    () => [...compliance].sort((a: any, b: any) => b.compliance - a.compliance),
    [compliance],
  );

  // ── CSV export ────────────────────────────────────────────────────────────
  function handleExportCSV() {
    const rows = [
      ['Athlete', 'Readiness', 'Status', 'ACWR', 'Compliance %'],
      ...(athletes as any[]).map(a => [
        a.name, a.readiness, a.status,
        (a.acwr ?? a.load?.acwr ?? '—'),
        (compliance as any[]).find(c => c.name === a.name)?.compliance ?? '—',
      ]),
    ];
    const csv = rows.map(r => r.join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    Object.assign(document.createElement('a'), {
      href: url,
      download: `p3rformx-analytics-${new Date().toISOString().split('T')[0]}.csv`,
    }).click();
    URL.revokeObjectURL(url);
  }

  if (!isDemoMode && real.loading) {
    return (
      <div className="flex items-center justify-center h-64 gap-3 text-content-muted">
        <RefreshCw size={18} className="animate-spin" />
        <span className="text-sm">Loading analytics…</span>
      </div>
    );
  }

  const acwrOK = !avgACWR || (parseFloat(avgACWR) >= 0.8 && parseFloat(avgACWR) <= 1.3);

  return (
    <div className="space-y-6 animate-fade-in">

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-content-primary">Analytics</h1>
          <p className="text-content-secondary text-sm mt-0.5">
            Team performance intelligence and trends
            {isDemoMode && <span className="ml-2 text-xs text-status-yellow bg-status-yellow/10 px-2 py-0.5 rounded-full">Demo</span>}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 text-xs text-content-secondary hover:text-content-primary border border-border hover:border-primary/50 hover:bg-primary/5 px-3 py-1.5 rounded-lg transition-all"
          >
            <Download size={13} /> Export CSV
          </button>
          {!isDemoMode && (
            <button onClick={real.refetch} className="flex items-center gap-1.5 text-xs text-content-muted hover:text-content-primary transition-colors px-2 py-1.5">
              <RefreshCw size={13} /> Refresh
            </button>
          )}
        </div>
      </div>

      {/* ── Stat cards ─────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard
          label="Team Readiness" value={`${avgReadiness}%`}
          change={avgReadiness >= 70 ? '↑ good shape' : '↓ needs attention'}
          changePositive={avgReadiness >= 70} accent="yellow" icon={<TrendingUp size={16} />}
        />
        <StatCard
          label="Check-In Rate" value={`${checkInRate}%`}
          change="today" changePositive={checkInRate >= 70}
          accent="green" icon={<BarChart2 size={16} />}
        />
        <StatCard
          label="High-Risk" value={highRisk.length}
          change={highRisk.length === 0 ? '✓ all clear' : 'needs review'}
          changePositive={highRisk.length === 0} accent="red" icon={<AlertTriangle size={16} />}
        />
        <StatCard
          label="Avg ACWR" value={avgACWR ?? '—'}
          change={avgACWR ? (acwrOK ? '✓ safe zone' : '⚠ out of range') : 'no load data'}
          changePositive={acwrOK} accent="blue" icon={<Users size={16} />}
        />
      </div>

      {/* ── Injury alert ────────────────────────────────────────────────────── */}
      {activeInjuries > 0 && (
        <div className="bg-status-yellow/10 border border-status-yellow/30 rounded-xl px-4 py-3 flex items-center gap-3">
          <AlertTriangle size={15} className="text-status-yellow flex-shrink-0" />
          <p className="text-sm text-content-secondary">
            <span className="font-semibold text-status-yellow">
              {activeInjuries} active injury case{activeInjuries !== 1 ? 's' : ''}
            </span>
            {' '} — monitor load carefully. Review in the Recovery dashboard.
          </p>
        </div>
      )}

      {/* ── Charts row 1 ────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Readiness trend — AreaChart with gradient + target line */}
        <Card>
          <div className="flex items-center justify-between mb-1">
            <h2 className="section-title">Team Readiness — 7 Days</h2>
            <div className="flex items-center gap-1.5 text-[10px] text-status-yellow">
              <span className="w-4 h-px border-t border-dashed border-status-yellow/70 inline-block" />
              Target 70%
            </div>
          </div>
          <p className="text-xs text-content-muted mb-4">Average readiness across all check-ins</p>
          {wellnessTrend.length === 0 ? (
            <div className="h-52 flex items-center justify-center text-content-muted text-sm">
              No wellness data yet — athletes submit check-ins on mobile.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={210}>
              <AreaChart data={wellnessTrend} margin={{ top: 5, right: 10, bottom: 0, left: -20 }}>
                <defs>
                  <linearGradient id="gradReadiness" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#00E5A0" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#00E5A0" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="gradFatigue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#FF4D6A" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#FF4D6A" stopOpacity={0.01} />
                  </linearGradient>
                  <linearGradient id="gradSoreness" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#FFD166" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#FFD166" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1A1A2A" vertical={false} />
                <XAxis dataKey="date" tick={{ fill: '#8888AA', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis domain={[40, 100]} tick={{ fill: '#8888AA', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip />} />
                <ReferenceLine y={70} stroke="#FFD166" strokeDasharray="5 4" strokeOpacity={0.55}
                  label={{ value: '70', position: 'insideTopRight', fill: '#FFD166', fontSize: 9, dy: -4 }} />
                <Legend iconType="circle" iconSize={7} wrapperStyle={{ fontSize: '10px', color: '#8888AA', paddingTop: '6px' }} />
                {isDemoMode ? (
                  <>
                    <Area type="monotone" dataKey="readiness" stroke="#00E5A0" strokeWidth={2.5}
                      fill="url(#gradReadiness)" dot={{ fill: '#00E5A0', r: 3.5, strokeWidth: 0 }}
                      activeDot={{ r: 6, strokeWidth: 0 }} name="Readiness" />
                    <Area type="monotone" dataKey="fatigue" stroke="#FF4D6A" strokeWidth={1.5}
                      fill="url(#gradFatigue)" strokeDasharray="5 3" dot={false} name="Fatigue ×20" />
                    <Area type="monotone" dataKey="soreness" stroke="#FFD166" strokeWidth={1.5}
                      fill="url(#gradSoreness)" strokeDasharray="5 3" dot={false} name="Soreness ×20" />
                  </>
                ) : (
                  <Area type="monotone" dataKey="readiness" stroke="#00E5A0" strokeWidth={2.5}
                    fill="url(#gradReadiness)" dot={{ fill: '#00E5A0', r: 3.5, strokeWidth: 0 }}
                    activeDot={{ r: 6, strokeWidth: 0 }} name="Avg Readiness" />
                )}
              </AreaChart>
            </ResponsiveContainer>
          )}
        </Card>

        {/* Load / ACWR */}
        {isDemoMode ? (
          <Card>
            <h2 className="section-title mb-1">Team Load — 6 Weeks</h2>
            <p className="text-xs text-content-muted mb-4">
              Acute (7d) vs. Chronic (28d) load · ACWR safe zone: <span className="text-status-green">0.8–1.3</span>
            </p>
            <ResponsiveContainer width="100%" height={210}>
              <ComposedChart data={mockLoadTrend} margin={{ top: 5, right: 30, bottom: 0, left: -20 }}>
                <defs>
                  <linearGradient id="gradChronic" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#555570" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#555570" stopOpacity={0.04} />
                  </linearGradient>
                  <linearGradient id="gradAcute" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#7B5CFA" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#7B5CFA" stopOpacity={0.04} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1A1A2A" vertical={false} />
                <XAxis dataKey="week" tick={{ fill: '#8888AA', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis yAxisId="load" tick={{ fill: '#8888AA', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis yAxisId="acwr" orientation="right" domain={[0.6, 1.6]}
                  tick={{ fill: '#8888AA', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip />} />
                <Legend iconType="circle" iconSize={7} wrapperStyle={{ fontSize: '10px', color: '#8888AA', paddingTop: '6px' }} />
                <Area yAxisId="load" type="monotone" dataKey="chronic"
                  stroke="#555570" fill="url(#gradChronic)" strokeWidth={1.5} name="Chronic (28d)" />
                <Area yAxisId="load" type="monotone" dataKey="acute"
                  stroke="#7B5CFA" fill="url(#gradAcute)" strokeWidth={2} name="Acute (7d)" />
                <Line yAxisId="acwr" type="monotone" dataKey="acwr" stroke="#FFD166" strokeWidth={2.5}
                  dot={{ fill: '#FFD166', r: 4, strokeWidth: 0 }} activeDot={{ r: 6, strokeWidth: 0 }} name="ACWR" />
                <ReferenceLine yAxisId="acwr" y={1.3} stroke="#FF4D6A" strokeDasharray="4 3" strokeOpacity={0.5}
                  label={{ value: '1.3 ⚠', position: 'right', fill: '#FF4D6A', fontSize: 9 }} />
                <ReferenceLine yAxisId="acwr" y={0.8} stroke="#FFD166" strokeDasharray="4 3" strokeOpacity={0.5}
                  label={{ value: '0.8', position: 'right', fill: '#FFD166', fontSize: 9 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </Card>
        ) : (
          <Card>
            <h2 className="section-title mb-1">ACWR Distribution</h2>
            <p className="text-xs text-content-muted mb-4">Athlete load ratios — safe zone: 0.8–1.3</p>
            {real.members.length === 0 ? (
              <div className="h-52 flex items-center justify-center text-content-muted text-sm">No athlete data.</div>
            ) : (
              <div className="space-y-2.5 py-2">
                {[...real.members].sort((a, b) => (b.acwr ?? 0) - (a.acwr ?? 0)).slice(0, 8).map(m => {
                  const acwr = m.acwr ?? 0;
                  const pct  = Math.min(100, (acwr / 1.5) * 100);
                  const col  = !m.acwr ? '#555570' : acwr > 1.3 ? '#FF4D6A' : acwr < 0.8 ? '#FFD166' : '#00E5A0';
                  return (
                    <div key={m.id} className="flex items-center gap-3 group">
                      <span className="text-xs text-content-secondary w-20 truncate group-hover:text-content-primary transition-colors">
                        {m.name.split(' ')[0]}
                      </span>
                      <div className="flex-1 h-3 bg-bg rounded-full overflow-hidden">
                        <div className="h-full rounded-full transition-all duration-700"
                          style={{ width: `${pct}%`, background: `linear-gradient(to right, ${col}66, ${col})` }} />
                      </div>
                      <span className="text-xs font-mono font-bold w-10 text-right" style={{ color: col }}>
                        {m.acwr?.toFixed(2) ?? '—'}
                      </span>
                    </div>
                  );
                })}
                <div className="flex items-center gap-4 mt-2 pt-2 border-t border-border text-[10px] text-content-muted">
                  <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-status-green" /> Safe</span>
                  <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-status-yellow" /> Under-load</span>
                  <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-status-red" /> Overload</span>
                </div>
              </div>
            )}
          </Card>
        )}
      </div>

      {/* ── Charts row 2 ────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Compliance — clickable bars */}
        <Card>
          <div className="flex items-center justify-between mb-1">
            <h2 className="section-title">Check-In Compliance</h2>
            {highlight && (
              <button onClick={() => setHighlight(null)}
                className="text-[10px] text-primary hover:text-primary/80 transition-colors">
                Clear ×
              </button>
            )}
          </div>
          <p className="text-xs text-content-muted mb-4">
            {isDemoMode ? 'Last 4 weeks · click a bar to filter' : 'Last 7 days check-in rate'}
          </p>
          {compliance.length === 0 ? (
            <div className="h-52 flex items-center justify-center text-content-muted text-sm">No compliance data yet.</div>
          ) : (
            <ResponsiveContainer width="100%" height={210}>
              <BarChart data={sortedCompliance} margin={{ left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1A1A2A" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: '#8888AA', fontSize: 10 }} axisLine={false} tickLine={false}
                  tickFormatter={v => v.split(' ')[0]} />
                <YAxis domain={[0, 100]} tick={{ fill: '#8888AA', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip content={<ComplianceTooltip />} />
                <ReferenceLine y={85} stroke="#00E5A0" strokeDasharray="4 3" strokeOpacity={0.4}
                  label={{ value: '85%', position: 'right', fill: '#00E5A0', fontSize: 9 }} />
                <Bar dataKey="compliance" radius={[5, 5, 0, 0]} name="Compliance %"
                  cursor="pointer"
                  onClick={(d: any) => setHighlight(highlight === d.name ? null : d.name)}>
                  {sortedCompliance.map((entry: any) => {
                    const col  = entry.compliance >= 85 ? '#00E5A0' : entry.compliance >= 70 ? '#FFD166' : '#FF4D6A';
                    const fade = highlight !== null && highlight !== entry.name;
                    return <Cell key={entry.name} fill={col} opacity={fade ? 0.25 : 1} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>

        {/* Readiness ranking */}
        <Card>
          <h2 className="section-title mb-4">Readiness Ranking</h2>
          {athletes.length === 0 ? (
            <p className="text-content-muted text-sm py-4 text-center">No athlete data.</p>
          ) : (
            <div className="space-y-1.5">
              {[...(athletes as any[])].sort((a, b) => b.readiness - a.readiness).map((a, i) => {
                const isHighlighted = !highlight || highlight.startsWith(a.name.split(' ')[0]);
                const isPinned      = highlight?.startsWith(a.name.split(' ')[0]);
                return (
                  <div key={a.id}
                    className={`flex items-center gap-3 px-2 py-1.5 rounded-lg transition-all duration-300 ${
                      isHighlighted ? '' : 'opacity-20'
                    } ${isPinned ? 'bg-primary/8 border border-primary/20' : ''}`}
                  >
                    <span className="text-[11px] text-content-muted font-mono w-4 text-right flex-shrink-0">{i + 1}</span>
                    <AvailabilityBadge status={a.status} />
                    <span className="text-xs text-content-primary flex-1 truncate">{a.name}</span>
                    <div className="w-24 flex-shrink-0">
                      <ReadinessBar value={a.readiness} size="sm" />
                    </div>
                    <span className="text-xs font-mono font-bold w-8 text-right flex-shrink-0"
                      style={{ color: a.readiness >= 80 ? '#00E5A0' : a.readiness >= 60 ? '#FFD166' : '#FF4D6A' }}>
                      {a.readiness}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>

      {/* ── High-risk table ──────────────────────────────────────────────────── */}
      {highRisk.length > 0 && (
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle size={16} className="text-status-red" />
            <h2 className="section-title">Athletes Requiring Attention</h2>
            <span className="ml-auto text-xs text-status-red font-semibold bg-status-red/10 px-2 py-0.5 rounded-full">
              {highRisk.length}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-content-muted text-xs border-b border-border">
                  <th className="pb-2 text-left font-medium">Athlete</th>
                  <th className="pb-2 text-left font-medium hidden md:table-cell">Position</th>
                  <th className="pb-2 text-left font-medium">Readiness</th>
                  <th className="pb-2 text-left font-medium">Status</th>
                  <th className="pb-2 text-left font-medium hidden sm:table-cell">ACWR</th>
                  <th className="pb-2 text-left font-medium hidden md:table-cell">Issue</th>
                </tr>
              </thead>
              <tbody>
                {(highRisk as any[]).map(a => {
                  const acwr = a.acwr ?? a.load?.acwr;
                  const acwrCol = !acwr ? '#555570' : acwr > 1.3 ? '#FF4D6A' : acwr < 0.8 ? '#FFD166' : '#00E5A0';
                  return (
                    <tr key={a.id} className="border-b border-border/40 last:border-0 hover:bg-bg-elevated transition-colors">
                      <td className="py-2.5 font-medium text-content-primary">{a.name}</td>
                      <td className="py-2.5 hidden md:table-cell text-content-muted text-xs">{a.position}</td>
                      <td className="py-2.5"><div className="w-20"><ReadinessBar value={a.readiness} size="sm" /></div></td>
                      <td className="py-2.5"><AvailabilityBadge status={a.status} /></td>
                      <td className="py-2.5 hidden sm:table-cell font-mono text-xs font-bold" style={{ color: acwrCol }}>
                        {acwr?.toFixed(2) ?? '—'}
                      </td>
                      <td className="py-2.5 hidden md:table-cell text-content-muted text-xs">
                        {a.activeInjury ?? `Readiness ${a.readiness}%`}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
