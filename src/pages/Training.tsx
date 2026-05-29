import { useState, useMemo } from 'react';
import { Plus, Dumbbell, Trash2, GripVertical, Search, RefreshCw, CheckCircle, BarChart2 } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { mockExercises, mockPrograms } from '../lib/mockData';
import { useAuth } from '../context/AuthContext';
import { useTeamData } from '../hooks/useTeamData';
import { supabase } from '../lib/supabase';

const MATCH_DAY_TAGS = ['MD-5', 'MD-4', 'MD-3', 'MD-2', 'MD-1', 'MD', 'MD+1', 'MD+2'];
const SESSION_TYPES  = ['strength', 'conditioning', 'speed', 'power', 'recovery', 'tactical', 'mixed'];

const MATCH_DAY_COLORS: Record<string, string> = {
  'MD-5': '#4DA6FF', 'MD-4': '#7B5CFA', 'MD-3': '#FF8C42',
  'MD-2': '#FFD166', 'MD-1': '#FF4D6A', 'MD': '#00E5A0',
  'MD+1': '#555570', 'MD+2': '#3A3A4A',
};

type AnyExercise = {
  id: string;
  name: string;
  category: string;
  defaultSets: number;
  defaultReps: string | number;
  muscleGroups?: string[];
};

interface ExerciseBlock {
  id: string;
  exerciseId: string;
  name: string;
  sets: number;
  reps: string;
  load: string;
  rest: number;
  notes: string;
}

function ExerciseRow({ ex, onRemove, onChange }: {
  ex: ExerciseBlock;
  onRemove: () => void;
  onChange: (field: string, value: string | number) => void;
}) {
  return (
    <div className="flex items-start gap-2 p-3 rounded-lg bg-bg border border-border hover:border-border/70 transition-colors group">
      <GripVertical size={14} className="text-content-muted mt-2.5 cursor-grab flex-shrink-0" />
      <div className="flex-1 grid grid-cols-2 sm:grid-cols-5 gap-2 min-w-0">
        <div className="col-span-2">
          <p className="text-sm font-medium text-content-primary">{ex.name}</p>
          <p className="text-[10px] text-content-muted mt-0.5">{ex.rest}s rest</p>
        </div>
        <div>
          <label className="text-[10px] text-content-muted block mb-0.5">Sets</label>
          <input
            type="number" value={ex.sets}
            onChange={e => onChange('sets', parseInt(e.target.value) || 1)}
            className="input py-1.5 text-xs w-full"
            min={1} max={10}
          />
        </div>
        <div>
          <label className="text-[10px] text-content-muted block mb-0.5">Reps / Duration</label>
          <input
            type="text" value={ex.reps}
            onChange={e => onChange('reps', e.target.value)}
            className="input py-1.5 text-xs w-full"
            placeholder="8 or 30s"
          />
        </div>
        <div>
          <label className="text-[10px] text-content-muted block mb-0.5">Load</label>
          <input
            type="text" value={ex.load}
            onChange={e => onChange('load', e.target.value)}
            className="input py-1.5 text-xs w-full"
            placeholder="80kg / 70%"
          />
        </div>
      </div>
      <button onClick={onRemove} className="text-content-muted hover:text-status-red transition-colors mt-2 flex-shrink-0 p-0.5">
        <Trash2 size={14} />
      </button>
    </div>
  );
}

export function TrainingPage() {
  const { isDemoMode } = useAuth();
  const real = useTeamData();

  const rawExercises: AnyExercise[] = isDemoMode ? mockExercises : real.exercises.map(e => ({
    id: e.id, name: e.name, category: e.category,
    defaultSets: e.defaultSets, defaultReps: e.defaultReps,
  }));
  const programs = isDemoMode ? mockPrograms : real.programs;

  const [tab, setTab]                 = useState<'builder' | 'programs' | 'library'>('builder');
  const [workoutName, setWorkoutName] = useState('');
  const [sessionType, setSessionType] = useState('strength');
  const [matchDayTag, setMatchDayTag] = useState('');
  const [duration, setDuration]       = useState('60');
  const [notes, setNotes]             = useState('');
  const [exercises, setExercises]     = useState<ExerciseBlock[]>([]);
  const [showExLib, setShowExLib]     = useState(false);
  const [exSearch, setExSearch]       = useState('');
  const [catFilter, setCatFilter]     = useState('All');
  const [saving, setSaving]           = useState(false);
  const [saved, setSaved]             = useState(false);
  const [saveError, setSaveError]     = useState<string | null>(null);

  // Library tab search/filter
  const [libSearch, setLibSearch]     = useState('');

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(rawExercises.map(e => e.category)))],
    [rawExercises],
  );

  const filteredEx = useMemo(() =>
    rawExercises.filter(e =>
      e.name.toLowerCase().includes(exSearch.toLowerCase()) &&
      (catFilter === 'All' || e.category === catFilter),
    ),
    [rawExercises, exSearch, catFilter],
  );

  const filteredLibEx = useMemo(() =>
    rawExercises.filter(e => e.name.toLowerCase().includes(libSearch.toLowerCase())),
    [rawExercises, libSearch],
  );

  function addExercise(ex: AnyExercise) {
    setExercises(prev => [...prev, {
      id:         `${ex.id}_${Date.now()}`,
      exerciseId: ex.id,
      name:       ex.name,
      sets:       ex.defaultSets,
      reps:       String(ex.defaultReps),
      load:       '',
      rest:       90,
      notes:      '',
    }]);
    setShowExLib(false);
  }

  const totalVolume = useMemo(() =>
    exercises.reduce((s, e) => s + (e.sets * parseInt(e.reps) || 0), 0),
    [exercises],
  );

  async function handleSave() {
    if (!workoutName.trim()) return;

    if (isDemoMode) { setSaved(true); return; }

    setSaving(true);
    setSaveError(null);

    try {
      // Create workout program
      const { data: prog, error: progError } = await supabase
        .from('workout_programs')
        .insert({
          team_id:      real.teamId,
          name:         workoutName.trim(),
          program_type: sessionType,
          match_day_tag: matchDayTag || null,
          duration_min:  parseInt(duration) || 60,
          notes:         notes || null,
          created_at:    new Date().toISOString(),
        })
        .select('id')
        .single();

      if (progError) throw progError;

      // Create program exercises
      if (exercises.length > 0 && prog?.id) {
        const rows = exercises.map((ex, i) => ({
          program_id:    prog.id,
          exercise_name: ex.name,
          sets:          ex.sets,
          reps:          parseInt(ex.reps) || ex.reps,
          load_note:     ex.load || null,
          order_index:   i,
          rest_seconds:  ex.rest,
        }));
        const { error: exError } = await supabase.from('program_exercises').insert(rows);
        if (exError) throw exError;
      }

      setSaved(true);
      real.refetch();
    } catch (err: any) {
      setSaveError(err.message ?? 'Failed to save workout');
    } finally {
      setSaving(false);
    }
  }

  if (!isDemoMode && real.loading) {
    return (
      <div className="flex items-center justify-center h-64 gap-3 text-content-muted">
        <RefreshCw size={18} className="animate-spin" />
        <span className="text-sm">Loading training data…</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-content-primary">Training</h1>
          <p className="text-content-secondary text-sm mt-0.5">
            Build workouts, manage programs, browse exercises
            {isDemoMode && <span className="ml-2 text-xs text-status-yellow bg-status-yellow/10 px-2 py-0.5 rounded-full">Demo</span>}
          </p>
        </div>
        {!isDemoMode && (
          <button onClick={real.refetch} className="flex items-center gap-1.5 text-xs text-content-muted hover:text-content-primary transition-colors">
            <RefreshCw size={13} />
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border gap-0">
        {[
          { id: 'builder',  label: 'Workout Builder' },
          { id: 'programs', label: 'Programs', count: programs.length },
          { id: 'library',  label: 'Exercise Library', count: rawExercises.length },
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

      {/* BUILDER */}
      {tab === 'builder' && (
        <>
          {saved ? (
            <div className="max-w-md mx-auto">
              <Card className="text-center py-12">
                <div className="w-16 h-16 rounded-full bg-status-green/20 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle size={32} className="text-status-green" />
                </div>
                <h2 className="text-xl font-bold text-content-primary mb-1">Workout Saved!</h2>
                <p className="text-content-muted text-sm">"{workoutName}" has been created and is ready to assign.</p>
                <Button
                  variant="secondary"
                  className="mt-5"
                  onClick={() => {
                    setSaved(false);
                    setWorkoutName(''); setSessionType('strength'); setMatchDayTag('');
                    setDuration('60'); setNotes(''); setExercises([]);
                  }}
                >
                  Build Another
                </Button>
              </Card>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-4">
                {/* Session details */}
                <Card>
                  <h2 className="section-title mb-4">Session Details</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs text-content-muted block mb-1">Workout Name *</label>
                      <input
                        value={workoutName}
                        onChange={e => setWorkoutName(e.target.value)}
                        className="input"
                        placeholder="e.g. MD-3 Strength Session"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-content-muted block mb-1">Session Type</label>
                      <select value={sessionType} onChange={e => setSessionType(e.target.value)} className="input capitalize">
                        {SESSION_TYPES.map(t => <option key={t} value={t} className="capitalize">{t}</option>)}
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-xs text-content-muted block mb-1">Match Day Tag</label>
                      <div className="flex flex-wrap gap-1.5">
                        {['', ...MATCH_DAY_TAGS].map(tag => (
                          <button
                            key={tag}
                            onClick={() => setMatchDayTag(tag)}
                            className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all border ${matchDayTag === tag ? 'border-primary/50 text-primary bg-primary/10' : 'border-border text-content-muted hover:border-content-muted/40'}`}
                            style={matchDayTag === tag && tag ? {
                              borderColor: MATCH_DAY_COLORS[tag] + '50',
                              color: MATCH_DAY_COLORS[tag],
                              backgroundColor: MATCH_DAY_COLORS[tag] + '15',
                            } : {}}
                          >
                            {tag || 'No Tag'}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="text-xs text-content-muted block mb-1">Est. Duration (min)</label>
                      <input
                        type="number" value={duration}
                        onChange={e => setDuration(e.target.value)}
                        className="input" min={15} max={180}
                      />
                    </div>
                    <div>
                      <label className="text-xs text-content-muted block mb-1">Session Notes</label>
                      <textarea
                        value={notes}
                        onChange={e => setNotes(e.target.value)}
                        className="input resize-none"
                        rows={1}
                        placeholder="Intensity cues, coaching notes…"
                      />
                    </div>
                  </div>
                </Card>

                {/* Exercises */}
                <Card>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="section-title">Exercises <span className="text-content-muted font-normal ml-1">({exercises.length})</span></h2>
                    <Button variant="secondary" size="sm" icon={<Plus size={13} />} onClick={() => setShowExLib(true)}>
                      Add Exercise
                    </Button>
                  </div>

                  {exercises.length === 0 ? (
                    <div className="text-center py-10 border-2 border-dashed border-border rounded-xl">
                      <Dumbbell size={28} className="mx-auto mb-2 text-content-muted opacity-40" />
                      <p className="text-content-muted text-sm">No exercises added yet</p>
                      <Button variant="ghost" size="sm" className="mt-2" onClick={() => setShowExLib(true)}>
                        Browse library
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {exercises.map((ex, i) => (
                        <ExerciseRow
                          key={ex.id}
                          ex={ex}
                          onRemove={() => setExercises(prev => prev.filter((_, idx) => idx !== i))}
                          onChange={(field, val) => setExercises(prev =>
                            prev.map((e, idx) => idx === i ? { ...e, [field]: val } : e),
                          )}
                        />
                      ))}
                    </div>
                  )}

                  {/* Exercise picker dropdown */}
                  {showExLib && (
                    <div className="mt-4 border border-border rounded-xl overflow-hidden">
                      <div className="p-3 border-b border-border flex items-center gap-2 bg-bg-elevated">
                        <Search size={13} className="text-content-muted flex-shrink-0" />
                        <input
                          autoFocus
                          value={exSearch}
                          onChange={e => setExSearch(e.target.value)}
                          placeholder="Search exercises…"
                          className="bg-transparent text-sm text-content-primary placeholder-content-muted outline-none flex-1"
                        />
                        <div className="flex gap-1">
                          {categories.slice(0, 4).map(c => (
                            <button
                              key={c}
                              onClick={() => setCatFilter(c)}
                              className={`px-2 py-0.5 rounded text-[10px] font-medium transition-all capitalize ${catFilter === c ? 'bg-primary/20 text-primary' : 'text-content-muted hover:text-content-secondary'}`}
                            >
                              {c}
                            </button>
                          ))}
                        </div>
                        <button onClick={() => setShowExLib(false)} className="text-content-muted hover:text-content-primary text-xs ml-1">✕</button>
                      </div>
                      <div className="max-h-52 overflow-y-auto">
                        {filteredEx.length === 0 ? (
                          <p className="text-center py-4 text-sm text-content-muted">No exercises match</p>
                        ) : filteredEx.map(ex => (
                          <button
                            key={ex.id}
                            onClick={() => addExercise(ex)}
                            className="w-full flex items-center justify-between px-3 py-2.5 hover:bg-bg-elevated transition-colors text-left border-b border-border last:border-0"
                          >
                            <div>
                              <p className="text-sm text-content-primary">{ex.name}</p>
                              <p className="text-[10px] text-content-muted capitalize">{ex.category} · {ex.defaultSets}×{ex.defaultReps}</p>
                            </div>
                            <Plus size={13} className="text-content-muted flex-shrink-0" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </Card>

                {saveError && (
                  <div className="bg-status-red/10 border border-status-red/30 rounded-lg p-3 text-sm text-status-red">
                    {saveError}
                  </div>
                )}

                <div className="flex gap-3">
                  <Button variant="secondary" className="flex-1" onClick={() => {
                    setWorkoutName(''); setSessionType('strength'); setMatchDayTag('');
                    setDuration('60'); setNotes(''); setExercises([]);
                  }}>
                    Clear
                  </Button>
                  <Button
                    variant="primary"
                    className="flex-1"
                    disabled={!workoutName.trim() || saving}
                    onClick={handleSave}
                    icon={saving ? <RefreshCw size={14} className="animate-spin" /> : undefined}
                  >
                    {saving ? 'Saving…' : 'Save & Assign Workout'}
                  </Button>
                </div>
                {isDemoMode && (
                  <p className="text-xs text-content-muted text-center -mt-2">Demo mode — data will not be saved to Supabase</p>
                )}
              </div>

              {/* Session summary */}
              <div className="space-y-4">
                <Card>
                  <h3 className="section-title mb-3">Session Preview</h3>
                  <div className="space-y-2.5 text-sm">
                    {[
                      { label: 'Name',      value: workoutName || '—' },
                      { label: 'Type',      value: sessionType, className: 'capitalize' },
                      { label: 'Duration',  value: `${duration} min` },
                      { label: 'Exercises', value: exercises.length },
                      { label: 'Total Sets', value: exercises.reduce((s, e) => s + e.sets, 0) },
                      { label: 'Est. Volume', value: totalVolume ? `~${totalVolume} reps` : '—' },
                    ].map(row => (
                      <div key={row.label} className="flex justify-between items-center">
                        <span className="text-content-muted">{row.label}</span>
                        <span className={`text-content-primary font-medium text-right max-w-[60%] truncate ${row.className ?? ''}`}>{row.value}</span>
                      </div>
                    ))}
                    {matchDayTag && (
                      <div className="flex justify-between items-center">
                        <span className="text-content-muted">MD Tag</span>
                        <span
                          className="font-mono text-xs px-2 py-0.5 rounded"
                          style={{
                            backgroundColor: MATCH_DAY_COLORS[matchDayTag] + '20',
                            color: MATCH_DAY_COLORS[matchDayTag],
                          }}
                        >
                          {matchDayTag}
                        </span>
                      </div>
                    )}
                  </div>
                </Card>

                <Card>
                  <h3 className="section-title mb-2">Assign To</h3>
                  <p className="text-xs text-content-muted mb-3">Select who receives this workout</p>
                  <div className="space-y-1">
                    {['Full Squad', 'Forwards', 'Midfielders', 'Defenders', 'Goalkeepers'].map(g => (
                      <label key={g} className="flex items-center gap-2 cursor-pointer p-1.5 hover:bg-bg-elevated rounded-lg transition-colors">
                        <input type="checkbox" className="accent-primary w-3.5 h-3.5" />
                        <span className="text-sm text-content-secondary">{g}</span>
                      </label>
                    ))}
                  </div>
                </Card>

                {exercises.length > 0 && (
                  <Card>
                    <h3 className="section-title mb-3">Load by Category</h3>
                    <div className="space-y-2">
                      {Array.from(new Set(exercises.map(e => {
                        const exData = rawExercises.find(r => r.id === e.exerciseId);
                        return exData?.category ?? 'other';
                      }))).map(cat => {
                        const catExs = exercises.filter(e => (rawExercises.find(r => r.id === e.exerciseId)?.category ?? 'other') === cat);
                        const sets   = catExs.reduce((s, e) => s + e.sets, 0);
                        return (
                          <div key={cat} className="flex items-center gap-2">
                            <span className="text-xs text-content-muted capitalize w-20 truncate">{cat}</span>
                            <div className="flex-1 h-1.5 bg-bg-elevated rounded-full overflow-hidden">
                              <div
                                className="h-full bg-primary rounded-full"
                                style={{ width: `${Math.min(100, (sets / (exercises.reduce((s,e) => s+e.sets,0) || 1)) * 100)}%` }}
                              />
                            </div>
                            <span className="text-xs font-mono text-content-muted w-12 text-right">{sets} sets</span>
                          </div>
                        );
                      })}
                    </div>
                  </Card>
                )}
              </div>
            </div>
          )}
        </>
      )}

      {/* PROGRAMS */}
      {tab === 'programs' && (
        <div>
          {programs.length === 0 ? (
            <div className="text-center py-16 text-content-muted">
              <Dumbbell size={36} className="mx-auto mb-3 opacity-25" />
              <p className="text-sm">No programs yet.</p>
              <p className="text-xs mt-1">Create one in the Workout Builder tab.</p>
              <button onClick={() => setTab('builder')} className="text-xs text-primary hover:underline mt-2">Build a workout →</button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {(programs as any[]).map(prog => (
                <Card key={prog.id} hover className="cursor-pointer group">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-content-primary text-sm truncate">{prog.name}</h3>
                      <p className="text-xs text-content-muted mt-0.5">
                        {prog.assignedAthletes ?? '—'} athletes · {prog.weeks ?? 4} weeks
                        {prog.type && <span className="capitalize"> · {prog.type}</span>}
                      </p>
                    </div>
                    <Badge variant={prog.status === 'active' ? 'orange' : prog.status === 'draft' ? 'default' : 'yellow'} size="sm">
                      {prog.status ?? 'active'}
                    </Badge>
                  </div>
                  <div className="h-1.5 bg-bg rounded-full overflow-hidden mb-2">
                    <div className="h-full bg-status-orange rounded-full transition-all" style={{ width: `${prog.progress ?? 50}%` }} />
                  </div>
                  <div className="flex items-center justify-between text-xs text-content-muted">
                    <span>{prog.progress ?? 50}% complete</span>
                    {prog.startDate && <span>{prog.startDate} → {prog.endDate}</span>}
                  </div>
                </Card>
              ))}

              {/* New program card */}
              <button
                onClick={() => setTab('builder')}
                className="card border-dashed hover:border-primary/40 hover:bg-primary/5 transition-all cursor-pointer flex flex-col items-center justify-center gap-2 min-h-[120px] text-content-muted hover:text-primary"
              >
                <Plus size={20} />
                <span className="text-sm font-medium">New Program</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* LIBRARY */}
      {tab === 'library' && (
        <div className="space-y-4">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2 bg-bg-elevated border border-border rounded-lg px-3 py-2 flex-1 min-w-52 max-w-80">
              <Search size={14} className="text-content-muted" />
              <input
                value={libSearch}
                onChange={e => setLibSearch(e.target.value)}
                placeholder="Search exercises…"
                className="bg-transparent text-sm text-content-primary placeholder-content-muted outline-none flex-1"
              />
              {libSearch && <button onClick={() => setLibSearch('')} className="text-content-muted hover:text-content-primary text-xs">✕</button>}
            </div>
            <p className="text-xs text-content-muted">{filteredLibEx.length} exercises</p>
          </div>

          {/* Category groups */}
          {categories.filter(c => c !== 'All').map(cat => {
            const exs = filteredLibEx.filter(e => e.category === cat);
            if (!exs.length) return null;
            return (
              <div key={cat}>
                <h3 className="text-xs font-semibold text-content-muted uppercase tracking-wider mb-2 capitalize">{cat}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {exs.map(ex => (
                    <Card key={ex.id} hover className="cursor-pointer">
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-content-primary text-sm">{ex.name}</p>
                          <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                            <Badge variant="default" size="sm">{ex.category}</Badge>
                            <span className="text-[10px] text-content-muted">{ex.defaultSets}×{ex.defaultReps}</span>
                          </div>
                          {ex.muscleGroups && (
                            <p className="text-xs text-content-muted mt-1">{ex.muscleGroups.join(', ')}</p>
                          )}
                        </div>
                        <Button
                          variant="ghost" size="sm"
                          icon={<Plus size={12} />}
                          onClick={() => { addExercise(ex); setTab('builder'); }}
                        >
                          Use
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            );
          })}

          {filteredLibEx.length === 0 && (
            <div className="text-center py-12 text-content-muted">
              <Dumbbell size={32} className="mx-auto mb-2 opacity-30" />
              <p className="text-sm">No exercises match "{libSearch}"</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
