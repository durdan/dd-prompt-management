const RATE_LIMIT_CONFIG = {
  anonymous: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    maxRequests: 100,
    message: 'Too many requests from this IP, please try again later'
  },
  authenticated: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    maxRequests: 1000,
    message: 'Rate limit exceeded for authenticated user'
  }
};

module.exports = RATE_LIMIT_CONFIG;