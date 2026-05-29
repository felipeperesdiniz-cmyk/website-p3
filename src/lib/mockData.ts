// TODO: Replace mock data with real Supabase queries once backend is connected.
// Each section is labeled with the table/view it should pull from.

import type { MockAthlete, MockCalendarEvent, MockNotification } from '../types';

// ─── Athletes ─────────────────────────────────────────────────────────────────
// TODO: Query `team_members` joined with `profiles` and `athlete_profiles`
export const mockAthletes: MockAthlete[] = [
  { id: '1', name: 'Marcus Johnson', position: 'FWD', jerseyNumber: 9, readiness: 87, status: 'available', wellness: { sleep: 4, fatigue: 3, soreness: 2, mood: 4 }, load: { thisWeek: 1240, lastWeek: 1180, acwr: 1.05 } },
  { id: '2', name: 'Sofia Reyes', position: 'MID', jerseyNumber: 8, readiness: 62, status: 'modified', wellness: { sleep: 3, fatigue: 4, soreness: 4, mood: 3 }, load: { thisWeek: 980, lastWeek: 1100, acwr: 0.89 }, activeInjury: 'Left hamstring strain' },
  { id: '3', name: 'Kai Thompson', position: 'DEF', jerseyNumber: 5, readiness: 93, status: 'available', wellness: { sleep: 5, fatigue: 2, soreness: 2, mood: 5 }, load: { thisWeek: 1350, lastWeek: 1290, acwr: 1.05 } },
  { id: '4', name: 'Alex Rivera', position: 'GK', jerseyNumber: 1, readiness: 24, status: 'unavailable', wellness: { sleep: 2, fatigue: 5, soreness: 5, mood: 2 }, load: { thisWeek: 0, lastWeek: 1200, acwr: 0.0 }, activeInjury: 'Right shoulder dislocation' },
  { id: '5', name: 'Jordan Lee', position: 'MID', jerseyNumber: 14, readiness: 78, status: 'available', wellness: { sleep: 4, fatigue: 3, soreness: 3, mood: 4 }, load: { thisWeek: 1100, lastWeek: 1050, acwr: 1.05 } },
  { id: '6', name: 'Emma Davis', position: 'DEF', jerseyNumber: 4, readiness: 55, status: 'rtp', wellness: { sleep: 3, fatigue: 4, soreness: 3, mood: 3 }, load: { thisWeek: 420, lastWeek: 850, acwr: 0.49 }, activeInjury: 'Right ankle sprain — RTP Stage 3' },
  { id: '7', name: 'Tyler Nguyen', position: 'FWD', jerseyNumber: 11, readiness: 91, status: 'available', wellness: { sleep: 5, fatigue: 2, soreness: 2, mood: 5 }, load: { thisWeek: 1280, lastWeek: 1220, acwr: 1.05 } },
  { id: '8', name: 'Priya Patel', position: 'MID', jerseyNumber: 6, readiness: 80, status: 'available', wellness: { sleep: 4, fatigue: 3, soreness: 2, mood: 4 }, load: { thisWeek: 1150, lastWeek: 1080, acwr: 1.06 } },
  { id: '9', name: 'Carlos Mendez', position: 'DEF', jerseyNumber: 3, readiness: 44, status: 'modified', wellness: { sleep: 3, fatigue: 4, soreness: 4, mood: 3 }, load: { thisWeek: 680, lastWeek: 1200, acwr: 0.57 }, activeInjury: 'Left knee inflammation' },
  { id: '10', name: 'Zara Ahmed', position: 'FWD', jerseyNumber: 7, readiness: 88, status: 'available', wellness: { sleep: 4, fatigue: 2, soreness: 3, mood: 4 }, load: { thisWeek: 1310, lastWeek: 1250, acwr: 1.05 } },
  { id: '11', name: 'Ryan Park', position: 'MID', jerseyNumber: 10, readiness: 76, status: 'available', wellness: { sleep: 4, fatigue: 3, soreness: 3, mood: 4 }, load: { thisWeek: 1080, lastWeek: 990, acwr: 1.09 } },
  { id: '12', name: 'Nina Torres', position: 'DEF', jerseyNumber: 2, readiness: 83, status: 'available', wellness: { sleep: 5, fatigue: 2, soreness: 3, mood: 4 }, load: { thisWeek: 1190, lastWeek: 1150, acwr: 1.03 } },
];

// ─── Team stats ───────────────────────────────────────────────────────────────
// TODO: Derive from aggregated wellness_checkins + workout_logs
export const mockTeamStats = {
  totalAthletes: 12,
  available: 8,
  modified: 2,
  unavailable: 1,
  rtp: 1,
  avgReadiness: 72,
  checkInToday: 9,
  checkInRate: 75,
  complianceThisWeek: 81,
  activeInjuries: 4,
};

// ─── Calendar events ──────────────────────────────────────────────────────────
// TODO: Query `calendar_events` table (to be created) or `workouts` with scheduled dates
export const mockCalendarEvents: MockCalendarEvent[] = [
  { id: '1', title: 'Home vs. Riverside FC', date: '2026-05-31', type: 'match', matchDayTag: 'MD', time: '15:00', location: 'Main Stadium' },
  { id: '2', title: 'MD-1 Activation', date: '2026-05-30', type: 'training', matchDayTag: 'MD-1', time: '09:00' },
  { id: '3', title: 'Strength Session A', date: '2026-05-29', type: 'lift', matchDayTag: 'MD-2', time: '08:00' },
  { id: '4', title: 'Recovery + Rehab', date: '2026-05-28', type: 'recovery', matchDayTag: 'MD-3', time: '10:00' },
  { id: '5', title: 'High Intensity Block', date: '2026-05-27', type: 'training', matchDayTag: 'MD-4', time: '09:30' },
  { id: '6', title: 'Active Recovery', date: '2026-06-01', type: 'recovery', matchDayTag: 'MD+1', time: '09:00' },
  { id: '7', title: 'Away vs. Northside United', date: '2026-06-07', type: 'match', matchDayTag: 'MD', time: '14:00', location: 'Northside Arena' },
  { id: '8', title: 'Strength Session B', date: '2026-06-03', type: 'lift', matchDayTag: 'MD-4', time: '08:00' },
  { id: '9', title: 'Off Day', date: '2026-06-02', type: 'off' },
  { id: '10', title: 'Staff Meeting', date: '2026-05-28', type: 'staff', time: '07:30' },
  { id: '11', title: 'MD-2 Tactical', date: '2026-06-05', type: 'training', matchDayTag: 'MD-2', time: '09:00' },
  { id: '12', title: 'MD-1 Activation', date: '2026-06-06', type: 'training', matchDayTag: 'MD-1', time: '09:00' },
];

// ─── Notifications ─────────────────────────────────────────────────────────────
// TODO: Query `notifications` table
export const mockNotifications: MockNotification[] = [
  { id: '1', type: 'alert', title: 'High-Risk Alert', message: 'Alex Rivera ACWR has dropped to critical — 0.0 this week. Review load plan.', time: '5m ago', read: false, urgent: true },
  { id: '2', type: 'checkin', title: 'Missed Check-In', message: '3 athletes have not submitted their wellness check-in today.', time: '1h ago', read: false },
  { id: '3', type: 'match', title: 'Match Day Tomorrow', message: 'Home vs. Riverside FC — 15:00. Lineup confirmation needed.', time: '2h ago', read: false },
  { id: '4', type: 'recovery', title: 'Recovery Task Due', message: 'Emma Davis: RTP Stage 3 physio session overdue by 1 day.', time: '3h ago', read: false },
  { id: '5', type: 'workout', title: 'Workout Logged', message: 'Marcus Johnson completed Strength Session A — RPE 7/10.', time: '4h ago', read: true },
  { id: '6', type: 'alert', title: 'Pain Reported', message: 'Sofia Reyes flagged left hamstring soreness at 6/10 during session.', time: '5h ago', read: true, urgent: true },
  { id: '7', type: 'update', title: 'Program Updated', message: 'Strength Coach updated Week 3 load for 8 athletes.', time: '6h ago', read: true },
  { id: '8', type: 'checkin', title: 'Wellness Trend', message: 'Team average readiness dropped 8 pts since Monday. Consider adjusting intensity.', time: '1d ago', read: true },
];

// ─── Wellness chart data ───────────────────────────────────────────────────────
// TODO: Query `wellness_checkins` grouped by date for team averages
export const mockWellnessTrend = [
  { date: 'Mon', readiness: 78, fatigue: 3.1, soreness: 2.8, sleep: 3.9 },
  { date: 'Tue', readiness: 74, fatigue: 3.4, soreness: 3.1, sleep: 3.7 },
  { date: 'Wed', readiness: 71, fatigue: 3.6, soreness: 3.3, sleep: 3.6 },
  { date: 'Thu', readiness: 69, fatigue: 3.8, soreness: 3.5, sleep: 3.5 },
  { date: 'Fri', readiness: 72, fatigue: 3.5, soreness: 3.2, sleep: 3.8 },
  { date: 'Sat', readiness: 75, fatigue: 3.2, soreness: 2.9, sleep: 4.0 },
  { date: 'Sun', readiness: 72, fatigue: 3.3, soreness: 3.0, sleep: 3.9 },
];

// ─── Load chart data ──────────────────────────────────────────────────────────
// TODO: Query `workout_logs` aggregated by week
export const mockLoadTrend = [
  { week: 'W1', acute: 980, chronic: 920, acwr: 1.07 },
  { week: 'W2', acute: 1050, chronic: 950, acwr: 1.11 },
  { week: 'W3', acute: 1180, chronic: 1010, acwr: 1.17 },
  { week: 'W4', acute: 1240, chronic: 1070, acwr: 1.16 },
  { week: 'W5', acute: 1190, chronic: 1100, acwr: 1.08 },
  { week: 'W6', acute: 1310, chronic: 1130, acwr: 1.16 },
];

// ─── Analytics compliance ─────────────────────────────────────────────────────
// TODO: Query `workout_logs` completion rates per athlete
export const mockComplianceData = [
  { name: 'Marcus Johnson', compliance: 95, workouts: 19, missed: 1 },
  { name: 'Sofia Reyes', compliance: 72, workouts: 14, missed: 6 },
  { name: 'Kai Thompson', compliance: 100, workouts: 20, missed: 0 },
  { name: 'Jordan Lee', compliance: 85, workouts: 17, missed: 3 },
  { name: 'Tyler Nguyen', compliance: 90, workouts: 18, missed: 2 },
  { name: 'Priya Patel', compliance: 88, workouts: 17, missed: 3 },
  { name: 'Emma Davis', compliance: 55, workouts: 11, missed: 9 },
  { name: 'Carlos Mendez', compliance: 65, workouts: 13, missed: 7 },
];

// ─── Exercises ────────────────────────────────────────────────────────────────
// TODO: Query `exercises` table (already seeded with 20 entries)
export const mockExercises = [
  { id: 'ex1', name: 'Back Squat', category: 'strength', muscleGroups: ['quads', 'glutes', 'hamstrings'], defaultSets: 4, defaultReps: 5, defaultRest: 180 },
  { id: 'ex2', name: 'Romanian Deadlift', category: 'strength', muscleGroups: ['hamstrings', 'glutes', 'lower back'], defaultSets: 3, defaultReps: 8, defaultRest: 120 },
  { id: 'ex3', name: 'Nordic Curl', category: 'strength', muscleGroups: ['hamstrings'], defaultSets: 3, defaultReps: 6, defaultRest: 90 },
  { id: 'ex4', name: 'Power Clean', category: 'power', muscleGroups: ['full body'], defaultSets: 4, defaultReps: 3, defaultRest: 120 },
  { id: 'ex5', name: 'Split Squat', category: 'strength', muscleGroups: ['quads', 'glutes'], defaultSets: 3, defaultReps: 10, defaultRest: 90 },
  { id: 'ex6', name: '10m Sprint', category: 'speed', muscleGroups: ['full body'], defaultSets: 6, defaultReps: 1, defaultRest: 120 },
  { id: 'ex7', name: 'Hip Thrust', category: 'strength', muscleGroups: ['glutes', 'hamstrings'], defaultSets: 3, defaultReps: 12, defaultRest: 90 },
  { id: 'ex8', name: 'Box Jump', category: 'power', muscleGroups: ['quads', 'glutes', 'calves'], defaultSets: 4, defaultReps: 5, defaultRest: 90 },
  { id: 'ex9', name: 'Copenhagen Plank', category: 'stability', muscleGroups: ['adductors', 'core'], defaultSets: 3, defaultReps: 30, defaultRest: 60 },
  { id: 'ex10', name: 'Foam Roll Quad', category: 'recovery', muscleGroups: ['quads'], defaultSets: 1, defaultReps: 60, defaultRest: 0 },
];

// ─── Injury list ──────────────────────────────────────────────────────────────
// TODO: Query `injuries` table
export const mockInjuries = [
  { id: 'inj1', athleteId: '2', athleteName: 'Sofia Reyes', bodyPart: 'Left Hamstring', type: 'Strain Grade I', severity: 'mild', status: 'monitoring', dateOccurred: '2026-05-20', expectedReturn: '2026-06-04', painLevel: 3, rtpStage: null },
  { id: 'inj2', athleteId: '4', athleteName: 'Alex Rivera', bodyPart: 'Right Shoulder', type: 'Dislocation', severity: 'severe', status: 'active', dateOccurred: '2026-05-10', expectedReturn: '2026-07-15', painLevel: 6, rtpStage: null },
  { id: 'inj3', athleteId: '6', athleteName: 'Emma Davis', bodyPart: 'Right Ankle', type: 'Sprain Grade II', severity: 'moderate', status: 'monitoring', dateOccurred: '2026-05-01', expectedReturn: '2026-06-01', painLevel: 2, rtpStage: 3 },
  { id: 'inj4', athleteId: '9', athleteName: 'Carlos Mendez', bodyPart: 'Left Knee', type: 'Inflammation', severity: 'mild', status: 'monitoring', dateOccurred: '2026-05-22', expectedReturn: '2026-06-07', painLevel: 4, rtpStage: null },
];

// ─── Recovery programs ────────────────────────────────────────────────────────
// TODO: Query `rehab_programs` table (from physio schema)
export const mockRecoveryPrograms = [
  { id: 'rec1', athleteId: '2', athleteName: 'Sofia Reyes', title: 'Hamstring Rehabilitation Phase 2', type: 'Rehab', exercises: ['Nordic Curl', 'Nordic Walk', 'Single Leg Bridge'], sessionsPerWeek: 3, completionRate: 78, nextSession: '2026-05-29' },
  { id: 'rec2', athleteId: '4', athleteName: 'Alex Rivera', title: 'Shoulder Stability Protocol', type: 'Rehab', exercises: ['Rotator Cuff Band', 'Wall Slides', 'External Rotation'], sessionsPerWeek: 5, completionRate: 40, nextSession: '2026-05-28' },
  { id: 'rec3', athleteId: '6', athleteName: 'Emma Davis', title: 'Ankle RTP Stage 3', type: 'RTP', exercises: ['Calf Raise', 'Single Leg Balance', 'Agility Ladder'], sessionsPerWeek: 4, completionRate: 88, nextSession: '2026-05-28' },
  { id: 'rec4', athleteId: '9', athleteName: 'Carlos Mendez', title: 'Knee Load Management', type: 'Modified', exercises: ['Pool Running', 'Cycling', 'Quad Isometric'], sessionsPerWeek: 3, completionRate: 62, nextSession: '2026-05-30' },
];

// ─── Programs ─────────────────────────────────────────────────────────────────
// TODO: Query `workout_programs` table
export const mockPrograms = [
  { id: 'prog1', name: 'Pre-Season Strength Block A', weeks: 4, assignedAthletes: 10, type: 'strength', status: 'active', progress: 65, startDate: '2026-05-01', endDate: '2026-05-28' },
  { id: 'prog2', name: 'In-Season Maintenance', weeks: 8, assignedAthletes: 12, type: 'mixed', status: 'active', progress: 40, startDate: '2026-05-14', endDate: '2026-07-09' },
  { id: 'prog3', name: 'Speed Development', weeks: 3, assignedAthletes: 6, type: 'speed', status: 'draft', progress: 0, startDate: '2026-06-01', endDate: '2026-06-21' },
  { id: 'prog4', name: 'GK Conditioning', weeks: 4, assignedAthletes: 1, type: 'conditioning', status: 'paused', progress: 25, startDate: '2026-05-01', endDate: '2026-05-28' },
];

// ─── Staff / messages ─────────────────────────────────────────────────────────
export const mockMessages = [
  { id: 'm1', from: 'Head Coach', role: 'coach', message: 'Squad meeting tomorrow 08:00 before training. Attendance mandatory.', time: '30m ago', channel: 'Team' },
  { id: 'm2', from: 'Dr. Sarah Kim (Physio)', role: 'physio', message: 'Emma Davis cleared for full group training from Monday. Alex Rivera still restricted — no overhead movements.', time: '1h ago', channel: 'Staff' },
  { id: 'm3', from: 'Jake Torres (S&C)', role: 'strength_coach', message: 'Week 3 programs uploaded. Check athlete portals. Monday lifts moved to 07:30.', time: '2h ago', channel: 'Staff' },
  { id: 'm4', from: 'Marcus Johnson', role: 'athlete', message: 'Left knee felt tight during sprints today. Should I report to physio?', time: '3h ago', channel: 'DM' },
  { id: 'm5', from: 'Head Coach', role: 'coach', message: 'Match lineup submitted. Starters confirmed. Travel departs Friday 12:00.', time: '5h ago', channel: 'Team' },
];

// ─── Performance testing results ──────────────────────────────────────────────
// TODO: Query `performance_tests` table (from strength coach schema)
export const mockPerformanceTests = [
  { athleteId: '1', name: 'Marcus Johnson', squat1RM: 145, squat1RMChange: +5, vertJump: 68, vertJumpChange: +2, tenMSprint: 1.68, tenMSprintChange: -0.03 },
  { athleteId: '3', name: 'Kai Thompson', squat1RM: 165, squat1RMChange: +8, vertJump: 65, vertJumpChange: +1, tenMSprint: 1.72, tenMSprintChange: -0.01 },
  { athleteId: '5', name: 'Jordan Lee', squat1RM: 120, squat1RMChange: +3, vertJump: 62, vertJumpChange: +3, tenMSprint: 1.74, tenMSprintChange: -0.04 },
  { athleteId: '7', name: 'Tyler Nguyen', squat1RM: 155, squat1RMChange: +10, vertJump: 71, vertJumpChange: +4, tenMSprint: 1.65, tenMSprintChange: -0.05 },
  { athleteId: '8', name: 'Priya Patel', squat1RM: 110, squat1RMChange: +7, vertJump: 59, vertJumpChange: +2, tenMSprint: 1.79, tenMSprintChange: -0.02 },
];
