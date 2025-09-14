const request = require('supertest');
const app = require('../../app');
const { mockDb, validToken, createAuthHeader, resetMockDb } = require('../setup');

describe('Voting Routes', () => {
  beforeEach(() => {
    resetMockDb();
  });

  describe('POST /api/votes', () => {
    const validVoteData = {
      itemId: 2,
      value: 1
    };

    it('should create a new vote with valid auth', async () => {
      const response = await request(app)
        .post('/api/votes')
        .set(createAuthHeader(validToken))
        .send(validVoteData)
        .expect(201);

      expect(response.body.data).toMatchObject({
        userId: 1,
        itemId: 2,
        value: 1
      });
      expect(response.body.data).toHaveProperty('id');
    });

    it('should require authentication', async () => {
      const response = await request(app)
        .post('/api/votes')
        .send(validVoteData)
        .expect(401);

      expect(response.body.error).toBe('Authentication required');
    });

    it('should validate vote data', async () => {
      const invalidData = { itemId: 'invalid', value: 2 };
      
      const response = await request(app)
        .post('/api/votes')
        .set(createAuthHeader(validToken))
        .send(invalidData)
        .expect(400);

      expect(response.body.error).toContain('Invalid vote data');
    });

    it('should reject missing required fields', async () => {
      const incompleteData = { itemId: 1 };
      
      const response = await request(app)
        .post('/api/votes')
        .set(createAuthHeader(validToken))
        .send(incompleteData)
        .expect(400);

      expect(response.body.error).toContain('Missing required fields');
    });

    it('should prevent duplicate votes', async () => {
      const duplicateVote = { itemId: 1, value: 1 };
      
      const response = await request(app)
        .post('/api/votes')
        .set(createAuthHeader(validToken))
        .send(duplicateVote)
        .expect(409);

      expect(response.body.error).toBe('Vote already exists for this item');
    });

    it('should validate vote value range', async () => {
      const invalidValue = { itemId: 2, value: 5 };
      
      const response = await request(app)
        .post('/api/votes')
        .set(createAuthHeader(validToken))
        .send(invalidValue)
        .expect(400);

      expect(response.body.error).toContain('Vote value must be -1 or 1');
    });
  });

  describe('PUT /api/votes/:id', () => {
    it('should update existing vote', async () => {
      const updateData = { value: -1 };
      
      const response = await request(app)
        .put('/api/votes/1')
        .set(createAuthHeader(validToken))
        .send(updateData)
        .expect(200);

      expect(response.body.data.value).toBe(-1);
    });

    it('should only allow vote owner to update', async () => {
      const updateData = { value: -1 };
      
      const response = await request(app)
        .put('/api/votes/2') // Vote belongs to user 2
        .set(createAuthHeader(validToken)) // Token for user 1
        .send(updateData)
        .expect(403);

      expect(response.body.error).toBe('Not authorized to update this vote');
    });

    it('should return 404 for non-existent vote', async () => {
      const updateData = { value: -1 };
      
      const response = await request(app)
        .put('/api/votes/999')
        .set(createAuthHeader(validToken))
        .send(updateData)
        .expect(404);

      expect(response.body.error).toBe('Vote not found');
    });
  });

  describe('DELETE /api/votes/:id', () => {
    it('should delete existing vote', async () => {
      const response = await request(app)
        .delete('/api/votes/1')
        .set(createAuthHeader(validToken))
        .expect(204);

      expect(response.body).toEqual({});
    });

    it('should only allow vote owner to delete', async () => {
      const response = await request(app)
        .delete('/api/votes/2')
        .set(createAuthHeader(validToken))
        .expect(403);

      expect(response.body.error).toBe('Not authorized to delete this vote');
    });
  });

  describe('GET /api/votes/user/:userId', () => {
    it('should return user votes', async () => {
      const response = await request(app)
        .get('/api/votes/user/1')
        .set(createAuthHeader(validToken))
        .expect(200);

      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].userId).toBe(1);
    });

    it('should only allow users to view their own votes', async () => {
      const response = await request(app)
        .get('/api/votes/user/2')
        .set(createAuthHeader(validToken))
        .expect(403);

      expect(response.body.error).toBe('Not authorized to view these votes');
    });
  });
});