import { useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTeamData } from './useTeamData';
import { mockNotifications } from '../lib/mockData';

export interface SmartNotification {
  id: string;
  type: 'alert' | 'checkin' | 'match' | 'recovery' | 'workout' | 'update';
  title: string;
  message: string;
  time: string;
  read: boolean;
  urgent?: boolean;
}

export function useSmartNotifications(): SmartNotification[] {
  const { isDemoMode } = useAuth();
  const real = useTeamData();

  return useMemo(() => {
    if (isDemoMode) return mockNotifications as SmartNotification[];

    const today = new Date().toISOString().split('T')[0];
    const notifs: SmartNotification[] = [];

    // ── Low readiness athletes
    const lowReady = (real.members as any[]).filter(m => m.readiness > 0 && m.readiness < 60);
    if (lowReady.length > 0) {
      notifs.push({
        id: 'n-low-readiness',
        type: 'alert',
        title: `${lowReady.length} Low-Readiness Alert${lowReady.length > 1 ? 's' : ''}`,
        message: `${lowReady.map((m: any) => m.name.split(' ')[0]).slice(0, 3).join(', ')}${lowReady.length > 3 ? ` +${lowReady.length - 3} more` : ''} below 60% readiness.`,
        time: 'Today',
        read: false,
        urgent: lowReady.length > 2,
      });
    }

    // ── Missed check-ins
    const missed = (real.members as any[]).filter(m => !m.checkedInToday);
    if (missed.length > 0) {
      notifs.push({
        id: 'n-missed-checkins',
        type: 'checkin',
        title: `${missed.length} Missed Check-In${missed.length > 1 ? 's' : ''}`,
        message: `${missed.map((m: any) => m.name.split(' ')[0]).slice(0, 3).join(', ')} haven't submitted today's wellness data.`,
        time: 'Today',
        read: false,
      });
    }

    // ── Active injuries
    const activeInj = (real.injuries as any[]).filter(i => i.status === 'active' || i.status === 'monitoring');
    if (activeInj.length > 0) {
      notifs.push({
        id: 'n-active-injuries',
        type: 'recovery',
        title: `${activeInj.length} Active Injur${activeInj.length > 1 ? 'ies' : 'y'}`,
        message: activeInj
          .slice(0, 2)
          .map((i: any) => `${i.athleteName ?? 'Athlete'}: ${i.injury ?? i.bodyPart ?? 'injury'}`)
          .join(' · ') + (activeInj.length > 2 ? ` +${activeInj.length - 2} more` : ''),
        time: 'Today',
        read: false,
      });
    }

    // ── Overload warning (ACWR > 1.3)
    const overloaded = (real.members as any[]).filter(m => (m.acwr ?? 0) > 1.3);
    if (overloaded.length > 0) {
      notifs.push({
        id: 'n-overload',
        type: 'alert',
        title: 'Overload Warning',
        message: `${overloaded.map((m: any) => m.name.split(' ')[0]).join(', ')} showing ACWR > 1.3 — review load plan.`,
        time: 'Today',
        read: false,
        urgent: true,
      });
    }

    // ── Upcoming events (next 2 days)
    const cutoff = new Date(Date.now() + 2 * 86_400_000).toISOString().split('T')[0];
    const upcoming = (real.calendarEvents as any[])
      .filter(e => e.date >= today && e.date <= cutoff)
      .slice(0, 2);
    upcoming.forEach(e => {
      notifs.push({
        id: `n-event-${e.id}`,
        type: e.type === 'match' ? 'match' : 'update',
        title: e.title ?? (e.type === 'match' ? 'Match Day' : 'Session'),
        message: `${e.type === 'match' ? '⚽ Match' : '📅 Session'} scheduled for ${e.date === today ? 'today' : 'tomorrow'}.`,
        time: e.date === today ? 'Today' : 'Tomorrow',
        read: true,
      });
    });

    // ── All clear
    if (notifs.length === 0) {
      notifs.push({
        id: 'n-all-clear',
        type: 'update',
        title: '✓ All Clear',
        message: 'No alerts today. Team is looking good.',
        time: 'Now',
        read: true,
      });
    }

    return notifs;
  }, [isDemoMode, real.members, real.injuries, real.calendarEvents]);
}
