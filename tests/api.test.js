const request = require('supertest');
const app = require('../server');
const promptService = require('../services/promptService');

describe('Prompt API', () => {
  beforeEach(async () => {
    // Reset votes before each test
    await promptService.resetVotes();
  });

  describe('GET /api/prompts/leaderboard', () => {
    it('should return top prompts sorted by score', async () => {
      const response = await request(app)
        .get('/api/prompts/leaderboard')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(3);
      expect(response.body.count).toBe(3);
      
      // Check sorting (highest score first)
      const scores = response.body.data.map(p => p.score);
      expect(scores).toEqual([23, 15, 8]);
    });

    it('should respect limit parameter', async () => {
      const response = await request(app)
        .get('/api/prompts/leaderboard?limit=2')
        .expect(200);

      expect(response.body.data).toHaveLength(2);
      expect(response.body.count).toBe(2);
    });

    it('should cap limit at 100', async () => {
      const response = await request(app)
        .get('/api/prompts/leaderboard?limit=200')
        .expect(200);

      // Should return all available (3) since we don't have 100+
      expect(response.body.data).toHaveLength(3);
    });
  });

  describe('POST /api/prompts/vote', () => {
    it('should successfully upvote a prompt', async () => {
      const response = await request(app)
        .post('/api/prompts/vote')
        .send({
          promptId: 'prompt1',
          vote: 1,
          userId: 'user123'
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.newScore).toBe(16); // 15 + 1
      expect(response.body.data.vote).toBe(1);
    });

    it('should successfully downvote a prompt', async () => {
      const response = await request(app)
        .post('/api/prompts/vote')
        .send({
          promptId: 'prompt2',
          vote: -1,
          userId: 'user456'
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.newScore).toBe(7); // 8 - 1
    });

    it('should reject invalid vote values', async () => {
      const response = await request(app)
        .post('/api/prompts/vote')
        .send({
          promptId: 'prompt1',
          vote: 2,
          userId: 'user123'
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Validation failed');
    });

    it('should reject missing promptId', async () => {
      const response = await request(app)
        .post('/api/prompts/vote')
        .send({
          vote: 1,
          userId: 'user123'
        })
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should return 404 for non-existent prompt', async () => {
      const response = await request(app)
        .post('/api/prompts/vote')
        .send({
          promptId: 'nonexistent',
          vote: 1,
          userId: 'user123'
        })
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Prompt not found');
    });

    it('should prevent duplicate votes from same user', async () => {
      // First vote
      await request(app)
        .post('/api/prompts/vote')
        .send({
          promptId: 'prompt1',
          vote: 1,
          userId: 'user123'
        })
        .expect(200);

      // Second vote from same user
      const response = await request(app)
        .post('/api/prompts/vote')
        .send({
          promptId: 'prompt1',
          vote: -1,
          userId: 'user123'
        })
        .expect(404);

      expect(response.body.error).toBe('User has already voted on this prompt');
    });

    it('should allow voting without userId', async () => {
      const response = await request(app)
        .post('/api/prompts/vote')
        .send({
          promptId: 'prompt1',
          vote: 1
        })
        .expect(200);

      expect(response.body.success).toBe(true);
    });
  });

  describe('Error handling', () => {
    it('should return 404 for unknown endpoints', async () => {
      const response = await request(app)
        .get('/api/unknown')
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Endpoint not found');
    });
  });
});