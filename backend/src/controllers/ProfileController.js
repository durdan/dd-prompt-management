const { ProfileService } = require('../services/ProfileService');
const { FileUploadService } = require('../services/FileUploadService');
const { VotingHistoryService } = require('../services/VotingHistoryService');

class ProfileController {
  constructor() {
    this.profileService = new ProfileService();
    this.fileService = new FileUploadService();
    this.votingService = new VotingHistoryService();
    
    this.upload = this.fileService.getMulterConfig().single('avatar');
  }

  async getProfile(req, res) {
    try {
      const { userId } = req.params;
      const profile = await this.profileService.getProfile(userId);
      
      res.json({ success: true, data: profile });
    } catch (error) {
      res.status(404).json({ success: false, error: error.message });
    }
  }

  async updateProfile(req, res) {
    try {
      const userId = req.user.id;
      const updates = req.body;
      
      const profile = await this.profileService.updateProfile(userId, updates);
      
      res.json({ success: true, data: profile });
    } catch (error) {
      res.status(400).json({ success: false, error: error.message });
    }
  }

  async uploadAvatar(req, res) {
    this.upload(req, res, async (err) => {
      if (err) {
        return res.status(400).json({ success: false, error: err.message });
      }

      try {
        const userId = req.user.id;
        const { buffer } = req.file;
        
        const avatarInfo = await this.fileService.processAvatar(buffer, userId);
        
        // Update profile with new avatar URL
        await this.profileService.updateProfile(userId, {
          avatarUrl: avatarInfo.url
        });
        
        res.json({ 
          success: true, 
          data: { avatarUrl: avatarInfo.url }
        });
      } catch (error) {
        res.status(500).json({ success: false, error: error.message });
      }
    });
  }

  async getVotingHistory(req, res) {
    try {
      const { userId } = req.params;
      const { page, limit, filter } = req.query;
      
      const history = await this.votingService.getVotingHistory(userId, {
        page: parseInt(page),
        limit: parseInt(limit),
        filter
      });
      
      res.json({ success: true, data: history });
    } catch (error) {
      res.status(400).json({ success: false, error: error.message });
    }
  }
}

module.exports = { ProfileController };