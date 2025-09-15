const request = require('supertest');
const express = require('express');
const RateLimitMiddleware = require('../middleware/rateLimitMiddleware');

describe('RateLimitMiddleware', () => {
  let app;
  let rateLimitMiddleware;

  beforeEach(() => {
    app = express();
    rateLimitMiddleware = new RateLimitMiddleware();
    
    app.use(rateLimitMiddleware.middleware());
    
    // Mock auth middleware
    app.use((req, res, next) => {
      if (req.headers.authorization === 'Bearer valid-token') {
        req.user = { id: 'user123' };
      }
      next();
    });
    
    app.get('/test', (req, res) => {
      res.json({ success: true });
    });
  });

  afterEach(() => {
    rateLimitMiddleware.destroy();
  });

  test('should allow requests within limit', async () => {
    const response = await request(app)
      .get('/test')
      .expect(200);
    
    expect(response.headers['x-ratelimit-limit']).toBeDefined();
    expect(response.headers['x-ratelimit-remaining']).toBeDefined();
  });

  test('should apply different limits for authenticated users', async () => {
    const anonResponse = await request(app)
      .get('/test')
      .expect(200);
    
    const authResponse = await request(app)
      .get('/test')
      .set('Authorization', 'Bearer valid-token')
      .expect(200);
    
    expect(parseInt(anonResponse.headers['x-ratelimit-limit'])).toBeLessThan(
      parseInt(authResponse.headers['x-ratelimit-limit'])
    );
  });

  test('should return 429 when limit exceeded', async () => {
    // Override config for testing
    const originalConfig = require('../config/rateLimitConfig');
    const testConfig = {
      anonymous: { maxRequests: 1, windowMs: 60000, message: 'Test limit exceeded' }
    };
    
    jest.doMock('../config/rateLimitConfig', () => testConfig);
    
    // Make requests to exceed limit
    await request(app).get('/test').expect(200);
    
    const response = await request(app)
      .get('/test')
      .expect(429);
    
    expect(response.body.error).toBe('Rate limit exceeded');
    expect(response.body.retryAfter).toBeDefined();
  });

  test('should handle missing IP gracefully', async () => {
    const mockReq = { headers: {}, connection: {} };
    
    expect(() => {
      rateLimitMiddleware.getClientKey(mockReq);
    }).toThrow('Unable to identify client');
  });
});