import { query } from '../config/database';
import { DailyTask } from '../types';

export class DailyTaskModel {
  static async create(taskData: {
    user_id: string;
    title: string;
    description?: string;
    date: string;
  }): Promise<DailyTask> {
    const result = await query(
      `INSERT INTO daily_tasks (id, user_id, title, description, completed, date, created_at, updated_at)
       VALUES (gen_random_uuid(), $1, $2, $3, false, $4, NOW(), NOW())
       RETURNING *`,
      [taskData.user_id, taskData.title, taskData.description || null, taskData.date]
    );
    
    return result.rows[0];
  }

  static async findByUserAndDate(userId: string, date: string): Promise<DailyTask[]> {
    const result = await query(
      'SELECT * FROM daily_tasks WHERE user_id = $1 AND date = $2 ORDER BY created_at ASC',
      [userId, date]
    );
    
    return result.rows;
  }

  static async findById(id: string, userId: string): Promise<DailyTask | null> {
    const result = await query(
      'SELECT * FROM daily_tasks WHERE id = $1 AND user_id = $2',
      [id, userId]
    );
    
    return result.rows[0] || null;
  }

  static async update(id: string, userId: string, updates: Partial<DailyTask>): Promise<DailyTask> {
    const fields = Object.keys(updates).filter(key => !['id', 'user_id', 'created_at'].includes(key));
    const values = fields.map(field => {
      if (field === 'completed' && updates[field as keyof DailyTask]) {
        return updates[field as keyof DailyTask];
      }
      return updates[field as keyof DailyTask];
    });
    
    let setClause = fields.map((field, index) => `${field} = $${index + 3}`).join(', ');
    
    // Handle completed_at timestamp
    if (updates.completed !== undefined) {
      if (updates.completed) {
        setClause += setClause ? ', completed_at = NOW()' : 'completed_at = NOW()';
      } else {
        setClause += setClause ? ', completed_at = NULL' : 'completed_at = NULL';
      }
    }
    
    const result = await query(
      `UPDATE daily_tasks SET ${setClause}, updated_at = NOW() 
       WHERE id = $1 AND user_id = $2 
       RETURNING *`,
      [id, userId, ...values]
    );
    
    return result.rows[0];
  }

  static async delete(id: string, userId: string): Promise<void> {
    await query(
      'DELETE FROM daily_tasks WHERE id = $1 AND user_id = $2',
      [id, userId]
    );
  }
}