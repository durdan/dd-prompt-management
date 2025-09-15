class CategoryService {
  constructor(categoryRepository, analyticsService) {
    this.categoryRepository = categoryRepository;
    this.analyticsService = analyticsService;
  }

  async getCategoryLeaderboard(categoryId, timeframe = '7d', limit = 10) {
    this.validateCategoryId(categoryId);
    this.validateTimeframe(timeframe);
    
    const category = await this.categoryRepository.findById(categoryId);
    if (!category) {
      throw new Error(`Category ${categoryId} not found`);
    }

    return await this.categoryRepository.getLeaderboard(categoryId, timeframe, limit);
  }

  async getTrendingCategories(limit = 5) {
    const categories = await this.categoryRepository.getAllWithMetrics();
    return this.calculateTrendingScore(categories).slice(0, limit);
  }

  async getCategoryAnalytics(categoryId, timeframe = '30d') {
    this.validateCategoryId(categoryId);
    
    const metrics = await this.analyticsService.getCategoryMetrics(categoryId, timeframe);
    const trends = await this.analyticsService.getTrendData(categoryId, timeframe);
    
    return {
      categoryId,
      timeframe,
      metrics,
      trends,
      generatedAt: new Date().toISOString()
    };
  }

  calculateTrendingScore(categories) {
    return categories
      .map(category => ({
        ...category,
        trendingScore: this.computeTrendScore(category.metrics)
      }))
      .sort((a, b) => b.trendingScore - a.trendingScore);
  }

  computeTrendScore(metrics) {
    const { dailyActive, weeklyGrowth, engagementRate, newUsers } = metrics;
    return (dailyActive * 0.4) + (weeklyGrowth * 0.3) + (engagementRate * 0.2) + (newUsers * 0.1);
  }

  validateCategoryId(categoryId) {
    if (!categoryId || typeof categoryId !== 'string') {
      throw new Error('Valid category ID is required');
    }
  }

  validateTimeframe(timeframe) {
    const validTimeframes = ['1d', '7d', '30d', '90d'];
    if (!validTimeframes.includes(timeframe)) {
      throw new Error(`Invalid timeframe. Must be one of: ${validTimeframes.join(', ')}`);
    }
  }
}

module.exports = CategoryService;