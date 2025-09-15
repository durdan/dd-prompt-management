import { DashboardData, TrendData, DistributionData, EngagementMetrics } from '../types/dashboard';

class DashboardService {
  private generateTrendData(): TrendData {
    const hours = Array.from({ length: 24 }, (_, i) => {
      const hour = new Date();
      hour.setHours(i, 0, 0, 0);
      return hour.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    });

    const promptCounts = hours.map(() => Math.floor(Math.random() * 100) + 20);
    const responseCounts = hours.map(() => Math.floor(Math.random() * 80) + 15);

    return {
      labels: hours,
      datasets: [
        {
          label: 'Prompts',
          data: promptCounts,
          borderColor: '#3b82f6',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          tension: 0.4,
        },
        {
          label: 'Responses',
          data: responseCounts,
          borderColor: '#10b981',
          backgroundColor: 'rgba(16, 185, 129, 0.1)',
          tension: 0.4,
        },
      ],
    };
  }

  private generateSourceDistribution(): DistributionData {
    const sources = ['Web App', 'Mobile App', 'API', 'CLI', 'Browser Extension'];
    const data = sources.map(() => Math.floor(Math.random() * 1000) + 100);
    
    return {
      labels: sources,
      datasets: [
        {
          data,
          backgroundColor: [
            '#3b82f6',
            '#10b981',
            '#f59e0b',
            '#ef4444',
            '#8b5cf6',
          ],
          borderColor: [
            '#2563eb',
            '#059669',
            '#d97706',
            '#dc2626',
            '#7c3aed',
          ],
          borderWidth: 2,
        },
      ],
    };
  }

  private generateEngagementMetrics(): EngagementMetrics {
    return {
      activeUsers: Math.floor(Math.random() * 1000) + 500,
      totalPrompts: Math.floor(Math.random() * 10000) + 5000,
      avgResponseTime: Math.floor(Math.random() * 500) + 200,
      successRate: Math.floor(Math.random() * 20) + 80,
    };
  }

  getDashboardData(): DashboardData {
    return {
      promptTrends: this.generateTrendData(),
      sourceDistribution: this.generateSourceDistribution(),
      engagement: this.generateEngagementMetrics(),
      lastUpdated: new Date(),
    };
  }

  subscribeToUpdates(callback: (data: DashboardData) => void): () => void {
    const interval = setInterval(() => {
      callback(this.getDashboardData());
    }, 5000); // Update every 5 seconds

    return () => clearInterval(interval);
  }
}

export const dashboardService = new DashboardService();