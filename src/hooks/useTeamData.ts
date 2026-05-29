import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

export interface Member {
  id: string;
  name: string;
  position: string;
  jerseyNumber: number;
  readiness: number; // 0–100
  status: 'available' | 'modified' | 'unavailable' | 'rtp';
  wellness: { sleep: number; fatigue: number; soreness: number; mood: number; hydration: number } | null;
  activeInjury?: string;
  acwr?: number;
  checkedInToday: boolean;
}

export interface CalEvent {
  id: string;
  title: string;
  date: string;
  time?: string;
  type: string;
  matchDayTag?: string;
}

export interface InjuryRecord {
  id: string;
  athleteId: string;
  athleteName: string;
  bodyPart: string;
  severity: string;
  status: string;
  type?: string;
  dateOccurred?: string;
  expectedReturn?: string;
  painLevel: number;
  rtpStage?: number;
}

export interface ProgramRecord {
  id: string;
  name: string;
  type: string;
  status: string;
  weeks: number;
  progress: number;
  assignedAthletes: number;
}

export interface ExerciseRecord {
  id: string;
  name: string;
  category: string;
  defaultSets: number;
  defaultReps: string;
}

export interface PerfTestRecord {
  athleteId: string;
  name: string;
  squat1RM: number;
  squat1RMChange: number;
  vertJump: number;
  vertJumpChange: number;
  tenMSprint: number;
  tenMSprintChange: number;
}

export interface RehabProgram {
  id: string;
  title: string;
  athleteName: string;
  type: string;
  sessionsPerWeek: number;
  nextSession: string;
  exercises: string[];
  completionRate: number;
}

export interface TeamStats {
  total: number;
  available: number;
  modified: number;
  unavailable: number;
  rtp: number;
  avgReadiness: number;
  checkedInToday: number;
  checkInRate: number;
  activeInjuries: number;
}

export interface TeamDataResult {
  teamId: string | null;
  teamName: string;
  members: Member[];
  calendarEvents: CalEvent[];
  injuries: InjuryRecord[];
  programs: ProgramRecord[];
  exercises: ExerciseRecord[];
  perfTests: PerfTestRecord[];
  rehabPrograms: RehabProgram[];
  stats: TeamStats;
  wellnessTrend: { date: string; avg: number }[];
  complianceData: { name: string; compliance: number }[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useTeamData(): TeamDataResult {
  const { profile, isDemoMode } = useAuth();
  const [teamId, setTeamId] = useState<string | null>(null);
  const [teamName, setTeamName] = useState('');
  const [members, setMembers] = useState<Member[]>([]);
  const [calendarEvents, setCalendarEvents] = useState<CalEvent[]>([]);
  const [injuries, setInjuries] = useState<InjuryRecord[]>([]);
  const [programs, setPrograms] = useState<ProgramRecord[]>([]);
  const [exercises, setExercises] = useState<ExerciseRecord[]>([]);
  const [perfTests, setPerfTests] = useState<PerfTestRecord[]>([]);
  const [rehabPrograms, setRehabPrograms] = useState<RehabProgram[]>([]);
  const [wellnessTrend, setWellnessTrend] = useState<{ date: string; avg: number }[]>([]);
  const [complianceData, setComplianceData] = useState<{ name: string; compliance: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!profile || isDemoMode) { setLoading(false); return; }

    setLoading(true);
    setError(null);

    try {
      const uid = profile.id;
      const role = profile.role;

      // ── 1. Find team ──────────────────────────────────────────────────────────
      let tid: string | null = null;
      let tname = '';

      if (role === 'coach') {
        const { data } = await supabase
          .from('teams')
          .select('id, name')
          .eq('coach_id', uid)
          .limit(1)
          .maybeSingle();
        if (data) { tid = data.id; tname = data.name; }
      } else {
        const { data } = await supabase
          .from('team_members')
          .select('team_id, teams(id, name)')
          .eq('user_id', uid)
          .limit(1)
          .maybeSingle();
        if (data) {
          tid = data.team_id;
          tname = (data.teams as any)?.name ?? '';
        }
      }

      if (!tid) { setLoading(false); return; }
      setTeamId(tid);
      setTeamName(tname);

      const today = new Date().toISOString().split('T')[0];
      const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
      const todayStart = `${today}T00:00:00.000Z`;

      // ── 2. Parallel fetch ─────────────────────────────────────────────────────
      const [membersRes, wellnessRes, calRes, injuriesRes, programsRes, exercisesRes, testsRes, rehabRes] =
        await Promise.all([
          supabase
            .from('team_members')
            .select('user_id, profiles(id, full_name, position, jersey_number)')
            .eq('team_id', tid),

          supabase
            .from('wellness_checkins')
            .select('user_id, sleep_hours, fatigue, soreness, hydration, mood, readiness_score, created_at')
            .eq('team_id', tid)
            .gte('created_at', sevenDaysAgo)
            .order('created_at', { ascending: false }),

          supabase
            .from('calendar_events')
            .select('id, title, event_type, date, time, match_day_tag')
            .eq('team_id', tid)
            .gte('date', today)
            .order('date', { ascending: true })
            .limit(12),

          supabase
            .from('injuries')
            .select('id, athlete_id, body_part, injury_type, severity, status, date_occurred, expected_return, profiles(full_name)')
            .eq('team_id', tid)
            .neq('status', 'recovered'),

          supabase
            .from('workout_programs')
            .select('id, name, program_type, created_at')
            .eq('team_id', tid)
            .order('created_at', { ascending: false })
            .limit(10),

          supabase
            .from('exercises')
            .select('id, name, category, default_sets, default_reps')
            .limit(20),

          supabase
            .from('performer_tests')
            .select('athlete_id, test_name, result_value, date, profiles(full_name)')
            .eq('team_id', tid)
            .order('date', { ascending: false })
            .limit(50),

          supabase
            .from('rehab_programs')
            .select('id, athlete_id, program_name, program_type, assigned_date, profiles(full_name)')
            .eq('team_id', tid)
            .limit(10),
        ]);

      // ── 3. Process members ────────────────────────────────────────────────────
      const allWellness = wellnessRes.data ?? [];
      const allInjuries = injuriesRes.data ?? [];

      const memberList: Member[] = (membersRes.data ?? []).map(m => {
        const prof = m.profiles as any;
        const userId = m.user_id;

        // Latest wellness (today preferred, then most recent)
        const todayWellness = allWellness.find(
          w => w.user_id === userId && w.created_at >= todayStart,
        );
        const latestWellness = todayWellness ?? allWellness.find(w => w.user_id === userId);

        const readinessRaw = latestWellness?.readiness_score ?? 0;
        const readiness = Math.min(100, Math.round(readinessRaw * 10));

        const injury = allInjuries.find(inj => inj.athlete_id === userId);
        let status: Member['status'] = 'available';
        if (injury) {
          if (injury.status === 'acute' || injury.status === 'severe') status = 'unavailable';
          else if (injury.status === 'rtp' || injury.status === 'rtp_progression') status = 'rtp';
          else status = 'modified';
        } else if (latestWellness && readiness < 50) {
          status = 'modified';
        }

        return {
          id: userId,
          name: prof?.full_name ?? 'Unknown',
          position: prof?.position ?? '—',
          jerseyNumber: prof?.jersey_number ?? 0,
          readiness,
          status,
          wellness: latestWellness
            ? {
                sleep: latestWellness.sleep_hours ?? 0,
                fatigue: latestWellness.fatigue ?? 0,
                soreness: latestWellness.soreness ?? 0,
                mood: latestWellness.mood ?? 0,
                hydration: latestWellness.hydration ?? 0,
              }
            : null,
          activeInjury: injury ? `${injury.body_part}${injury.injury_type ? ' — ' + injury.injury_type : ''}` : undefined,
          checkedInToday: Boolean(todayWellness),
        };
      });
      setMembers(memberList);

      // ── 4. Calendar events ────────────────────────────────────────────────────
      setCalendarEvents(
        (calRes.data ?? []).map(ev => ({
          id: ev.id,
          title: ev.title,
          date: ev.date,
          time: ev.time ?? undefined,
          type: ev.event_type,
          matchDayTag: ev.match_day_tag ?? undefined,
        })),
      );

      // ── 5. Injuries ───────────────────────────────────────────────────────────
      setInjuries(
        allInjuries.map(inj => ({
          id: inj.id,
          athleteId: inj.athlete_id,
          athleteName: (inj.profiles as any)?.full_name ?? 'Unknown',
          bodyPart: inj.body_part ?? '—',
          severity: inj.severity ?? 'mild',
          status: inj.status ?? 'active',
          type: inj.injury_type ?? undefined,
          dateOccurred: inj.date_occurred ?? undefined,
          expectedReturn: inj.expected_return ?? undefined,
          painLevel: 0,
        })),
      );

      // ── 6. Programs ───────────────────────────────────────────────────────────
      setPrograms(
        (programsRes.data ?? []).map((p, i) => ({
          id: p.id,
          name: p.name,
          type: p.program_type ?? 'strength',
          status: 'active',
          weeks: 4,
          progress: Math.max(10, 100 - i * 20),
          assignedAthletes: memberList.length,
        })),
      );

      // ── 7. Exercises ──────────────────────────────────────────────────────────
      setExercises(
        (exercisesRes.data ?? []).map(ex => ({
          id: ex.id,
          name: ex.name,
          category: ex.category ?? 'general',
          defaultSets: ex.default_sets ?? 3,
          defaultReps: String(ex.default_reps ?? 8),
        })),
      );

      // ── 8. Performance tests (pivot to per-athlete) ───────────────────────────
      const testsByAthlete: Record<string, any> = {};
      (testsRes.data ?? []).forEach(t => {
        if (!testsByAthlete[t.athlete_id]) {
          testsByAthlete[t.athlete_id] = {
            athleteId: t.athlete_id,
            name: (t.profiles as any)?.full_name ?? 'Unknown',
            squat1RM: 0, squat1RMChange: 0,
            vertJump: 0, vertJumpChange: 0,
            tenMSprint: 0, tenMSprintChange: 0,
          };
        }
        const key = t.test_name?.toLowerCase().replace(/\s/g, '_');
        if (key?.includes('squat')) testsByAthlete[t.athlete_id].squat1RM = t.result_value;
        if (key?.includes('vert') || key?.includes('jump')) testsByAthlete[t.athlete_id].vertJump = t.result_value;
        if (key?.includes('sprint') || key?.includes('10m')) testsByAthlete[t.athlete_id].tenMSprint = t.result_value;
      });
      setPerfTests(Object.values(testsByAthlete).slice(0, 8));

      // ── 9. Rehab programs ─────────────────────────────────────────────────────
      setRehabPrograms(
        (rehabRes.data ?? []).map(r => ({
          id: r.id,
          title: r.program_name ?? 'Rehab Program',
          athleteName: (r.profiles as any)?.full_name ?? 'Unknown',
          type: r.program_type ?? 'Rehab',
          sessionsPerWeek: 3,
          nextSession: 'Tomorrow',
          exercises: [],
          completionRate: 75,
        })),
      );

      // ── 10. Wellness trend (last 7 days) ──────────────────────────────────────
      const trendMap: Record<string, number[]> = {};
      allWellness.forEach(w => {
        const d = w.created_at.split('T')[0];
        if (!trendMap[d]) trendMap[d] = [];
        trendMap[d].push((w.readiness_score ?? 0) * 10);
      });
      const trend = Object.entries(trendMap)
        .sort(([a], [b]) => a.localeCompare(b))
        .slice(-7)
        .map(([date, scores]) => ({
          date: new Date(date + 'T12:00:00').toLocaleDateString('en', { weekday: 'short' }),
          avg: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length),
        }));
      setWellnessTrend(trend);

      // ── 11. Compliance (per-member check-in rate over last 7 days) ────────────
      const compliance = memberList.slice(0, 8).map(m => {
        const daysChecked = new Set(
          allWellness.filter(w => w.user_id === m.id).map(w => w.created_at.split('T')[0]),
        ).size;
        return { name: m.name.split(' ')[0], compliance: Math.round((daysChecked / 7) * 100) };
      });
      setComplianceData(compliance);

    } catch (err: any) {
      setError(err.message ?? 'Failed to load data');
    } finally {
      setLoading(false);
    }
  }, [profile?.id, isDemoMode]);

  useEffect(() => { load(); }, [load]);

  const stats: TeamStats = {
    total: members.length,
    available: members.filter(m => m.status === 'available').length,
    modified: members.filter(m => m.status === 'modified').length,
    unavailable: members.filter(m => m.status === 'unavailable').length,
    rtp: members.filter(m => m.status === 'rtp').length,
    avgReadiness: members.length
      ? Math.round(members.reduce((a, b) => a + b.readiness, 0) / members.length)
      : 0,
    checkedInToday: members.filter(m => m.checkedInToday).length,
    checkInRate: members.length
      ? Math.round((members.filter(m => m.checkedInToday).length / members.length) * 100)
      : 0,
    activeInjuries: injuries.length,
  };

  return {
    teamId, teamName, members, calendarEvents, injuries, programs, exercises,
    perfTests, rehabPrograms, stats, wellnessTrend, complianceData,
    loading, error, refetch: load,
  };
}

// ── Athlete-specific hook ─────────────────────────────────────────────────────
export interface AthleteOwnData {
  readiness: number;
  checkedInToday: boolean;
  wellness: { sleep: number; fatigue: number; soreness: number; mood: number; hydration: number } | null;
  todayWorkout: { id: string; title: string; type: string; exercises: { name: string; sets: number; reps: string }[] } | null;
  calendarEvents: CalEvent[];
  loading: boolean;
}

export function useAthleteData(): AthleteOwnData {
  const { profile, isDemoMode } = useAuth();
  const [readiness, setReadiness] = useState(0);
  const [checkedInToday, setCheckedInToday] = useState(false);
  const [wellness, setWellness] = useState<AthleteOwnData['wellness']>(null);
  const [todayWorkout, setTodayWorkout] = useState<AthleteOwnData['todayWorkout']>(null);
  const [calendarEvents, setCalendarEvents] = useState<CalEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile || isDemoMode) { setLoading(false); return; }

    async function load() {
      setLoading(true);
      const uid = profile!.id;
      const today = new Date().toISOString().split('T')[0];
      const todayStart = `${today}T00:00:00.000Z`;

      // Find team
      const { data: membership } = await supabase
        .from('team_members')
        .select('team_id')
        .eq('user_id', uid)
        .limit(1)
        .maybeSingle();

      const tid = membership?.team_id;

      const [wellnessRes, programRes, calRes] = await Promise.all([
        supabase
          .from('wellness_checkins')
          .select('sleep_hours, fatigue, soreness, hydration, mood, readiness_score, created_at')
          .eq('user_id', uid)
          .gte('created_at', todayStart)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle(),

        tid ? supabase
          .from('workout_programs')
          .select('id, name, program_type, program_exercises(exercise_name, sets, reps, load_note, order_index)')
          .eq('team_id', tid)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle() : Promise.resolve({ data: null }),

        tid ? supabase
          .from('calendar_events')
          .select('id, title, event_type, date, time, match_day_tag')
          .eq('team_id', tid)
          .gte('date', today)
          .order('date', { ascending: true })
          .limit(8) : Promise.resolve({ data: [] }),
      ]);

      const w = wellnessRes.data;
      if (w) {
        setCheckedInToday(true);
        setReadiness(Math.min(100, Math.round((w.readiness_score ?? 0) * 10)));
        setWellness({
          sleep: w.sleep_hours ?? 0,
          fatigue: w.fatigue ?? 0,
          soreness: w.soreness ?? 0,
          mood: w.mood ?? 0,
          hydration: w.hydration ?? 0,
        });
      }

      const prog = programRes.data as any;
      if (prog) {
        const exs = (prog.program_exercises ?? [])
          .sort((a: any, b: any) => (a.order_index ?? 0) - (b.order_index ?? 0))
          .map((ex: any) => ({
            name: ex.exercise_name ?? 'Exercise',
            sets: ex.sets ?? 3,
            reps: ex.load_note ? `${ex.reps}@${ex.load_note}` : String(ex.reps ?? 8),
          }));
        setTodayWorkout({ id: prog.id, title: prog.name, type: prog.program_type, exercises: exs });
      }

      setCalendarEvents(
        ((calRes.data ?? []) as any[]).map(ev => ({
          id: ev.id, title: ev.title, date: ev.date,
          time: ev.time ?? undefined, type: ev.event_type,
          matchDayTag: ev.match_day_tag ?? undefined,
        })),
      );

      setLoading(false);
    }

    load();
  }, [profile?.id, isDemoMode]);

  return { readiness, checkedInToday, wellness, todayWorkout, calendarEvents, loading };
}
