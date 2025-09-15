import React from 'react';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import { DistributionData } from '../../types/dashboard';

ChartJS.register(ArcElement, Tooltip, Legend);

interface DistributionChartProps {
  data: DistributionData;
  title: string;
  height?: number;
}

export const DistributionChart: React.FC<DistributionChartProps> = ({ 
  data, 
  title, 
  height = 300 
}) => {
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right' as const,
      },
      title: {
        display: true,
        text: title,
        font: {
          size: 16,
          weight: 'bold' as const,
        },
      },
    },
  };

  return (
    <div className="chart-container" style={{ height }}>
      <Doughnut data={data} options={options} />
    </div>
  );
};