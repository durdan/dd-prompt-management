import { supabase } from '../supabase';
import { CommentSecurity } from '../security/commentSecurity';
import { MentionParser } from '../utils/mentionParser';

export class CommentService {
  static async createComment({ content, postId, parentId = null, authorId }) {
    try {
      // Validate and sanitize content
      const validatedContent = CommentSecurity.validateContent(content);
      const sanitizedContent = CommentSecurity.sanitizeContent(validatedContent);

      // Parse mentions
      const mentions = MentionParser.extractMentions(sanitizedContent);
      const validatedMentions = CommentSecurity.validateMentions(mentions);

      // Insert comment
      const { data: comment, error: commentError } = await supabase
        .from('comments')
        .insert({
          content: sanitizedContent,
          post_id: postId,
          parent_id: parentId,
          author_id: authorId,
        })
        .select('*')
        .single();

      if (commentError) throw commentError;

      // Insert mentions if any
      if (validatedMentions.length > 0) {
        const mentionInserts = validatedMentions.map(userId => ({
          comment_id: comment.id,
          mentioned_user_id: userId,
        }));

        const { error: mentionError } = await supabase
          .from('comment_mentions')
          .insert(mentionInserts);

        if (mentionError) {
          console.error('Failed to insert mentions:', mentionError);
          // Don't fail the comment creation for mention errors
        }
      }

      return await this.getCommentWithDetails(comment.id);
    } catch (error) {
      throw new Error(`Failed to create comment: ${error.message}`);
    }
  }

  static async getCommentsByPost(postId) {
    try {
      const { data, error } = await supabase
        .from('comments')
        .select(`
          *,
          author:author_id (id, email),
          likes:comment_likes (user_id, is_like),
          mentions:comment_mentions (mentioned_user_id)
        `)
        .eq('post_id', postId)
        .order('created_at', { ascending: true });

      if (error) throw error;

      return this.buildCommentTree(data);
    } catch (error) {
      throw new Error(`Failed to fetch comments: ${error.message}`);
    }
  }

  static async updateComment(commentId, content, userId) {
    try {
      const validatedContent = CommentSecurity.validateContent(content);
      const sanitizedContent = CommentSecurity.sanitizeContent(validatedContent);

      const { data, error } = await supabase
        .from('comments')
        .update({ 
          content: sanitizedContent,
          updated_at: new Date().toISOString()
        })
        .eq('id', commentId)
        .eq('author_id', userId)
        .select('*')
        .single();

      if (error) throw error;
      return await this.getCommentWithDetails(commentId);
    } catch (error) {
      throw new Error(`Failed to update comment: ${error.message}`);
    }
  }

  static async deleteComment(commentId, userId) {
    try {
      const { error } = await supabase
        .from('comments')
        .delete()
        .eq('id', commentId)
        .eq('author_id', userId);

      if (error) throw error;
      return true;
    } catch (error) {
      throw new Error(`Failed to delete comment: ${error.message}`);
    }
  }

  static async toggleLike(commentId, userId, isLike) {
    try {
      // Check if user already liked/disliked
      const { data: existing } = await supabase
        .from('comment_likes')
        .select('*')
        .eq('comment_id', commentId)
        .eq('user_id', userId)
        .single();

      if (existing) {
        if (existing.is_like === isLike) {
          // Remove like/dislike
          await supabase
            .from('comment_likes')
            .delete()
            .eq('comment_id', commentId)
            .eq('user_id', userId);
        } else {
          // Update like/dislike
          await supabase
            .from('comment_likes')
            .update({ is_like: isLike })
            .eq('comment_id', commentId)
            .eq('user_id', userId);
        }
      } else {
        // Insert new like/dislike
        await supabase
          .from('comment_likes')
          .insert({
            comment_id: commentId,
            user_id: userId,
            is_like: isLike,
          });
      }

      return await this.getCommentLikeStats(commentId);
    } catch (error) {
      throw new Error(`Failed to toggle like: ${error.message}`);
    }
  }

  static async getCommentWithDetails(commentId) {
    const { data, error } = await supabase
      .from('comments')
      .select(`
        *,
        author:author_id (id, email),
        likes:comment_likes (user_id, is_like),
        mentions:comment_mentions (mentioned_user_id)
      `)
      .eq('id', commentId)
      .single();

    if (error) throw error;
    return this.enrichComment(data);
  }

  static async getCommentLikeStats(commentId) {
    const { data, error } = await supabase
      .from('comment_likes')
      .select('is_like')
      .eq('comment_id', commentId);

    if (error) throw error;

    const likes = data.filter(like => like.is_like).length;
    const dislikes = data.filter(like => !like.is_like).length;

    return { likes, dislikes };
  }

  static buildCommentTree(comments) {
    const commentMap = new Map();
    const rootComments = [];

    // First pass: create comment objects with enriched data
    comments.forEach(comment => {
      const enrichedComment = this.enrichComment(comment);
      enrichedComment.replies = [];
      commentMap.set(comment.id, enrichedComment);
    });

    // Second pass: build tree structure
    comments.forEach(comment => {
      const enrichedComment = commentMap.get(comment.id);
      if (comment.parent_id) {
        const parent = commentMap.get(comment.parent_id);
        if (parent) {
          parent.replies.push(enrichedComment);
        }
      } else {
        rootComments.push(enrichedComment);
      }
    });

    return rootComments;
  }

  static enrichComment(comment) {
    const likes = comment.likes?.filter(like => like.is_like).length || 0;
    const dislikes = comment.likes?.filter(like => !like.is_like).length || 0;
    const mentionedUsers = comment.mentions?.map(m => m.mentioned_user_id) || [];

    return {
      ...comment,
      likeCount: likes,
      dislikeCount: dislikes,
      mentionedUsers,
    };
  }
}