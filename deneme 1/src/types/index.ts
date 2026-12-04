export interface Task {
  id: string;
  title: string;
  completed: boolean;
  createdAt: number;
}

export type RankTier = 'Çaylak' | 'Odakçı' | 'Bilgin' | 'Usta' | 'Efsane';

export interface UserProfile {
  id: string;
  username: string;
  created_at: string;
}

export interface StudyStats {
  daily_minutes: number;
  weekly_minutes: number;
  total_minutes: number;
  weekly_rank: number | null;
  rank_tier: RankTier;
}

export interface LeaderboardEntry {
  rank: number;
  user_id: string;
  username: string;
  weekly_minutes: number;
  total_minutes: number;
  rank_tier: RankTier;
}
