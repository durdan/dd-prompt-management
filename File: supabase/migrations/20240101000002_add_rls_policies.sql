-- Enable RLS on all new tables
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE comment_likes ENABLE ROW LEVEL SECURITY;

-- User Profiles Policies
CREATE POLICY "Public profiles are viewable by everyone" ON user_profiles
    FOR SELECT USING (is_public = true);

CREATE POLICY "Users can view their own profile" ON user_profiles
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile" ON user_profiles
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile" ON user_profiles
    FOR UPDATE USING (auth.uid() = user_id);

-- Categories Policies (read-only for users, admin-managed)
CREATE POLICY "Categories are viewable by everyone" ON categories
    FOR SELECT USING (is_active = true);

-- Tags Policies (read-only for users, admin-managed)
CREATE POLICY "Tags are viewable by everyone" ON tags
    FOR SELECT USING (is_active = true);

-- Achievements Policies
CREATE POLICY "Active achievements are viewable by everyone" ON achievements
    FOR SELECT USING (is_active = true AND is_hidden = false);

CREATE POLICY "Users can view hidden achievements they've earned" ON achievements
    FOR SELECT USING (
        is_active = true AND 
        EXISTS (
            SELECT 1 FROM user_achievements 
            WHERE user_achievements.achievement_id = achievements.id 
            AND user_achievements.user_id = auth.uid()
        )
    );

-- User Achievements Policies
CREATE POLICY "Users can view their own achievements" ON user_achievements
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Public achievements are viewable by everyone" ON user_achievements
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE user_profiles.user_id = user_achievements.user_id 
            AND user_profiles.is_public = true
        )
    );

-- Comments Policies
CREATE POLICY "Comments are viewable by everyone" ON comments
    FOR SELECT USING (is_deleted = false);

CREATE POLICY "Users can insert comments" ON comments
    FOR INSERT WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Users can update their own comments" ON comments
    FOR UPDATE USING (auth.uid() = author_id);

CREATE POLICY "Users can soft delete their own comments" ON comments
    FOR UPDATE USING (auth.uid() = author_id AND is_deleted = true);

-- Comment Likes Policies
CREATE POLICY "Comment likes are viewable by everyone" ON comment_likes
    FOR SELECT USING (true);

CREATE POLICY "Users can like comments" ON comment_likes
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can unlike their own likes" ON comment_likes
    FOR DELETE USING (auth.uid() = user_id);