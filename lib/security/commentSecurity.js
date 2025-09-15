import DOMPurify from 'dompurify';

export class CommentSecurity {
  static MAX_CONTENT_LENGTH = 2000;
  static MAX_MENTIONS = 10;
  static RATE_LIMIT_WINDOW = 60000; // 1 minute
  static RATE_LIMIT_MAX = 10; // 10 comments per minute

  static validateContent(content) {
    if (!content || typeof content !== 'string') {
      throw new Error('Content is required and must be a string');
    }

    const trimmed = content.trim();
    if (trimmed.length === 0) {
      throw new Error('Content cannot be empty');
    }

    if (trimmed.length > this.MAX_CONTENT_LENGTH) {
      throw new Error(`Content must be ${this.MAX_CONTENT_LENGTH} characters or less`);
    }

    return trimmed;
  }

  static sanitizeContent(content) {
    // Configure DOMPurify to allow only safe HTML
    const config = {
      ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'u', 'a'],
      ALLOWED_ATTR: ['href'],
      ALLOW_DATA_ATTR: false,
      FORBID_SCRIPT: true,
      FORBID_TAGS: ['script', 'object', 'embed', 'form', 'input'],
    };

    return DOMPurify.sanitize(content, config);
  }

  static validateMentions(mentions) {
    if (!Array.isArray(mentions)) {
      throw new Error('Mentions must be an array');
    }

    if (mentions.length > this.MAX_MENTIONS) {
      throw new Error(`Cannot mention more than ${this.MAX_MENTIONS} users`);
    }

    // Validate each mention is a valid UUID
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    for (const mention of mentions) {
      if (!uuidRegex.test(mention)) {
        throw new Error('Invalid user ID in mentions');
      }
    }

    return [...new Set(mentions)]; // Remove duplicates
  }

  static checkRateLimit(userId, commentHistory) {
    const now = Date.now();
    const recentComments = commentHistory.filter(
      timestamp => now - timestamp < this.RATE_LIMIT_WINDOW
    );

    if (recentComments.length >= this.RATE_LIMIT_MAX) {
      throw new Error('Rate limit exceeded. Please wait before posting another comment.');
    }
  }
}