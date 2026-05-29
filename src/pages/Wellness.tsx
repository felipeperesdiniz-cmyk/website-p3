import { useState, useMemo } from 'react';
import { Heart, TrendingUp, Users, AlertTriangle, RefreshCw, CheckCircle } from 'lucide-react';
import { Card, StatCard } from '../components/ui/Card';
import { ReadinessBar, ReadinessDot } from '../components/ui/ReadinessBar';
import { mockAthletes, mockWellnessTrend, mockTeamStats } from '../lib/mockData';
import {
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  AreaChart, Area, RadarChart, PolarGrid, PolarAngleAxis, Radar, Legend,
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { useTeamData } from '../hooks/useTeamData';
import { supabase } from '../lib/supabase';

// ── Score Ring ──────────────────────────────────────────────────────────────
function ScoreRing({ score, size = 100 }: { score: number; size?: number }) {
  const sw  = 9;
  const r   = (size - sw) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - score / 100);
  const color = score >= 75 ? '#00E5A0' : score >= 50 ? '#FFD166' : '#FF4D6A';
  return (
    <div className="relative flex-shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#1E1E2E" strokeWidth={sw} />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke={color} strokeWidth={sw}
          strokeDasharray={circ}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.5s cubic-bezier(.4,0,.2,1), stroke 0.25s ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold leading-none" style={{ color }}>{score}</span>
        <span className="text-[9px] text-content-muted uppercase tracking-widest mt-0.5">score</span>
      </div>
    </div>
  );
}

// ── Gradient Slider ─────────────────────────────────────────────────────────
function Slider({
  label, desc, emoji, value, onChange,
}: {
  label: string; desc: string; emoji: string; value: number; onChange: (v: number) => void;
}) {
  const pct   = ((value - 1) / 4) * 100;
  const color = value >= 4 ? '#00E5A0' : value >= 3 ? '#FFD166' : '#FF4D6A';
  const labels = ['Very Low', 'Low', 'Moderate', 'Good', 'Excellent'];
  return (
    <div>
      <div className="flex items-start justify-between mb-2">
        <div>
          <span className="text-sm font-medium text-content-primary">{emoji} {label}</span>
          <p className="text-[11px] text-content-muted mt-0.5">{desc}</p>
        </div>
        <div className="text-right flex-shrink-0 ml-4">
          <span className="text-2xl font-bold tabular-nums leading-none" style={{ color, transition: 'color 0.2s' }}>{value}</span>
          <p className="text-[9px] text-content-muted mt-0.5 leading-none">{labels[value - 1]}</p>
        </div>
      </div>
      <input
        type="range" min={1} max={5} step={1} value={value}
        onChange={e => onChange(parseInt(e.target.value))}
        className="slider-premium w-full"
        style={{
          background: `linear-gradient(to right, ${color} 0%, ${color} ${pct}%, #1A1A2A ${pct}%, #1A1A2A 100%)`,
          transition: 'background 0.2s ease',
        }}
      />
      <div className="flex justify-between text-[9px] text-content-muted mt-1.5 px-0.5">
        <span>1</span><span>2</span><span>3</span><span>4</span><span>5</span>
      </div>
    </div>
  );
}

// ── Factor chip (score breakdown) ────────────────────────────────────────────
function FactorChip({
  label, value, max = 5, inverted = false,
}: {
  label: string; value: number; max?: number; inverted?: boolean;
}) {
  const effective = inverted ? max + 1 - value : value;
  const pct   = (effective / max) * 100;
  const color = pct >= 70 ? '#00E5A0' : pct >= 50 ? '#FFD166' : '#FF4D6A';
  return (
    <div className="bg-bg rounded-xl p-2.5 text-center flex flex-col gap-1.5">
      <p className="text-[9px] text-content-muted uppercase tracking-wide leading-none">{label}</p>
      <p className="text-base font-bold leading-none" style={{ color }}>{effective.toFixed(1)}</p>
      <div className="h-1 bg-bg-elevated rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, backgroundColor: color }} />
      </div>
    </div>
  );
}

// ── Team score bar ────────────────────────────────────────────────────────────
function ScoreBar({ label, value, max = 5, inverted = false }: { label: string; value: number; max?: number; inverted?: boolean }) {
  const displayVal = inverted ? max - value : value;
  const pct   = (displayVal / max) * 100;
  const color = pct >= 70 ? '#00E5A0' : pct >= 50 ? '#FFD166' : '#FF4D6A';
  return (
    <div className="flex items-center gap-3">
      <span className="text-xs text-content-muted w-20 flex-shrink-0">{label}</span>
      <div className="flex-1 h-2 bg-bg rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, background: `linear-gradient(to right, ${color}88, ${color})` }} />
      </div>
      <span className="text-xs font-mono font-bold w-10 text-right" style={{ color }}>
        {displayVal.toFixed(1)}<span className="text-content-muted font-normal">/{max}</span>
      </span>
    </div>
  );
}

// ── Tooltip ──────────────────────────────────────────────────────────────────
function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-bg-elevated border border-border rounded-xl px-3 py-2.5 shadow-xl text-xs">
      <p className="font-semibold text-content-primary mb-1.5">{label}</p>
      {payload.map((p: any) => (
        <div key={p.name} className="flex items-center justify-between gap-3 mt-1">
          <span className="flex items-center gap-1.5 text-content-secondary">
            <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />
            {p.name}
          </span>
          <span className="font-mono font-bold" style={{ color: p.color }}>{Math.round(p.value)}</span>
        </div>
      ))}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
export function WellnessPage() {
  const { isDemoMode, profile } = useAuth();
  const real = useTeamData();

  const [tab, setTab]           = useState<'team' | 'checkin'>('team');
  const [form, setForm]         = useState({ sleep: 3, soreness: 3, stress: 3, mood: 3, fatigue: 3, notes: '' });
  const [submitting, setSubmitting] = useState(false);
  const [submitted,  setSubmitted]  = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const athletes      = isDemoMode ? mockAthletes : real.members;
  const wellnessTrend = isDemoMode ? mockWellnessTrend : real.wellnessTrend.map(t => ({ date: t.date, readiness: t.avg }));

  const avgReadiness   = isDemoMode ? mockTeamStats.avgReadiness   : real.stats.avgReadiness;
  const checkInRate    = isDemoMode ? mockTeamStats.checkInRate    : real.stats.checkInRate;
  const activeInjuries = isDemoMode ? mockTeamStats.activeInjuries : real.stats.activeInjuries;
  const lowReadiness   = useMemo(() => (athletes as any[]).filter(a => a.readiness < 65), [athletes]);

  const teamAverages = useMemo(() => {
    if (isDemoMode) return { sleep: 3.7, fatigue: 3.4, soreness: 3.1, mood: 3.6, hydration: 3.5 };
    const withW = (real.members as any[]).filter(m => m.wellness);
    if (!withW.length) return null;
    const avg = (key: string) => withW.reduce((s: number, m: any) => s + (m.wellness?.[key] ?? 0), 0) / withW.length;
    return { sleep: avg('sleep'), fatigue: avg('fatigue'), soreness: avg('soreness'), mood: avg('mood'), hydration: avg('hydration') };
  }, [isDemoMode, real.members]);

  const radarData = teamAverages ? [
    { metric: 'Sleep',    value: Math.min(100, (teamAverages.sleep / 5) * 100) },
    { metric: 'Energy',   value: Math.min(100, ((5 - teamAverages.fatigue) / 5) * 100) },
    { metric: 'Recovery', value: Math.min(100, ((5 - teamAverages.soreness) / 5) * 100) },
    { metric: 'Mood',     value: Math.min(100, (teamAverages.mood / 5) * 100) },
    { metric: 'Calm',     value: Math.min(100, ((5 - (teamAverages as any).hydration) / 5) * 100) },
  ] : [];

  const previewScore = useMemo(() => {
    const { sleep, mood, fatigue, soreness, stress } = form;
    return Math.round(((sleep + mood + fatigue + (6 - soreness) + (6 - stress)) / 25) * 100);
  }, [form]);

  const scoreColor = previewScore >= 75 ? '#00E5A0' : previewScore >= 50 ? '#FFD166' : '#FF4D6A';

  async function handleSubmit() {
    if (isDemoMode) { setSubmitted(true); return; }
    if (!profile) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const { data: membership } = await supabase
        .from('team_members').select('team_id').eq('user_id', profile.id).limit(1).maybeSingle();

      const { error } = await supabase.from('wellness_checkins').insert({
        user_id:         profile.id,
        team_id:         membership?.team_id ?? null,
        sleep_hours:     form.sleep,
        fatigue:         form.fatigue,
        soreness:        form.soreness,
        mood:            form.mood,
        stress:          form.stress,
        readiness_score: parseFloat((previewScore / 10).toFixed(2)),
        notes:           form.notes || null,
        created_at:      new Date().toISOString(),
      });
      if (error) throw error;
      setSubmitted(true);
      real.refetch();
    } catch (err: any) {
      setSubmitError(err.message ?? 'Failed to submit check-in');
    } finally {
      setSubmitting(false);
    }
  }

  if (!isDemoMode && real.loading) {
    return (
      <div className="flex items-center justify-center h-64 gap-3 text-content-muted">
        <RefreshCw size={18} className="animate-spin" />
        <span className="text-sm">Loading wellness data…</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-content-primary">Wellness</h1>
          <p className="text-content-secondary text-sm mt-0.5">
            Team health monitoring and daily check-ins
            {isDemoMode && <span className="ml-2 text-xs text-status-yellow bg-status-yellow/10 px-2 py-0.5 rounded-full">Demo</span>}
          </p>
        </div>
        {!isDemoMode && (
          <button onClick={real.refetch} className="flex items-center gap-1.5 text-xs text-content-muted hover:text-content-primary transition-colors">
            <RefreshCw size={13} /> Refresh
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border">
        {[{ id: 'team', label: 'Team Overview' }, { id: 'checkin', label: 'My Check-In' }].map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as typeof tab)}
            className={`px-5 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors ${
              tab === t.id
                ? 'border-primary text-primary'
                : 'border-transparent text-content-secondary hover:text-content-primary'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ─── TEAM OVERVIEW ────────────────────────────────────────────────────── */}
      {tab === 'team' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <StatCard label="Avg Readiness" value={`${avgReadiness}%`}
              change={avgReadiness >= 70 ? '↑ on track' : '↓ needs attention'} changePositive={avgReadiness >= 70}
              accent="yellow" icon={<Heart size={16} />} />
            <StatCard label="Check-In Rate" value={`${checkInRate}%`}
              change="today" changePositive={checkInRate >= 70} accent="green" icon={<Users size={16} />} />
            <StatCard label="Low Readiness" value={lowReadiness.length}
              change={lowReadiness.length === 0 ? '✓ all good' : 'monitor closely'}
              changePositive={lowReadiness.length === 0} accent="red" icon={<AlertTriangle size={16} />} />
            <StatCard label="Active Injuries" value={activeInjuries}
              change={activeInjuries === 0 ? '✓ clean bill' : 'check Recovery'} changePositive={activeInjuries === 0}
              accent="orange" icon={<TrendingUp size={16} />} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-5">
              {/* Trend — AreaChart */}
              <Card>
                <h2 className="section-title mb-1">Team Readiness — 7 Days</h2>
                <p className="text-xs text-content-muted mb-4">Rolling average across all check-ins</p>
                {wellnessTrend.length === 0 ? (
                  <div className="h-48 flex items-center justify-center text-content-muted text-sm">
                    No wellness data yet — athletes submit check-ins on mobile.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height={190}>
                    <AreaChart data={wellnessTrend} margin={{ top: 5, right: 8, bottom: 0, left: -22 }}>
                      <defs>
                        <linearGradient id="wGradR" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%"  stopColor="#00E5A0" stopOpacity={0.28} />
                          <stop offset="95%" stopColor="#00E5A0" stopOpacity={0.02} />
                        </linearGradient>
                        <linearGradient id="wGradF" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%"  stopColor="#FF4D6A" stopOpacity={0.18} />
                          <stop offset="95%" stopColor="#FF4D6A" stopOpacity={0.01} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1A1A2A" vertical={false} />
                      <XAxis dataKey="date" tick={{ fill: '#8888AA', fontSize: 11 }} axisLine={false} tickLine={false} />
                      <YAxis domain={[40, 100]} tick={{ fill: '#8888AA', fontSize: 11 }} axisLine={false} tickLine={false} />
                      <Tooltip content={<ChartTooltip />} />
                      <Legend iconType="circle" iconSize={7} wrapperStyle={{ fontSize: '10px', color: '#8888AA', paddingTop: '6px' }} />
                      <Area type="monotone" dataKey="readiness" stroke="#00E5A0" strokeWidth={2.5}
                        fill="url(#wGradR)" dot={{ fill: '#00E5A0', r: 3.5, strokeWidth: 0 }}
                        activeDot={{ r: 6, strokeWidth: 0 }} name="Readiness" />
                      {isDemoMode && (
                        <Area type="monotone" dataKey="fatigue" stroke="#FF4D6A" strokeWidth={1.5}
                          fill="url(#wGradF)" strokeDasharray="5 3" dot={false} name="Fatigue ×20" />
                      )}
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </Card>

              {/* Athlete table */}
              <Card>
                <h2 className="section-title mb-4">Today's Wellness Summary</h2>
                {(athletes as any[]).length === 0 ? (
                  <p className="text-content-muted text-sm py-4 text-center">No athletes in team yet.</p>
                ) : (
                  <div>
                    {(athletes as any[]).map(a => (
                      <div key={a.id} className="flex items-center gap-3 py-2.5 border-b border-border/40 last:border-0 hover:bg-bg-elevated/50 transition-colors rounded-lg px-1 -mx-1">
                        <ReadinessDot value={a.readiness} />
                        <span className="text-sm font-medium text-content-primary flex-1 min-w-0 truncate">{a.name}</span>
                        {a.wellness ? (
                          <>
                            <div className="w-20 flex-shrink-0">
                              <ReadinessBar value={a.readiness} size="sm" showLabel={false} />
                            </div>
                            <div className="hidden sm:flex items-center gap-2 text-[10px] text-content-muted flex-shrink-0">
                              <span title="Sleep">💤 {a.wellness.sleep}</span>
                              <span title="Energy">⚡ {a.wellness.fatigue}</span>
                              <span title="Soreness">💪 {a.wellness.soreness}</span>
                              <span title="Mood">😊 {a.wellness.mood}</span>
                            </div>
                          </>
                        ) : (
                          <span className="text-xs text-content-muted italic">No check-in</span>
                        )}
                        <span className="text-xs font-bold w-8 text-right flex-shrink-0"
                          style={{ color: a.readiness >= 80 ? '#00E5A0' : a.readiness >= 60 ? '#FFD166' : '#FF4D6A' }}>
                          {a.readiness || '—'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>

            {/* Right column */}
            <div className="space-y-5">
              {/* Team averages */}
              <Card>
                <h3 className="section-title mb-4">Team Averages</h3>
                {teamAverages ? (
                  <div className="space-y-3.5">
                    <ScoreBar label="Sleep"    value={teamAverages.sleep} />
                    <ScoreBar label="Energy"   value={teamAverages.fatigue}  inverted />
                    <ScoreBar label="Recovery" value={teamAverages.soreness} inverted />
                    <ScoreBar label="Mood"     value={teamAverages.mood} />
                  </div>
                ) : (
                  <p className="text-sm text-content-muted">No wellness data yet.</p>
                )}
              </Card>

              {/* Wellness radar */}
              {radarData.length > 0 && (
                <Card>
                  <h3 className="section-title mb-2">Wellness Profile</h3>
                  <ResponsiveContainer width="100%" height={190}>
                    <RadarChart data={radarData} margin={{ top: 5, right: 20, bottom: 5, left: 20 }}>
                      <PolarGrid stroke="#1E1E2E" />
                      <PolarAngleAxis dataKey="metric" tick={{ fill: '#8888AA', fontSize: 10 }} />
                      <defs>
                        <linearGradient id="radarGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop stopColor="#00E5A0" stopOpacity={0.3} />
                          <stop offset="1" stopColor="#00E5A0" stopOpacity={0.05} />
                        </linearGradient>
                      </defs>
                      <Radar dataKey="value" stroke="#00E5A0" strokeWidth={2} fill="url(#radarGrad)" fillOpacity={1} />
                    </RadarChart>
                  </ResponsiveContainer>
                </Card>
              )}

              {/* Low readiness alerts */}
              {lowReadiness.length > 0 && (
                <Card>
                  <div className="flex items-center gap-2 mb-3">
                    <AlertTriangle size={14} className="text-status-red" />
                    <h3 className="text-sm font-semibold text-content-primary">Needs Attention</h3>
                  </div>
                  <div className="space-y-1.5">
                    {lowReadiness.slice(0, 5).map((a: any) => (
                      <div key={a.id} className="flex items-center gap-2 py-1.5 border-b border-border/40 last:border-0">
                        <ReadinessDot value={a.readiness} />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-content-primary truncate">{a.name}</p>
                          <p className="text-[10px] text-content-muted">{a.activeInjury ?? `${a.readiness}% readiness`}</p>
                        </div>
                        <span className="text-xs font-bold" style={{ color: '#FF4D6A' }}>{a.readiness}</span>
                      </div>
                    ))}
                  </div>
                </Card>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ─── MY CHECK-IN ──────────────────────────────────────────────────────── */}
      {tab === 'checkin' && (
        <div className="max-w-lg">
          {submitted ? (
            <Card className="text-center py-12">
              <div className="w-16 h-16 rounded-full bg-status-green/20 flex items-center justify-center mx-auto mb-4">
                <CheckCircle size={32} className="text-status-green" />
              </div>
              <h2 className="text-xl font-bold text-content-primary mb-1">Check-In Complete!</h2>
              <p className="text-content-muted text-sm mb-1">
                Your readiness score: <span className="font-bold text-primary">{previewScore}%</span>
              </p>
              <p className="text-content-muted text-xs">Data logged. Your coaching staff can now see this.</p>
              <button
                onClick={() => {
                  setSubmitted(false);
                  setForm({ sleep: 3, soreness: 3, stress: 3, mood: 3, fatigue: 3, notes: '' });
                }}
                className="btn-secondary mt-6"
              >
                Submit Another
              </button>
            </Card>
          ) : (
            <Card className="space-y-7">
              <div>
                <h2 className="section-title mb-1">Daily Wellness Check-In</h2>
                <p className="text-content-muted text-sm">Takes 30 seconds. Helps staff keep you performing your best.</p>
              </div>

              {/* Sliders */}
              <div className="space-y-7">
                {([
                  { key: 'sleep',    label: 'Sleep Quality',   desc: '1 = terrible sleep · 5 = great sleep',  emoji: '💤' },
                  { key: 'fatigue',  label: 'Energy Level',    desc: '1 = exhausted · 5 = fully energised',   emoji: '⚡' },
                  { key: 'soreness', label: 'Muscle Soreness', desc: '1 = very sore · 5 = no soreness',       emoji: '💪' },
                  { key: 'mood',     label: 'Mood',            desc: '1 = very low · 5 = excellent',          emoji: '😊' },
                  { key: 'stress',   label: 'Stress Level',    desc: '1 = very stressed · 5 = calm',          emoji: '🧘' },
                ] as const).map(({ key, label, desc, emoji }) => (
                  <Slider
                    key={key} label={label} desc={desc} emoji={emoji}
                    value={form[key] as number}
                    onChange={v => setForm(prev => ({ ...prev, [key]: v }))}
                  />
                ))}
              </div>

              {/* Notes */}
              <div>
                <label className="text-sm font-medium text-content-primary block mb-2">
                  💬 Notes <span className="text-content-muted font-normal text-xs">(optional)</span>
                </label>
                <textarea
                  value={form.notes}
                  onChange={e => setForm(prev => ({ ...prev, notes: e.target.value }))}
                  className="input resize-none"
                  rows={3}
                  placeholder="Anything your staff should know? Pain, tightness, mental state…"
                />
              </div>

              {/* ── Score preview ──────────────────────────────────────────────── */}
              <div className="bg-bg rounded-xl p-4 border border-border">
                <p className="text-xs text-content-muted mb-4 uppercase tracking-wider">Readiness Preview</p>
                <div className="flex items-center gap-5 mb-4">
                  <ScoreRing score={previewScore} size={96} />
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-content-primary mb-2">
                      {previewScore >= 80 ? '🟢 Peak condition'
                        : previewScore >= 65 ? '🟡 Train at moderate intensity'
                        : previewScore >= 50 ? '🟠 Adjust load today'
                        : '🔴 Rest recommended — notify staff'}
                    </p>
                    <ReadinessBar value={previewScore} />
                  </div>
                </div>
                {/* Factor breakdown */}
                <div className="grid grid-cols-5 gap-1.5">
                  <FactorChip label="Sleep"   value={form.sleep} />
                  <FactorChip label="Energy"  value={form.fatigue} />
                  <FactorChip label="Muscles" value={form.soreness} inverted />
                  <FactorChip label="Mood"    value={form.mood} />
                  <FactorChip label="Calm"    value={form.stress} />
                </div>
              </div>

              {submitError && (
                <div className="bg-status-red/10 border border-status-red/30 rounded-xl p-3 text-sm text-status-red">
                  {submitError}
                </div>
              )}

              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="btn-primary w-full justify-center gap-2 disabled:opacity-60"
              >
                {submitting
                  ? <><RefreshCw size={15} className="animate-spin" /> Submitting…</>
                  : <><Heart size={15} /> Submit Check-In</>}
              </button>

              {isDemoMode && (
                <p className="text-xs text-content-muted text-center -mt-3">
                  Demo mode — data will not be saved to Supabase
                </p>
              )}
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
