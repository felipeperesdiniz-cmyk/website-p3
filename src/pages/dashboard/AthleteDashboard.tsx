import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle, Dumbbell, Activity, Calendar, MessageSquare,
  Zap, Heart, Moon, Battery, Star, Clock, RefreshCw,
} from 'lucide-react';
import { Card, StatCard } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { ReadinessBar } from '../../components/ui/ReadinessBar';
import { mockCalendarEvents, mockExercises } from '../../lib/mockData';
import { useAuth } from '../../context/AuthContext';
import { useAthleteData } from '../../hooks/useTeamData';

const DEMO_ATHLETE = {
  name: 'Jordan Lee', position: 'MID', jerseyNumber: 14, readiness: 78,
  todayCheckedIn: false,
  wellness: { sleep: 4, soreness: 3, stress: 2, mood: 4, fatigue: 3 },
  todayWorkout: {
    title: 'MD-3 Strength Session', type: 'strength', duration: 55,
    exercises: [
      { name: 'Back Squat', sets: 4, reps: '5@75%' },
      { name: 'Romanian Deadlift', sets: 3, reps: '8@65%' },
      { name: 'Nordic Curl', sets: 3, reps: '6' },
      { name: 'Copenhagen Plank', sets: 3, reps: '30s each' },
    ],
  },
  recoveryTasks: [
    { id: 'r1', title: 'Foam Roll Quads', duration: '5 min', done: true },
    { id: 'r2', title: 'Hip Flexor Stretch', duration: '3 min', done: false },
    { id: 'r3', title: 'Cold Shower Protocol', duration: '2 min', done: false },
  ],
  weeklyLoad: { thisWeek: 1100, lastWeek: 1050, acwr: 1.05 },
};

function WellnessSlider({ label, icon, value }: { label: string; icon: React.ReactNode; value: number }) {
  const colors = ['#FF4D6A', '#FF8C42', '#FFD166', '#00E5A0', '#00E5A0'];
  const capped = Math.max(0, Math.min(5, Math.round(value)));
  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-1.5 w-28 flex-shrink-0 text-xs text-content-secondary">
        <span className="text-content-muted">{icon}</span> {label}
      </div>
      <div className="flex gap-1 flex-1">
        {[1, 2, 3, 4, 5].map(v => (
          <div
            key={v}
            className="h-2 flex-1 rounded-full transition-all"
            style={{ backgroundColor: v <= capped ? colors[capped - 1] : '#2A2A3A' }}
          />
        ))}
      </div>
      <span className="text-xs font-mono w-8 text-content-secondary">{capped}/5</span>
    </div>
  );
}

export function AthleteDashboard() {
  const navigate = useNavigate();
  const { isDemoMode, profile } = useAuth();
  const real = useAthleteData();

  // ── Local interaction state ───────────────────────────────────────────────
  const [checkedIn, setCheckedIn] = useState(false);
  const [exerciseDone, setExerciseDone] = useState<boolean[]>([]);
  const [recoveryDone, setRecoveryDone] = useState<boolean[]>(DEMO_ATHLETE.recoveryTasks.map(r => r.done));

  // ── Data source ────────────────────────────────────────────────────────────
  const firstName   = isDemoMode ? DEMO_ATHLETE.name.split(' ')[0] : (profile?.full_name?.split(' ')[0] ?? 'Athlete');
  const readiness   = isDemoMode ? DEMO_ATHLETE.readiness : real.readiness;
  const wellness    = isDemoMode ? DEMO_ATHLETE.wellness  : (real.wellness ?? DEMO_ATHLETE.wellness);
  const isCheckedIn = isDemoMode ? checkedIn : real.checkedInToday;

  const workout = isDemoMode ? DEMO_ATHLETE.todayWorkout : (real.todayWorkout
    ? { ...real.todayWorkout, duration: 55, exercises: real.todayWorkout.exercises }
    : null);

  const calEvents = isDemoMode ? mockCalendarEvents.slice(0, 4) : real.calendarEvents.slice(0, 4);

  const exDoneArr = isDemoMode
    ? exerciseDone.length === (workout?.exercises.length ?? 0)
      ? exerciseDone
      : Array(workout?.exercises.length ?? 0).fill(false)
    : Array(workout?.exercises.length ?? 0).fill(false);

  const exercisesDoneCount = exDoneArr.filter(Boolean).length;

  const today = new Date().toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric' });

  if (!isDemoMode && real.loading) {
    return (
      <div className="flex items-center justify-center h-64 gap-3 text-content-muted">
        <RefreshCw size={18} className="animate-spin" />
        <span className="text-sm">Loading your data…</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-content-primary">
            Good morning, {firstName}
          </h1>
          <p className="text-content-secondary text-sm mt-0.5">
            {today}
            {isDemoMode && <span className="ml-2 text-xs text-status-yellow bg-status-yellow/10 px-2 py-0.5 rounded-full">Demo</span>}
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {!isCheckedIn && (
            <Button variant="primary" icon={<Heart size={14} />} onClick={() => isDemoMode && setCheckedIn(true)}>
              Complete Check-In
            </Button>
          )}
          <Button variant="secondary" icon={<MessageSquare size={14} />} onClick={() => navigate('/app/messages')}>
            Message Staff
          </Button>
        </div>
      </div>

      {/* Readiness card */}
      <div className="bg-gradient-to-r from-bg-elevated to-bg-card border border-border rounded-xl p-5">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <p className="text-xs text-content-muted uppercase tracking-wider mb-1">Today's Readiness</p>
            <div className="flex items-end gap-2">
              <span className="text-5xl font-bold" style={{ color: readiness >= 80 ? '#00E5A0' : readiness >= 60 ? '#FFD166' : '#FF4D6A' }}>
                {readiness || '—'}
              </span>
              {readiness > 0 && <span className="text-content-muted mb-2 text-lg">/100</span>}
            </div>
            {readiness > 0 ? (
              <div className="mt-2 w-48"><ReadinessBar value={readiness} /></div>
            ) : (
              <p className="text-xs text-content-muted mt-2">Submit check-in on the mobile app to see your score.</p>
            )}
          </div>
          {readiness > 0 && (
            <div className="space-y-2.5 min-w-[200px]">
              <WellnessSlider label="Sleep" icon={<Moon size={12} />} value={typeof wellness.sleep === 'number' && wellness.sleep > 5 ? wellness.sleep / 2 : wellness.sleep} />
              <WellnessSlider label="Fatigue" icon={<Battery size={12} />} value={6 - (wellness.fatigue ?? 3)} />
              <WellnessSlider label="Soreness" icon={<Activity size={12} />} value={6 - (wellness.soreness ?? 3)} />
              <WellnessSlider label="Mood" icon={<Star size={12} />} value={wellness.mood > 5 ? Math.round(wellness.mood / 2) : wellness.mood} />
            </div>
          )}
          {isCheckedIn ? (
            <div className="flex flex-col items-center gap-1">
              <CheckCircle size={36} className="text-status-green" />
              <span className="text-xs text-status-green font-medium">Checked In</span>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <div className="w-12 h-12 rounded-full border-2 border-dashed border-border flex items-center justify-center">
                <Heart size={20} className="text-content-muted" />
              </div>
              <span className="text-xs text-content-muted">Not checked in</span>
              {isDemoMode && <Button variant="primary" size="sm" onClick={() => setCheckedIn(true)}>Check In</Button>}
            </div>
          )}
        </div>
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's workout */}
        <div className="lg:col-span-2 space-y-4">
          <Card>
            {workout ? (
              <>
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-0.5">
                      <Dumbbell size={16} className="text-status-orange" />
                      <h2 className="section-title">{workout.title}</h2>
                    </div>
                    <p className="text-xs text-content-muted">
                      {exercisesDoneCount}/{workout.exercises.length} exercises done
                    </p>
                  </div>
                  <Badge variant={exercisesDoneCount === workout.exercises.length ? 'green' : 'orange'}>
                    {exercisesDoneCount === workout.exercises.length ? 'Complete' : 'In Progress'}
                  </Badge>
                </div>
                <div className="h-1.5 bg-bg-elevated rounded-full mb-4 overflow-hidden">
                  <div
                    className="h-full bg-status-orange rounded-full transition-all duration-500"
                    style={{ width: workout.exercises.length ? `${(exercisesDoneCount / workout.exercises.length) * 100}%` : '0%' }}
                  />
                </div>
                <div className="space-y-2">
                  {workout.exercises.map((ex, i) => (
                    <div
                      key={i}
                      onClick={() => {
                        if (!isDemoMode) return;
                        setExerciseDone(prev => {
                          const n = [...prev];
                          while (n.length <= i) n.push(false);
                          n[i] = !n[i];
                          return n;
                        });
                      }}
                      className={`flex items-center gap-3 p-3 rounded-lg ${isDemoMode ? 'cursor-pointer' : ''} transition-all ${exDoneArr[i] ? 'bg-status-green/10 border border-status-green/20' : 'hover:bg-bg-elevated border border-transparent'}`}
                    >
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${exDoneArr[i] ? 'bg-status-green border-status-green' : 'border-border'}`}>
                        {exDoneArr[i] && <CheckCircle size={12} className="text-bg" />}
                      </div>
                      <div className="flex-1">
                        <span className={`text-sm font-medium ${exDoneArr[i] ? 'text-status-green line-through' : 'text-content-primary'}`}>{ex.name}</span>
                      </div>
                      <span className="text-xs text-content-muted font-mono">{ex.sets} × {ex.reps}</span>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2 mt-4">
                  <Button variant="primary" icon={<Dumbbell size={14} />} className="flex-1" onClick={() => navigate('/app/training')}>
                    Log Workout
                  </Button>
                  <Button variant="ghost" size="sm">View Details</Button>
                </div>
              </>
            ) : (
              <div className="text-center py-8 text-content-muted">
                <Dumbbell size={32} className="mx-auto mb-2 opacity-30" />
                <p className="text-sm">No workout assigned for today.</p>
                <p className="text-xs mt-1">Your coach or S&C coach will assign a program via the mobile app.</p>
              </div>
            )}
          </Card>

          {/* Recovery tasks */}
          <Card>
            <div className="flex items-center gap-2 mb-4">
              <Activity size={16} className="text-status-blue" />
              <h2 className="section-title">Recovery Tasks</h2>
              <Badge variant="blue" size="sm">{recoveryDone.filter(Boolean).length}/{DEMO_ATHLETE.recoveryTasks.length}</Badge>
            </div>
            <div className="space-y-2">
              {DEMO_ATHLETE.recoveryTasks.map((task, i) => (
                <div
                  key={task.id}
                  onClick={() => isDemoMode && setRecoveryDone(prev => { const n = [...prev]; n[i] = !n[i]; return n; })}
                  className={`flex items-center gap-3 p-3 rounded-lg ${isDemoMode ? 'cursor-pointer' : ''} transition-all ${recoveryDone[i] ? 'bg-status-blue/10 border border-status-blue/20' : 'hover:bg-bg-elevated border border-transparent'}`}
                >
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${recoveryDone[i] ? 'bg-status-blue border-status-blue' : 'border-border'}`}>
                    {recoveryDone[i] && <CheckCircle size={12} className="text-bg" />}
                  </div>
                  <span className={`text-sm flex-1 ${recoveryDone[i] ? 'text-status-blue line-through' : 'text-content-primary'}`}>{task.title}</span>
                  <span className="text-xs text-content-muted flex items-center gap-1">
                    <Clock size={10} /> {task.duration}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Right column */}
        <div className="space-y-4">
          <StatCard label="Weekly Load" value={`${DEMO_ATHLETE.weeklyLoad.thisWeek} AU`} change="vs last week" changePositive accent="orange" />
          <StatCard label="ACWR" value={DEMO_ATHLETE.weeklyLoad.acwr.toFixed(2)} change="in safe zone" changePositive accent="green" />

          {/* Upcoming schedule */}
          <Card>
            <div className="flex items-center gap-2 mb-3">
              <Calendar size={16} className="text-content-secondary" />
              <h2 className="section-title">Your Schedule</h2>
            </div>
            {calEvents.length === 0 ? (
              <p className="text-xs text-content-muted">No upcoming events.</p>
            ) : (
              <div className="space-y-2">
                {calEvents.map((ev: any) => (
                  <div key={ev.id} className="flex items-center gap-2 p-2 rounded-lg hover:bg-bg-elevated transition-colors">
                    <div
                      className="w-2 h-2 rounded-full flex-shrink-0"
                      style={{ backgroundColor: ev.type === 'match' ? '#00E5A0' : ev.type === 'lift' ? '#FF8C42' : ev.type === 'recovery' ? '#4DA6FF' : '#7B5CFA' }}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-content-primary truncate">{ev.title}</p>
                      <p className="text-[10px] text-content-muted">{ev.date}{ev.time ? ` · ${ev.time}` : ''}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <Button variant="ghost" size="sm" className="w-full mt-2" onClick={() => navigate('/app/calendar')}>
              View calendar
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
                { label: 'Check-In', icon: <Heart size={13} />, onClick: () => isDemoMode && setCheckedIn(true) },
                { label: 'Log Workout', icon: <Dumbbell size={13} />, onClick: () => navigate('/app/training') },
                { label: 'Recovery', icon: <Activity size={13} />, onClick: () => navigate('/app/recovery') },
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
