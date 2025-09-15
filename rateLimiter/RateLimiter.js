class RateLimiter {
  constructor(store) {
    this.store = store;
  }

  async checkLimit(key, config) {
    const now = Date.now();
    const data = this.store.get(key);

    if (!data) {
      // First request
      const newData = {
        tokens: config.maxRequests - 1,
        lastRefill: now
      };
      this.store.set(key, newData, config.windowMs);
      
      return {
        allowed: true,
        remaining: newData.tokens,
        resetTime: now + config.windowMs
      };
    }

    // Calculate tokens to add based on time passed
    const timePassed = now - data.lastRefill;
    const tokensToAdd = Math.floor(timePassed / config.windowMs * config.maxRequests);
    
    // Refill tokens (capped at maxRequests)
    const currentTokens = Math.min(config.maxRequests, data.tokens + tokensToAdd);
    
    if (currentTokens <= 0) {
      return {
        allowed: false,
        remaining: 0,
        resetTime: data.resetTime
      };
    }

    // Consume one token
    const updatedData = {
      tokens: currentTokens - 1,
      lastRefill: tokensToAdd > 0 ? now : data.lastRefill
    };
    
    this.store.set(key, updatedData, config.windowMs);

    return {
      allowed: true,
      remaining: updatedData.tokens,
      resetTime: data.resetTime
    };
  }
}

module.exports = RateLimiter;