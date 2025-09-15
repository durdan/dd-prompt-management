const RateLimiter = require('../rateLimiter/RateLimiter');
const MemoryStore = require('../stores/MemoryStore');
const RATE_LIMIT_CONFIG = require('../config/rateLimitConfig');

class RateLimitMiddleware {
  constructor(store = new MemoryStore()) {
    this.rateLimiter = new RateLimiter(store);
    this.store = store;
  }

  getClientKey(req) {
    if (req.user && req.user.id) {
      return `user:${req.user.id}`;
    }
    
    // Get IP address, handling proxies
    const ip = req.ip || 
               req.connection.remoteAddress || 
               req.socket.remoteAddress ||
               (req.connection.socket ? req.connection.socket.remoteAddress : null);
    
    if (!ip) {
      throw new Error('Unable to identify client');
    }
    
    return `ip:${ip}`;
  }

  getConfig(req) {
    return req.user ? RATE_LIMIT_CONFIG.authenticated : RATE_LIMIT_CONFIG.anonymous;
  }

  middleware() {
    return async (req, res, next) => {
      try {
        const clientKey = this.getClientKey(req);
        const config = this.getConfig(req);
        
        const result = await this.rateLimiter.checkLimit(clientKey, config);
        
        // Set rate limit headers
        res.set({
          'X-RateLimit-Limit': config.maxRequests,
          'X-RateLimit-Remaining': result.remaining,
          'X-RateLimit-Reset': new Date(result.resetTime).toISOString()
        });

        if (!result.allowed) {
          return res.status(429).json({
            error: 'Rate limit exceeded',
            message: config.message,
            retryAfter: Math.ceil((result.resetTime - Date.now()) / 1000)
          });
        }

        next();
      } catch (error) {
        console.error('Rate limiting error:', error);
        // Fail open - allow request if rate limiting fails
        next();
      }
    };
  }

  destroy() {
    if (this.store && this.store.destroy) {
      this.store.destroy();
    }
  }
}

module.exports = RateLimitMiddleware;