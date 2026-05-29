import { useState, useMemo } from 'react';
import { Plus, Activity, CheckCircle, Clock, Flag, RefreshCw, AlertTriangle } from 'lucide-react';
import { Card, StatCard } from '../components/ui/Card';
import { Badge, AvailabilityBadge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { mockRecoveryPrograms, mockInjuries, mockAthletes } from '../lib/mockData';
import { useAuth } from '../context/AuthContext';
import { useTeamData } from '../hooks/useTeamData';
import type { InjuryRecord, RehabProgram } from '../hooks/useTeamData';
import { supabase } from '../lib/supabase';

type AnyInjury = InjuryRecord & { painLevel: number };
type AnyRehab  = RehabProgram;

const severityColor: Record<string, string> = {
  mild: '#00E5A0', moderate: '#FFD166', severe: '#FF4D6A',
};

function PainBar({ level }: { level: number }) {
  return (
    <div>
      <div className="flex items-center gap-0.5 h-2.5">
        {Array.from({ length: 10 }, (_, i) => i + 1).map(v => (
          <div
            key={v}
            className="flex-1 h-2.5 rounded-sm"
            style={{
              backgroundColor: v <= level
                ? v >= 7 ? '#FF4D6A' : v >= 4 ? '#FFD166' : '#00E5A0'
                : '#2A2A3A',
            }}
          />
        ))}
      </div>
      <div className="flex justify-between text-[9px] text-content-muted mt-0.5">
        <span>0 — No pain</span><span>10 — Worst</span>
      </div>
    </div>
  );
}

export function RecoveryPage() {
  const { isDemoMode } = useAuth();
  const real = useTeamData();

  const injuries:      AnyInjury[] = isDemoMode ? mockInjuries as any : real.injuries as AnyInjury[];
  const rehabPrograms: AnyRehab[]  = isDemoMode ? mockRecoveryPrograms as any : real.rehabPrograms;
  const athletes      = isDemoMode ? mockAthletes : real.members;

  const [tab, setTab] = useState<'programs' | 'injuries' | 'assign'>('programs');
  const [newAssign, setNewAssign] = useState({
    title: '', type: 'Rehab', athleteId: '', instructions: '', sessionsPerWeek: '3', link: '',
  });
  const [saving, setSaving]   = useState(false);
  const [saved, setSaved]     = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const avgCompletion = useMemo(() => {
    if (!rehabPrograms.length) return 0;
    return Math.round(rehabPrograms.reduce((s, p) => s + (p.completionRate ?? 75), 0) / rehabPrograms.length);
  }, [rehabPrograms]);

  async function handleAssign() {
    if (isDemoMode) { setSaved(true); return; }
    if (!newAssign.title || !newAssign.athleteId) return;

    setSaving(true);
    setSaveError(null);

    try {
      const { error } = await supabase.from('rehab_programs').insert({
        athlete_id:       newAssign.athleteId,
        team_id:          real.teamId,
        program_name:     newAssign.title,
        program_type:     newAssign.type,
        assigned_date:    new Date().toISOString().split('T')[0],
        sessions_per_week: parseInt(newAssign.sessionsPerWeek),
        instructions:     newAssign.instructions || null,
        video_url:        newAssign.link || null,
      });
      if (error) throw error;

      setSaved(true);
      real.refetch();
    } catch (err: any) {
      setSaveError(err.message ?? 'Failed to save program');
    } finally {
      setSaving(false);
    }
  }

  if (!isDemoMode && real.loading) {
    return (
      <div className="flex items-center justify-center h-64 gap-3 text-content-muted">
        <RefreshCw size={18} className="animate-spin" />
        <span className="text-sm">Loading recovery data…</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-content-primary">Recovery</h1>
          <p className="text-content-secondary text-sm mt-0.5">
            Rehab programs, injury management, return-to-play
            {isDemoMode && <span className="ml-2 text-xs text-status-yellow bg-status-yellow/10 px-2 py-0.5 rounded-full">Demo</span>}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {!isDemoMode && (
            <button onClick={real.refetch} className="flex items-center gap-1.5 text-xs text-content-muted hover:text-content-primary transition-colors">
              <RefreshCw size={13} />
            </button>
          )}
          <Button variant="primary" icon={<Plus size={14} />} onClick={() => setTab('assign')}>Assign Recovery</Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard label="Active Programs" value={rehabPrograms.length} accent="blue" icon={<Activity size={16} />} />
        <StatCard label="Active Injuries" value={injuries.length} accent="red" icon={<Flag size={16} />} />
        <StatCard
          label="Avg Completion"
          value={rehabPrograms.length ? `${avgCompletion}%` : '—'}
          changePositive={avgCompletion >= 70}
          accent="green"
          icon={<CheckCircle size={16} />}
        />
        <StatCard label="Need Attention" value={injuries.filter(i => i.severity === 'severe').length} accent="yellow" icon={<Clock size={16} />} />
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border gap-0">
        {[
          { id: 'programs',  label: 'Rehab Programs', count: rehabPrograms.length },
          { id: 'injuries',  label: 'Injury Cases',   count: injuries.length },
          { id: 'assign',    label: 'Assign Recovery' },
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as typeof tab)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors flex items-center gap-2 ${tab === t.id ? 'border-primary text-primary' : 'border-transparent text-content-secondary hover:text-content-primary'}`}
          >
            {t.label}
            {t.count !== undefined && t.count > 0 && (
              <span className={`text-xs px-1.5 py-0.5 rounded-full ${tab === t.id ? 'bg-primary/20 text-primary' : 'bg-bg-elevated text-content-muted'}`}>{t.count}</span>
            )}
          </button>
        ))}
      </div>

      {/* PROGRAMS */}
      {tab === 'programs' && (
        <>
          {rehabPrograms.length === 0 ? (
            <div className="text-center py-16 text-content-muted">
              <Activity size={36} className="mx-auto mb-3 opacity-25" />
              <p className="text-sm">No active rehab programs.</p>
              <p className="text-xs mt-1">Assign one using the button above or the Assign Recovery tab.</p>
              <button onClick={() => setTab('assign')} className="text-xs text-primary hover:underline mt-2">Assign a program →</button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {rehabPrograms.map(prog => (
                <Card key={prog.id} hover>
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-content-primary">{prog.title}</h3>
                      <p className="text-xs text-content-muted mt-0.5">
                        {prog.athleteName} · {prog.sessionsPerWeek}×/week · Next: {prog.nextSession}
                      </p>
                    </div>
                    <Badge variant={prog.type === 'Rehab' ? 'red' : prog.type === 'RTP' ? 'blue' : 'yellow'} size="sm">
                      {prog.type}
                    </Badge>
                  </div>

                  {prog.exercises?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {prog.exercises.map(e => (
                        <span key={e} className="bg-bg px-2 py-0.5 rounded text-[11px] text-content-muted border border-border">{e}</span>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs text-content-muted">Completion rate</span>
                    <span className="text-xs font-semibold" style={{ color: prog.completionRate >= 80 ? '#00E5A0' : prog.completionRate >= 60 ? '#FFD166' : '#FF4D6A' }}>
                      {prog.completionRate}%
                    </span>
                  </div>
                  <div className="h-1.5 bg-bg rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${prog.completionRate}%`,
                        backgroundColor: prog.completionRate >= 80 ? '#00E5A0' : prog.completionRate >= 60 ? '#FFD166' : '#FF4D6A',
                      }}
                    />
                  </div>

                  <div className="flex gap-3 mt-3 flex-wrap">
                    <button className="text-xs text-primary hover:underline">Edit program</button>
                    <span className="text-content-muted text-xs">·</span>
                    <button className="text-xs text-content-secondary hover:text-content-primary">Treatment note</button>
                    <span className="text-content-muted text-xs">·</span>
                    <button className="text-xs text-status-green hover:underline">Mark done</button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </>
      )}

      {/* INJURIES */}
      {tab === 'injuries' && (
        <>
          {injuries.length === 0 ? (
            <div className="text-center py-16 text-content-muted">
              <CheckCircle size={36} className="mx-auto mb-3 text-status-green opacity-40" />
              <p className="text-sm text-status-green">No active injury cases</p>
              <p className="text-xs mt-1 text-content-muted">Injuries logged on mobile will appear here.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {injuries.map(inj => {
                const athlete = (athletes as any[]).find(a => a.id === inj.athleteId);
                const sColor  = severityColor[inj.severity] ?? '#FFD166';
                return (
                  <Card key={inj.id}>
                    <div className="flex items-start justify-between flex-wrap gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <h3 className="font-semibold text-content-primary">{inj.athleteName}</h3>
                          <Badge variant={inj.severity === 'severe' ? 'red' : inj.severity === 'moderate' ? 'yellow' : 'green'} size="sm">
                            {inj.severity}
                          </Badge>
                          {athlete && <AvailabilityBadge status={athlete.status} />}
                          {inj.rtpStage && <Badge variant="blue" size="sm">Stage {inj.rtpStage}/5</Badge>}
                        </div>
                        <p className="text-sm text-content-secondary">
                          <span style={{ color: sColor }}>■</span>{' '}
                          {inj.bodyPart}{inj.type ? ` · ${inj.type}` : ''}
                        </p>
                        <div className="flex flex-wrap gap-4 mt-2 text-xs text-content-muted">
                          {inj.dateOccurred && <span>Occurred: <span className="text-content-secondary">{inj.dateOccurred}</span></span>}
                          <span>Expected Return: <span className="text-content-secondary">{inj.expectedReturn ?? 'TBD'}</span></span>
                        </div>
                      </div>

                      <div className="text-center flex-shrink-0">
                        <div
                          className="text-2xl font-bold"
                          style={{ color: inj.painLevel >= 7 ? '#FF4D6A' : inj.painLevel >= 4 ? '#FFD166' : '#00E5A0' }}
                        >
                          {inj.painLevel > 0 ? `${inj.painLevel}/10` : '—'}
                        </div>
                        <p className="text-[10px] text-content-muted">{inj.painLevel > 0 ? 'pain level' : 'no pain data'}</p>
                      </div>
                    </div>

                    {inj.painLevel > 0 && (
                      <div className="mt-3">
                        <PainBar level={inj.painLevel} />
                      </div>
                    )}

                    <div className="flex gap-3 mt-3 flex-wrap border-t border-border pt-3">
                      <button className="text-xs text-primary hover:underline">Add treatment note</button>
                      <button className="text-xs text-content-secondary hover:text-content-primary">Update status</button>
                      {inj.rtpStage && <button className="text-xs text-status-blue hover:underline">RTP tracker</button>}
                      <button className="text-xs text-status-green hover:underline ml-auto">Clear for training</button>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* ASSIGN */}
      {tab === 'assign' && (
        <div className="max-w-xl">
          {saved ? (
            <Card className="text-center py-12">
              <div className="w-16 h-16 rounded-full bg-status-green/20 flex items-center justify-center mx-auto mb-4">
                <CheckCircle size={32} className="text-status-green" />
              </div>
              <h2 className="text-xl font-bold text-content-primary">Recovery Assigned!</h2>
              <p className="text-content-muted text-sm mt-1">The program has been created and the athlete notified.</p>
              <Button
                variant="secondary"
                className="mt-5"
                onClick={() => {
                  setSaved(false);
                  setNewAssign({ title: '', type: 'Rehab', athleteId: '', instructions: '', sessionsPerWeek: '3', link: '' });
                }}
              >
                Assign Another
              </Button>
            </Card>
          ) : (
            <Card>
              <h2 className="section-title mb-5">New Recovery Assignment</h2>
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-content-muted block mb-1">Recovery Title *</label>
                  <input
                    value={newAssign.title}
                    onChange={e => setNewAssign(p => ({ ...p, title: e.target.value }))}
                    className="input"
                    placeholder="e.g. Hamstring Rehab Phase 2"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-content-muted block mb-1">Program Type</label>
                    <select
                      value={newAssign.type}
                      onChange={e => setNewAssign(p => ({ ...p, type: e.target.value }))}
                      className="input"
                    >
                      {['Rehab', 'RTP', 'Modified', 'Recovery', 'Prevention'].map(t => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-content-muted block mb-1">Sessions / Week</label>
                    <input
                      type="number" min={1} max={7}
                      value={newAssign.sessionsPerWeek}
                      onChange={e => setNewAssign(p => ({ ...p, sessionsPerWeek: e.target.value }))}
                      className="input"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs text-content-muted block mb-1">Assign To *</label>
                  <select
                    value={newAssign.athleteId}
                    onChange={e => setNewAssign(p => ({ ...p, athleteId: e.target.value }))}
                    className="input"
                  >
                    <option value="">Select athlete…</option>
                    {(athletes as any[])
                      .filter(a => a.status !== 'available')
                      .map(a => <option key={a.id} value={a.id}>{a.name} ({a.status})</option>)
                    }
                    {/* Also allow assigning to available athletes for prevention */}
                    {(athletes as any[])
                      .filter(a => a.status === 'available')
                      .map(a => <option key={a.id} value={a.id}>{a.name}</option>)
                    }
                  </select>
                </div>
                <div>
                  <label className="text-xs text-content-muted block mb-1">Video / Resource Link <span className="text-content-muted text-[10px]">(optional)</span></label>
                  <input
                    value={newAssign.link}
                    onChange={e => setNewAssign(p => ({ ...p, link: e.target.value }))}
                    className="input"
                    placeholder="https://youtube.com/…"
                  />
                </div>
                <div>
                  <label className="text-xs text-content-muted block mb-1">Instructions</label>
                  <textarea
                    value={newAssign.instructions}
                    onChange={e => setNewAssign(p => ({ ...p, instructions: e.target.value }))}
                    className="input resize-none"
                    rows={4}
                    placeholder="Step-by-step instructions for the athlete…"
                  />
                </div>

                {saveError && (
                  <div className="bg-status-red/10 border border-status-red/30 rounded-lg p-3 text-sm text-status-red flex items-center gap-2">
                    <AlertTriangle size={14} className="flex-shrink-0" />
                    {saveError}
                  </div>
                )}

                <Button
                  variant="primary"
                  className="w-full justify-center"
                  disabled={!newAssign.title || !newAssign.athleteId || saving}
                  onClick={handleAssign}
                  icon={saving ? <RefreshCw size={14} className="animate-spin" /> : <Plus size={14} />}
                >
                  {saving ? 'Saving…' : 'Save & Assign Program'}
                </Button>

                {isDemoMode && (
                  <p className="text-xs text-content-muted text-center">Demo mode — data will not be saved to Supabase</p>
                )}
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
