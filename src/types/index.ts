export interface User {
  id: string;
  email: string;
  password_hash?: string;
  name: string;
  profession?: string;
  company?: string;
  location?: string;
  bio?: string;
  created_at: Date;
  updated_at: Date;
}

export interface Skill {
  id: string;
  user_id: string;
  name: string;
  priority: 'low' | 'medium' | 'high';
  created_at: Date;
  updated_at: Date;
}

export interface Entry {
  id: string;
  user_id: string;
  skill_id: string;
  date: string;
  hours: number;
  notes?: string;
  created_at: Date;
  updated_at: Date;
}

export interface Session {
  id: string;
  user_id: string;
  skill_id: string;
  date: string;
  start_time: Date;
  end_time: Date;
  total_hours: number;
  notes?: string;
  intervals: SessionInterval[];
  created_at: Date;
  updated_at: Date;
}

export interface SessionInterval {
  start: number;
  end: number;
}

export interface Goal {
  id: string;
  user_id: string;
  skill_id: string;
  title: string;
  description?: string;
  target_hours: number;
  daily_target: number;
  deadline: string;
  completed: boolean;
  completion_note?: string;
  created_at: Date;
  updated_at: Date;
}

export interface DailyTask {
  id: string;
  user_id: string;
  title: string;
  description?: string;
  completed: boolean;
  completed_at?: Date;
  date: string;
  created_at: Date;
  updated_at: Date;
}

export interface JwtPayload {
  userId: string;
  email: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  code?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
  };
}

export interface PaginationQuery {
  page?: number;
  limit?: number;
}

export interface DateRangeQuery {
  start_date?: string;
  end_date?: string;
}

export interface SkillsQuery extends PaginationQuery {}

export interface EntriesQuery extends PaginationQuery, DateRangeQuery {
  skill_id?: string;
}

export interface SessionsQuery extends PaginationQuery, DateRangeQuery {
  skill_id?: string;
}

export interface TasksQuery {
  date?: string;
}

export interface AnalyticsQuery extends DateRangeQuery {}