export const glassmorphismClasses = 'backdrop-blur-md bg-white/10 border border-white/20';
export const shadowClasses = 'shadow-lg shadow-black/10';

export const getVoteButtonClasses = (
  isActive: boolean,
  voteType: 'up' | 'down'
): string => {
  const baseClasses = 'p-2 rounded-lg transition-all duration-200 hover:scale-110';
  const activeClasses = voteType === 'up' 
    ? 'bg-green-500/20 text-green-400 border-green-400/30' 
    : 'bg-red-500/20 text-red-400 border-red-400/30';
  const inactiveClasses = 'bg-white/5 text-gray-400 border-white/10 hover:bg-white/10';
  
  return `${baseClasses} border ${isActive ? activeClasses : inactiveClasses}`;
};

export const formatTimeAgo = (date: Date): string => {
  const now = new Date();
  const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
  
  if (diffInHours < 1) return 'Just now';
  if (diffInHours < 24) return `${diffInHours}h ago`;
  return `${Math.floor(diffInHours / 24)}d ago`;
};