import { query } from '../config/database';
import { Entry } from '../types';

export class EntryModel {
  static async create(entryData: {
    user_id: string;
    skill_id: string;
    date: string;
    hours: number;
    notes?: string;
  }): Promise<Entry> {
    const result = await query(
      `INSERT INTO entries (id, user_id, skill_id, date, hours, notes, created_at, updated_at)
       VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, NOW(), NOW())
       RETURNING *`,
      [entryData.user_id, entryData.skill_id, entryData.date, entryData.hours, entryData.notes || null]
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
  ): Promise<{ entries: Entry[]; total: number }> {
    const { skill_id, start_date, end_date, page = 1, limit = 20 } = filters;
    const offset = (page - 1) * limit;
    
    let whereClause = 'WHERE e.user_id = $1';
    const params = [userId];
    let paramIndex = 2;
    
    if (skill_id) {
      whereClause += ` AND e.skill_id = $${paramIndex}`;
      params.push(skill_id);
      paramIndex++;
    }
    
    if (start_date) {
      whereClause += ` AND e.date >= $${paramIndex}`;
      params.push(start_date);
      paramIndex++;
    }
    
    if (end_date) {
      whereClause += ` AND e.date <= $${paramIndex}`;
      params.push(end_date);
      paramIndex++;
    }
    
    const [entriesResult, countResult] = await Promise.all([
      query(
        `SELECT e.*, s.name as skill_name 
         FROM entries e 
         JOIN skills s ON e.skill_id = s.id 
         ${whereClause} 
         ORDER BY e.date DESC, e.created_at DESC 
         LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
        [...params, limit, offset]
      ),
      query(
        `SELECT COUNT(*) FROM entries e ${whereClause}`,
        params
      )
    ]);
    
    return {
      entries: entriesResult.rows,
      total: parseInt(countResult.rows[0].count)
    };
  }

  static async findById(id: string, userId: string): Promise<Entry | null> {
    const result = await query(
      'SELECT * FROM entries WHERE id = $1 AND user_id = $2',
      [id, userId]
    );
    
    return result.rows[0] || null;
  }

  static async delete(id: string, userId: string): Promise<void> {
    await query(
      'DELETE FROM entries WHERE id = $1 AND user_id = $2',
      [id, userId]
    );
  }
}