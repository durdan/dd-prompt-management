-- Insert default categories
INSERT INTO categories (name, slug, description, color, sort_order) VALUES
('General', 'general', 'General discussions and content', '#6B7280', 1),
('Technology', 'technology', 'Tech-related content and discussions', '#3B82F6', 2),
('Design', 'design', 'Design and creative content', '#8B5CF6', 3),
('Business', 'business', 'Business and entrepreneurship', '#10B981', 4),
('Education', 'education', 'Educational content and resources', '#F59E0B', 5);

-- Insert common tags
INSERT INTO tags (name, slug, description, color) VALUES
('beginner', 'beginner', 'Content suitable for beginners', '#10B981'),
('advanced', 'advanced', 'Advanced level content', '#EF4444'),
('tutorial', 'tutorial', 'Step-by-step tutorials', '#3B82F6'),
('tips', 'tips', 'Quick tips and tricks', '#F59E0B'),
('news', 'news', 'Latest news and updates', '#8B5CF6'),
('discussion', 'discussion', 'Discussion and opinion pieces', '#6B7280');

-- Insert sample achievements
INSERT INTO achievements (name, slug, description, icon, category, points, requirements) VALUES
('First Steps', 'first-steps', 'Complete your profile setup', '🎯', 'profile', 10, '{"profile_complete": true}'),
('Commentator', 'commentator', 'Leave your first comment', '💬', 'engagement', 5, '{"comments_count": 1}'),
('Conversationalist', 'conversationalist', 'Receive 10 likes on your comments', '👥', 'engagement', 25, '{"comment_likes_received": 10}'),
('Popular Voice', 'popular-voice', 'Get 100 likes on your comments', '⭐', 'engagement', 100, '{"comment_likes_received": 100}'),
('Early Adopter', 'early-adopter', 'Join in the first month', '🚀', 'special', 50, '{"joined_before": "2024-02-01"}');