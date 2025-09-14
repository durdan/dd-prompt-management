const request = require('supertest');
const app = require('../../app');
const { validToken, expiredToken, invalidToken, createAuthHeader } = require('../setup');

describe('Authentication Middleware', () => {
  describe('Token Validation', () => {
    it('should accept valid JWT token', async () => {
      const response = await request(app)
        .get('/api/protected-route')
        .set(createAuthHeader(validToken))
        .expect(200);

      expect(response.body.user).toHaveProperty('userId', 1);
    });

    it('should reject missing authorization header', async () => {
      const response = await request(app)
        .get('/api/protected-route')
        .expect(401);

      expect(response.body.error).toBe('Authentication required');
    });

    it('should reject malformed authorization header', async () => {
      const response = await request(app)
        .get('/api/protected-route')
        .set({ Authorization: 'InvalidFormat' })
        .expect(401);

      expect(response.body.error).toBe('Invalid authorization format');
    });

    it('should reject invalid token', async () => {
      const response = await request(app)
        .get('/api/protected-route')
        .set(createAuthHeader(invalidToken))
        .expect(401);

      expect(response.body.error).toBe('Invalid token');
    });

    it('should reject expired token', async () => {
      const response = await request(app)
        .get('/api/protected-route')
        .set(createAuthHeader(expiredToken))
        .expect(401);

      expect(response.body.error).toBe('Token expired');
    });

    it('should handle missing Bearer prefix', async () => {
      const response = await request(app)
        .get('/api/protected-route')
        .set({ Authorization: validToken })
        .expect(401);

      expect(response.body.error).toBe('Invalid authorization format');
    });
  });

  describe('Token Extraction', () => {
    it('should extract user info from valid token', async () => {
      const response = await request(app)
        .get('/api/user/profile')
        .set(createAuthHeader(validToken))
        .expect(200);

      expect(response.body.user).toMatchObject({
        userId: 1,
        username: 'alice'
      });
    });

    it('should handle case-insensitive Bearer prefix', async () => {
      const response = await request(app)
        .get('/api/protected-route')
        .set({ Authorization: `bearer ${validToken}` })
        .expect(200);

      expect(response.body.user).toHaveProperty('userId');
    });
  });
});