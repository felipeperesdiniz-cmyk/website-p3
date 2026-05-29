export type UserRole = 'coach' | 'athlete' | 'trainer' | 'strength_coach' | 'physio';

export interface Profile {
  id: string;
  full_name: string;
  role: UserRole;
  avatar_url?: string;
  created_at: string;
  position?: string;
  height_cm?: number;
  weight_kg?: number;
  jersey_number?: number;
  onboarding_completed?: boolean;
}

export interface Team {
  id: string;
  name: string;
  sport: string;
  coach_id: string;
  invite_code: string;
  season_year?: number;
  season_mode?: 'pre-season' | 'in-season' | 'off-season';
  created_at: string;
}

export interface TeamMember {
  id: string;
  team_id: string;
  user_id: string;
  role: UserRole;
  position?: string;
  jersey_number?: number;
  joined_at: string;
  profile?: Profile;
}

export interface AthleteProfile {
  id: string;
  user_id: string;
  team_id?: string;
  position?: string;
  height_cm?: number;
  weight_kg?: number;
  body_composition?: number;
  vo2_max?: number;
  date_of_birth?: string;
  wearable_device?: string;
}

export interface WellnessCheckin {
  id: string;
  user_id: string;
  team_id?: string;
  checkin_date: string;
  sleep_hours: number;
  fatigue: number;
  soreness: number;
  hydration: number;
  nutrition: number;
  mood: number;
  has_pain: boolean;
  pain_note?: string;
  readiness_score?: number;
  created_at: string;
  profile?: Profile;
}

export type ExerciseCategory =
  | 'strength' | 'power' | 'speed' | 'conditioning'
  | 'mobility' | 'stability' | 'recovery' | 'tactical';

export interface Exercise {
  id: string;
  name: string;
  category: ExerciseCategory;
  muscle_groups?: string[];
  equipment?: string[];
  difficulty?: 'beginner' | 'intermediate' | 'advanced';
  description?: string;
  video_url?: string;
  default_sets: number;
  default_reps: number;
  default_rest_sec: number;
  is_global: boolean;
}

export type MatchDayTag = 'MD-5' | 'MD-4' | 'MD-3' | 'MD-2' | 'MD-1' | 'MD' | 'MD+1' | 'MD+2';
export type SessionType = 'strength' | 'conditioning' | 'speed' | 'recovery' | 'tactical' | 'mixed';

export interface Workout {
  id: string;
  team_id?: string;
  created_by: string;
  title: string;
  description?: string;
  match_day_tag?: MatchDayTag;
  session_type: SessionType;
  estimated_duration_min: number;
  is_template: boolean;
  created_at: string;
  exercises?: WorkoutExercise[];
}

export interface WorkoutExercise {
  id: string;
  workout_id: string;
  exercise_id: string;
  order_index: number;
  sets: number;
  reps?: number;
  duration_sec?: number;
  rest_sec: number;
  load_kg?: number;
  load_notes?: string;
  notes?: string;
  exercise?: Exercise;
}

export interface WorkoutLog {
  id: string;
  workout_id?: string;
  user_id: string;
  team_id?: string;
  logged_date: string;
  session_rpe?: number;
  duration_min?: number;
  notes?: string;
  completed: boolean;
  created_at: string;
}

export type InjuryStatus = 'active' | 'monitoring' | 'resolved';
export type AvailabilityStatus = 'available' | 'modified' | 'unavailable' | 'rtp';

export interface Injury {
  id: string;
  user_id: string;
  team_id: string;
  reported_by: string;
  body_part: string;
  injury_type: string;
  severity: 'mild' | 'moderate' | 'severe';
  status: InjuryStatus;
  date_occurred: string;
  expected_return?: string;
  actual_return?: string;
  notes?: string;
  created_at: string;
}

export interface AthleteAvailabilityStatus {
  athlete_id: string;
  athlete_name: string;
  status: AvailabilityStatus;
  active_injuries: number;
  pain_trend: 'improving' | 'stable' | 'worsening';
  missed_rehab_sessions: number;
  has_red_flag: boolean;
  restrictions: string[];
}

export interface MockAthlete {
  id: string;
  name: string;
  position: string;
  avatar?: string;
  readiness: number;
  status: AvailabilityStatus;
  wellness?: {
    sleep: number;
    fatigue: number;
    soreness: number;
    mood: number;
  };
  load?: {
    thisWeek: number;
    lastWeek: number;
    acwr: number;
  };
  activeInjury?: string;
  jerseyNumber?: number;
}

export interface MockCalendarEvent {
  id: string;
  title: string;
  date: string;
  type: 'match' | 'training' | 'lift' | 'recovery' | 'off' | 'staff';
  matchDayTag?: MatchDayTag;
  time?: string;
  location?: string;
  assignedTo?: string[];
}

export interface MockNotification {
  id: string;
  type: 'workout' | 'checkin' | 'recovery' | 'alert' | 'update' | 'match';
  title: string;
  message: string;
  time: string;
  read: boolean;
  urgent?: boolean;
}
