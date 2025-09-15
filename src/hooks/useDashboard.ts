import { useState, useEffect } from 'react';
import { DashboardData } from '../types/dashboard';
import { dashboardService } from '../services/dashboardService';

export const useDashboard = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const initialData = dashboardService.getDashboardData();
        setData(initialData);
        setLoading(false);
      } catch (err) {
        setError('Failed to load dashboard data');
        setLoading(false);
      }
    };

    loadInitialData();

    const unsubscribe = dashboardService.subscribeToUpdates((newData) => {
      setData(newData);
    });

    return unsubscribe;
  }, []);

  return { data, loading, error };
};