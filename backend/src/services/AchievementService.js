const { AchievementRepository } = require('../repositories/AchievementRepository');

class AchievementService {
  constructor() {
    this.achievementRepo = new AchievementRepository();
    this.achievements = this.defineAchievements();
  }

  defineAchievements() {
    return [
      {
        id: 'first_vote',
        name: 'First Vote',
        description: 'Cast your first vote',
        icon: '🗳️',
        condition: (stats) => stats.totalVotes >= 1
      },
      {
        id: 'active_voter',
        name: 'Active Voter',
        description: 'Cast 10 votes',
        icon: '📊',
        condition: (stats) => stats.totalVotes >= 10
      },
      {
        id: 'super_voter',
        name: 'Super Voter',
        description: 'Cast 100 votes',
        icon: '⭐',
        condition: (stats) => stats.totalVotes >= 100
      },
      {
        id: 'early_adopter',
        name: 'Early Adopter',
        description: 'Member for over 30 days',
        icon: '🌟',
        condition: (stats) => this.daysSinceMember(stats.memberSince) >= 30
      },
      {
        id: 'profile_complete',
        name: 'Profile Complete',
        description: 'Complete your profile with bio and avatar',
        icon: '✅',
        condition: (stats, profile) => profile.bio && profile.avatarUrl
      }
    ];
  }

  async getUserAchievements(userId) {
    return await this.achievementRepo.getUserAchievements(userId);
  }

  async checkAllAchievements(userId, stats, profile) {
    const earnedAchievements = [];
    const currentAchievements = await this.getUserAchievements(userId);
    const currentIds = new Set(currentAchievements.map(a => a.achievementId));

    for (const achievement of this.achievements) {
      if (!currentIds.has(achievement.id) && achievement.condition(stats, profile)) {
        await this.achievementRepo.awardAchievement(userId, achievement.id);
        earnedAchievements.push(achievement);
      }
    }

    return earnedAchievements;
  }

  async checkProfileAchievements(userId) {
    // Lightweight check for profile-specific achievements
    const profile = await this.profileRepo.findByUserId(userId);
    const stats = { memberSince: profile.createdAt };
    
    return await this.checkAllAchievements(userId, stats, profile);
  }

  daysSinceMember(memberSince) {
    return Math.floor((Date.now() - new Date(memberSince).getTime()) / (1000 * 60 * 60 * 24));
  }
}

module.exports = { AchievementService };