const request = require('supertest');
const app = require('../../app'); // Assuming Express app
const { mockDb, resetMockDb } = require('../setup');

describe('Leaderboard Routes', () => {
  beforeEach(() => {
    resetMockDb();
  });

  describe('GET /api/leaderboard', () => {
    it('should return leaderboard with default pagination', async () => {
      const response = await request(app)
        .get('/api/leaderboard')
        .expect(200);

      expect(response.body).toHaveProperty('data');
      expect(response.body).toHaveProperty('pagination');
      expect(response.body.data).toHaveLength(3);
      expect(response.body.data[0]).toHaveProperty('rank', 1);
      expect(response.body.pagination).toMatchObject({
        page: 1,
        limit: 10,
        total: 3
      });
    });

    it('should handle pagination parameters', async () => {
      const response = await request(app)
        .get('/api/leaderboard?page=1&limit=2')
        .expect(200);

      expect(response.body.data).toHaveLength(2);
      expect(response.body.pagination.limit).toBe(2);
    });

    it('should validate pagination parameters', async () => {
      const response = await request(app)
        .get('/api/leaderboard?page=-1&limit=0')
        .expect(400);

      expect(response.body.error).toContain('Invalid pagination parameters');
    });

    it('should handle empty leaderboard', async () => {
      mockDb.leaderboard = [];
      
      const response = await request(app)
        .get('/api/leaderboard')
        .expect(200);

      expect(response.body.data).toHaveLength(0);
      expect(response.body.pagination.total).toBe(0);
    });

    it('should filter by score range', async () => {
      const response = await request(app)
        .get('/api/leaderboard?minScore=85&maxScore=95')
        .expect(200);

      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].name).toBe('Bob');
    });

    it('should handle invalid filter parameters', async () => {
      const response = await request(app)
        .get('/api/leaderboard?minScore=invalid')
        .expect(400);

      expect(response.body.error).toContain('Invalid score filter');
    });
  });

  describe('GET /api/leaderboard/:id', () => {
    it('should return specific leaderboard entry', async () => {
      const response = await request(app)
        .get('/api/leaderboard/1')
        .expect(200);

      expect(response.body.data).toMatchObject({
        id: 1,
        name: 'Alice',
        score: 100,
        rank: 1
      });
    });

    it('should return 404 for non-existent entry', async () => {
      const response = await request(app)
        .get('/api/leaderboard/999')
        .expect(404);

      expect(response.body.error).toBe('Leaderboard entry not found');
    });

    it('should validate ID parameter', async () => {
      const response = await request(app)
        .get('/api/leaderboard/invalid')
        .expect(400);

      expect(response.body.error).toContain('Invalid ID parameter');
    });
  });
});