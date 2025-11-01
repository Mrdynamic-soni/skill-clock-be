import { query, getClient } from '../config/database';
import { Skill } from '../types';

export class SkillModel {
  static async create(skillData: {
    user_id: string;
    name: string;
    priority: 'low' | 'medium' | 'high';
  }): Promise<Skill> {
    const result = await query(
      `INSERT INTO skills (id, user_id, name, priority, created_at, updated_at)
       VALUES (gen_random_uuid(), $1, $2, $3, NOW(), NOW())
       RETURNING *`,
      [skillData.user_id, skillData.name, skillData.priority]
    );
    
    return result.rows[0];
  }

  static async findByUserId(userId: string, page: number = 1, limit: number = 20): Promise<{
    skills: Skill[];
    total: number;
  }> {
    const offset = (page - 1) * limit;
    
    const [skillsResult, countResult] = await Promise.all([
      query(
        'SELECT * FROM skills WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3',
        [userId, limit, offset]
      ),
      query(
        'SELECT COUNT(*) FROM skills WHERE user_id = $1',
        [userId]
      )
    ]);
    
    return {
      skills: skillsResult.rows,
      total: parseInt(countResult.rows[0].count)
    };
  }

  static async findById(id: string, userId: string): Promise<Skill | null> {
    const result = await query(
      'SELECT * FROM skills WHERE id = $1 AND user_id = $2',
      [id, userId]
    );
    
    return result.rows[0] || null;
  }

  static async update(id: string, userId: string, updates: Partial<Skill>): Promise<Skill> {
    const fields = Object.keys(updates).filter(key => !['id', 'user_id', 'created_at'].includes(key));
    const values = fields.map(field => updates[field as keyof Skill]);
    const setClause = fields.map((field, index) => `${field} = $${index + 3}`).join(', ');
    
    const result = await query(
      `UPDATE skills SET ${setClause}, updated_at = NOW() 
       WHERE id = $1 AND user_id = $2 
       RETURNING *`,
      [id, userId, ...values]
    );
    
    return result.rows[0];
  }

  static async delete(id: string, userId: string): Promise<void> {
    const client = await getClient();
    
    try {
      await client.query('BEGIN');
      
      // Delete related records first
      await client.query('DELETE FROM entries WHERE skill_id = $1 AND user_id = $2', [id, userId]);
      await client.query('DELETE FROM sessions WHERE skill_id = $1 AND user_id = $2', [id, userId]);
      await client.query('DELETE FROM goals WHERE skill_id = $1 AND user_id = $2', [id, userId]);
      
      // Delete the skill
      await client.query('DELETE FROM skills WHERE id = $1 AND user_id = $2', [id, userId]);
      
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  static async checkNameExists(name: string, userId: string, excludeId?: string): Promise<boolean> {
    let queryText = 'SELECT id FROM skills WHERE LOWER(name) = LOWER($1) AND user_id = $2';
    const params = [name, userId];
    
    if (excludeId) {
      queryText += ' AND id != $3';
      params.push(excludeId);
    }
    
    const result = await query(queryText, params);
    return result.rows.length > 0;
  }
}