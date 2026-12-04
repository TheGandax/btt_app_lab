import { supabase } from '../lib/supabase';
import { LeaderboardEntry, RankTier, StudyStats } from '../types';

export function formatStudyDuration(totalMinutes: number): string {
  const safe = Math.max(0, Math.floor(totalMinutes));
  const hours = Math.floor(safe / 60);
  const minutes = safe % 60;

  if (hours > 0) {
    return minutes > 0 ? `${hours} sa ${minutes} dk` : `${hours} sa`;
  }
  return `${minutes} dk`;
}

export async function recordStudySession(
  durationMinutes: number
): Promise<{ error: string | null }> {
  const cleanMinutes = Math.floor(durationMinutes);
  if (cleanMinutes <= 0) {
    return { error: 'Kaydedilecek süre en az 1 dakika olmalıdır.' };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Oturum bulunamadı.' };
  }

  const { error } = await supabase.from('study_sessions').insert({
    user_id: user.id,
    duration_minutes: cleanMinutes,
  });

  if (error) {
    return { error: error.message };
  }

  return { error: null };
}

export async function fetchMyStudyStats(): Promise<{
  data: StudyStats | null;
  error: string | null;
}> {
  const { data, error } = await supabase.rpc('get_my_study_stats_min');

  if (error) {
    return { data: null, error: error.message };
  }

  const row = Array.isArray(data) ? data[0] : data;
  if (!row) {
    return {
      data: {
        daily_minutes: 0,
        weekly_minutes: 0,
        total_minutes: 0,
        weekly_rank: null,
        rank_tier: 'Çaylak',
      },
      error: null,
    };
  }

  return {
    data: {
      daily_minutes: Number(row.daily_minutes ?? 0),
      weekly_minutes: Number(row.weekly_minutes ?? 0),
      total_minutes: Number(row.total_minutes ?? 0),
      weekly_rank: row.weekly_rank !== null ? Number(row.weekly_rank) : null,
      rank_tier: (row.rank_tier ?? 'Çaylak') as RankTier,
    },
    error: null,
  };
}

export async function fetchWeeklyTop10(): Promise<{
  data: LeaderboardEntry[];
  error: string | null;
}> {
  const { data, error } = await supabase.rpc('get_weekly_top_10_min');

  if (error) {
    return { data: [], error: error.message };
  }

  const rows = (Array.isArray(data) ? data : []).map((row) => ({
    rank: Number(row.rank),
    user_id: String(row.user_id),
    username: String(row.username),
    weekly_minutes: Number(row.weekly_minutes ?? 0),
    total_minutes: Number(row.total_minutes ?? 0),
    rank_tier: (row.rank_tier ?? 'Çaylak') as RankTier,
  }));

  return { data: rows, error: null };
}
