class CategoryRepository {
  constructor(database) {
    this.db = database;
  }

  async findById(categoryId) {
    const query = 'SELECT * FROM categories WHERE id = ?';
    const result = await this.db.query(query, [categoryId]);
    return result[0] || null;
  }

  async getLeaderboard(categoryId, timeframe, limit) {
    const timeCondition = this.getTimeCondition(timeframe);
    const query = `
      SELECT u.id, u.username, u.avatar, 
             SUM(s.points) as total_points,
             COUNT(s.id) as activity_count,
             MAX(s.created_at) as last_activity
      FROM users u
      JOIN scores s ON u.id = s.user_id
      WHERE s.category_id = ? AND s.created_at >= ${timeCondition}
      GROUP BY u.id, u.username, u.avatar
      ORDER BY total_points DESC, activity_count DESC
      LIMIT ?
    `;
    
    return await this.db.query(query, [categoryId, limit]);
  }

  async getAllWithMetrics() {
    const query = `
      SELECT c.*, 
             COUNT(DISTINCT s.user_id) as daily_active,
             AVG(s.points) as avg_score,
             COUNT(s.id) as total_activities
      FROM categories c
      LEFT JOIN scores s ON c.id = s.category_id 
        AND s.created_at >= DATE_SUB(NOW(), INTERVAL 1 DAY)
      GROUP BY c.id
    `;
    
    const categories = await this.db.query(query);
    
    // Enhance with additional metrics
    return Promise.all(categories.map(async (category) => ({
      ...category,
      metrics: await this.getCategoryMetrics(category.id)
    })));
  }

  async getCategoryMetrics(categoryId) {
    const queries = {
      dailyActive: `
        SELECT COUNT(DISTINCT user_id) as count 
        FROM scores 
        WHERE category_id = ? AND created_at >= DATE_SUB(NOW(), INTERVAL 1 DAY)
      `,
      weeklyGrowth: `
        SELECT 
          (COUNT(CASE WHEN created_at >= DATE_SUB(NOW(), INTERVAL 1 WEEK) THEN 1 END) - 
           COUNT(CASE WHEN created_at >= DATE_SUB(NOW(), INTERVAL 2 WEEK) 
                      AND created_at < DATE_SUB(NOW(), INTERVAL 1 WEEK) THEN 1 END)) as growth
        FROM scores WHERE category_id = ?
      `,
      engagementRate: `
        SELECT AVG(engagement_score) as rate 
        FROM user_category_engagement 
        WHERE category_id = ?
      `,
      newUsers: `
        SELECT COUNT(DISTINCT user_id) as count 
        FROM scores 
        WHERE category_id = ? AND created_at >= DATE_SUB(NOW(), INTERVAL 1 WEEK)
        AND user_id NOT IN (
          SELECT DISTINCT user_id FROM scores 
          WHERE category_id = ? AND created_at < DATE_SUB(NOW(), INTERVAL 1 WEEK)
        )
      `
    };

    const results = await Promise.all([
      this.db.query(queries.dailyActive, [categoryId]),
      this.db.query(queries.weeklyGrowth, [categoryId]),
      this.db.query(queries.engagementRate, [categoryId]),
      this.db.query(queries.newUsers, [categoryId, categoryId])
    ]);

    return {
      dailyActive: results[0][0]?.count || 0,
      weeklyGrowth: results[1][0]?.growth || 0,
      engagementRate: results[2][0]?.rate || 0,
      newUsers: results[3][0]?.count || 0
    };
  }

  getTimeCondition(timeframe) {
    const timeMap = {
      '1d': 'DATE_SUB(NOW(), INTERVAL 1 DAY)',
      '7d': 'DATE_SUB(NOW(), INTERVAL 7 DAY)',
      '30d': 'DATE_SUB(NOW(), INTERVAL 30 DAY)',
      '90d': 'DATE_SUB(NOW(), INTERVAL 90 DAY)'
    };
    return timeMap[timeframe];
  }
}

module.exports = CategoryRepository;