import { query } from '../config/database';
import { Session, SessionInterval } from '../types';

export class SessionModel {
  static async create(sessionData: {
    user_id: string;
    skill_id: string;
    start_time: Date;
    end_time: Date;
    intervals: SessionInterval[];
    notes?: string;
  }): Promise<Session> {
    const totalHours = this.calculateTotalHours(sessionData.intervals);
    const date = sessionData.start_time.toISOString().split('T')[0];
    
    const result = await query(
      `INSERT INTO sessions (id, user_id, skill_id, date, start_time, end_time, total_hours, notes, intervals, created_at, updated_at)
       VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW())
       RETURNING *`,
      [
        sessionData.user_id,
        sessionData.skill_id,
        date,
        sessionData.start_time,
        sessionData.end_time,
        totalHours,
        sessionData.notes || null,
        JSON.stringify(sessionData.intervals)
      ]
    );
    
    return result.rows[0];
  }

  static async findByUserId(
    userId: string,
    filters: {
      skill_id?: string;
      start_date?: string;
      end_date?: string;
      page?: number;
      limit?: number;
    } = {}
  ): Promise<{ sessions: Session[]; total: number }> {
    const { skill_id, start_date, end_date, page = 1, limit = 20 } = filters;
    const offset = (page - 1) * limit;
    
    let whereClause = 'WHERE s.user_id = $1';
    const params = [userId];
    let paramIndex = 2;
    
    if (skill_id) {
      whereClause += ` AND s.skill_id = $${paramIndex}`;
      params.push(skill_id);
      paramIndex++;
    }
    
    if (start_date) {
      whereClause += ` AND s.date >= $${paramIndex}`;
      params.push(start_date);
      paramIndex++;
    }
    
    if (end_date) {
      whereClause += ` AND s.date <= $${paramIndex}`;
      params.push(end_date);
      paramIndex++;
    }
    
    const [sessionsResult, countResult] = await Promise.all([
      query(
        `SELECT s.*, sk.name as skill_name 
         FROM sessions s 
         JOIN skills sk ON s.skill_id = sk.id 
         ${whereClause} 
         ORDER BY s.start_time DESC 
         LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
        [...params, limit, offset]
      ),
      query(
        `SELECT COUNT(*) FROM sessions s ${whereClause}`,
        params
      )
    ]);
    
    return {
      sessions: sessionsResult.rows,
      total: parseInt(countResult.rows[0].count)
    };
  }

  static async findById(id: string, userId: string): Promise<Session | null> {
    const result = await query(
      'SELECT * FROM sessions WHERE id = $1 AND user_id = $2',
      [id, userId]
    );
    
    return result.rows[0] || null;
  }

  static async updateNotes(id: string, userId: string, notes: string): Promise<Session> {
    const result = await query(
      `UPDATE sessions SET notes = $1, updated_at = NOW() 
       WHERE id = $2 AND user_id = $3 
       RETURNING *`,
      [notes, id, userId]
    );
    
    return result.rows[0];
  }

  private static calculateTotalHours(intervals: SessionInterval[]): number {
    const totalMs = intervals.reduce((sum, interval) => {
      return sum + (interval.end - interval.start);
    }, 0);
    
    return Math.round((totalMs / (1000 * 60 * 60)) * 100) / 100; // Round to 2 decimal places
  }
}