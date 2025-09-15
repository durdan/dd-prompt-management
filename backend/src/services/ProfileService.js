const { ProfileRepository } = require('../repositories/ProfileRepository');
const { VotingHistoryService } = require('./VotingHistoryService');
const { AchievementService } = require('./AchievementService');

class ProfileService {
  constructor() {
    this.profileRepo = new ProfileRepository();
    this.votingService = new VotingHistoryService();
    this.achievementService = new AchievementService();
  }

  async getProfile(userId) {
    if (!userId) {
      throw new Error('User ID is required');
    }

    const profile = await this.profileRepo.findByUserId(userId);
    if (!profile) {
      throw new Error('Profile not found');
    }

    const [stats, achievements] = await Promise.all([
      this.calculateStats(userId),
      this.achievementService.getUserAchievements(userId)
    ]);

    return {
      ...profile,
      stats,
      achievements
    };
  }

  async updateProfile(userId, updates) {
    this.validateProfileUpdates(updates);
    
    const updatedProfile = await this.profileRepo.update(userId, {
      bio: updates.bio?.trim(),
      displayName: updates.displayName?.trim(),
      updatedAt: new Date()
    });

    // Check for new achievements after profile update
    await this.achievementService.checkProfileAchievements(userId);

    return updatedProfile;
  }

  async calculateStats(userId) {
    const [votingStats, engagementStats] = await Promise.all([
      this.votingService.getVotingStats(userId),
      this.getEngagementStats(userId)
    ]);

    return {
      ...votingStats,
      ...engagementStats,
      memberSince: await this.profileRepo.getMemberSince(userId)
    };
  }

  async getEngagementStats(userId) {
    return await this.profileRepo.getEngagementStats(userId);
  }

  validateProfileUpdates(updates) {
    if (updates.bio && updates.bio.length > 500) {
      throw new Error('Bio must be 500 characters or less');
    }
    
    if (updates.displayName && (updates.displayName.length < 2 || updates.displayName.length > 50)) {
      throw new Error('Display name must be between 2 and 50 characters');
    }
  }
}

module.exports = { ProfileService };