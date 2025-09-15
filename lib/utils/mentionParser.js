export class MentionParser {
  static MENTION_REGEX = /@([a-f0-9]{8}-[a-f0-9]{4}-[1-5][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12})/gi;

  static extractMentions(content) {
    const matches = content.match(this.MENTION_REGEX);
    if (!matches) return [];

    return matches.map(match => match.substring(1)); // Remove @ symbol
  }

  static replaceMentionsWithLinks(content, userMap = new Map()) {
    return content.replace(this.MENTION_REGEX, (match, userId) => {
      const user = userMap.get(userId);
      const displayName = user?.email || 'Unknown User';
      return `<span class="mention" data-user-id="${userId}">@${displayName}</span>`;
    });
  }

  static validateMentionFormat(mention) {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    return uuidRegex.test(mention);
  }
}