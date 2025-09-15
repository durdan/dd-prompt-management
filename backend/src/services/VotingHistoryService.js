const { VotingRepository } = require('../repositories/VotingRepository');

class VotingHistoryService {
  constructor() {
    this.votingRepo = new VotingRepository();
  }

  async getVotingHistory(userId, options = {}) {
    const { page = 1, limit = 20, filter = 'all' } = options;
    
    if (page < 1 || limit < 1 || limit > 100) {
      throw new Error('Invalid pagination parameters');
    }

    const offset = (page - 1) * limit;
    
    const [votes, total] = await Promise.all([
      this.votingRepo.getUserVotes(userId, { offset, limit, filter }),
      this.votingRepo.getUserVoteCount(userId, filter)
    ]);

    return {
      votes: votes.map(this.formatVoteHistory),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  async getVotingStats(userId) {
    const stats = await this.votingRepo.getVotingStats(userId);
    
    return {
      totalVotes: stats.totalVotes || 0,
      votesThisMonth: stats.votesThisMonth || 0,
      votingStreak: stats.votingStreak || 0,
      favoriteCategory: stats.favoriteCategory || 'None',
      accuracyRate: this.calculateAccuracyRate(stats)
    };
  }

  formatVoteHistory(vote) {
    return {
      id: vote.id,
      pollTitle: vote.pollTitle,
      option: vote.optionText,
      votedAt: vote.votedAt,
      category: vote.category,
      isWinning: vote.isWinning
    };
  }

  calculateAccuracyRate(stats) {
    if (!stats.totalVotes) return 0;
    return Math.round((stats.winningVotes / stats.totalVotes) * 100);
  }
}

module.exports = { VotingHistoryService };