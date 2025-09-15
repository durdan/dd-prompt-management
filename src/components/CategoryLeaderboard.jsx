import React, { useState, useEffect } from 'react';
import { Trophy, Medal, Award, Clock } from 'lucide-react';

const CategoryLeaderboard = ({ categoryId, title }) => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [timeframe, setTimeframe] = useState('7d');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchLeaderboard();
  }, [categoryId, timeframe]);

  const fetchLeaderboard = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/categories/${categoryId}/leaderboard?timeframe=${timeframe}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch leaderboard');
      }
      
      const data = await response.json();
      setLeaderboard(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getRankIcon = (rank) => {
    switch (rank) {
      case 1: return <Trophy className="w-5 h-5 text-yellow-500" />;
      case 2: return <Medal className="w-5 h-5 text-gray-400" />;
      case 3: return <Award className="w-5 h-5 text-amber-600" />;
      default: return <span className="w-5 h-5 flex items-center justify-center text-sm font-bold">{rank}</span>;
    }
  };

  const timeframeOptions = [
    { value: '1d', label: 'Today' },
    { value: '7d', label: 'This Week' },
    { value: '30d', label: 'This Month' },
    { value: '90d', label: 'Last 3 Months' }
  ];

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 rounded w-1/3"></div>
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                <div className="h-3 bg-gray-200 rounded w-1/4"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="text-red-600 text-center">
          <p>Error loading leaderboard: {error}</p>
          <button 
            onClick={fetchLeaderboard}
            className="mt-2 px-4 py-2 bg-red-100 text-red-700 rounded hover:bg-red-200"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold text-gray-800">{title} Leaderboard</h3>
        <select 
          value={timeframe} 
          onChange={(e) => setTimeframe(e.target.value)}
          className="px-3 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {timeframeOptions.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-3">
        {leaderboard.map((user, index) => (
          <div 
            key={user.id} 
            className={`flex items-center p-3 rounded-lg transition-colors ${
              index < 3 ? 'bg-gradient-to-r from-blue-50 to-purple-50' : 'bg-gray-50'
            }`}
          >
            <div className="flex items-center justify-center w-8 mr-4">
              {getRankIcon(index + 1)}
            </div>
            
            <img 
              src={user.avatar || '/default-avatar.png'} 
              alt={user.username}
              className="w-10 h-10 rounded-full mr-4"
            />
            
            <div className="flex-1">
              <div className="font-semibold text-gray-800">{user.username}</div>
              <div className="text-sm text-gray-600 flex items-center">
                <Clock className="w-3 h-3 mr-1" />
                {user.activity_count} activities
              </div>
            </div>
            
            <div className="text-right">
              <div className="font-bold text-lg text-blue-600">
                {user.total_points.toLocaleString()}
              </div>
              <div className="text-xs text-gray-500">points</div>
            </div>
          </div>
        ))}
      </div>

      {leaderboard.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <Trophy className="w-12 h-12 mx-auto mb-4 text-gray-300" />
          <p>No activity in this category yet.</p>
          <p className="text-sm">Be the first to compete!</p>
        </div>
      )}
    </div>
  );
};

export default CategoryLeaderboard;