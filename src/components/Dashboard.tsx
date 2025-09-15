import React from 'react';
import { TrendChart } from './charts/TrendChart';
import { DistributionChart } from './charts/DistributionChart';
import { MetricCard } from './charts/MetricCard';
import { useDashboard } from '../hooks/useDashboard';
import './Dashboard.css';

export const Dashboard: React.FC = () => {
  const { data, loading, error } = useDashboard();

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-error">
        <p>Error: {error}</p>
        <button onClick={() => window.location.reload()}>Retry</button>
      </div>
    );
  }

  if (!data) return null;

  const formatNumber = (num: number) => num.toLocaleString();
  const formatTime = (ms: number) => `${ms}ms`;
  const formatPercentage = (num: number) => `${num}%`;

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Analytics Dashboard</h1>
        <p className="last-updated">
          Last updated: {data.lastUpdated.toLocaleTimeString()}
        </p>
      </header>

      <div className="dashboard-grid">
        {/* Metrics Row */}
        <div className="metrics-row">
          <MetricCard
            title="Active Users"
            value={formatNumber(data.engagement.activeUsers)}
            subtitle="Currently online"
            trend="up"
            icon="👥"
          />
          <MetricCard
            title="Total Prompts"
            value={formatNumber(data.engagement.totalPrompts)}
            subtitle="Today"
            trend="up"
            icon="💬"
          />
          <MetricCard
            title="Avg Response Time"
            value={formatTime(data.engagement.avgResponseTime)}
            subtitle="Last hour"
            trend="down"
            icon="⚡"
          />
          <MetricCard
            title="Success Rate"
            value={formatPercentage(data.engagement.successRate)}
            subtitle="Last 24h"
            trend="up"
            icon="✅"
          />
        </div>

        {/* Charts Row */}
        <div className="charts-row">
          <div className="chart-card trend-chart">
            <TrendChart
              data={data.promptTrends}
              title="Prompt Trends (24h)"
              height={350}
            />
          </div>
          <div className="chart-card distribution-chart">
            <DistributionChart
              data={data.sourceDistribution}
              title="Source Distribution"
              height={350}
            />
          </div>
        </div>
      </div>
    </div>
  );
};