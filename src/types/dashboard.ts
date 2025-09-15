export interface ChartDataPoint {
  label: string;
  value: number;
  timestamp?: Date;
}

export interface TrendData {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    borderColor: string;
    backgroundColor: string;
    tension: number;
  }[];
}

export interface DistributionData {
  labels: string[];
  datasets: {
    data: number[];
    backgroundColor: string[];
    borderColor: string[];
    borderWidth: number;
  }[];
}

export interface EngagementMetrics {
  activeUsers: number;
  totalPrompts: number;
  avgResponseTime: number;
  successRate: number;
}

export interface DashboardData {
  promptTrends: TrendData;
  sourceDistribution: DistributionData;
  engagement: EngagementMetrics;
  lastUpdated: Date;
}