-- Test data insertion
INSERT INTO prompts (source, content, score) VALUES 
('user_input', 'Write a story about a dragon', 85),
('api_request', 'Explain quantum computing', 92),
('template', 'Generate a marketing email', 78);

-- Test queries
-- 1. Basic select
SELECT * FROM prompts ORDER BY created_at DESC;

-- 2. Filter by source
SELECT * FROM prompts WHERE source = 'user_input';

-- 3. Filter by score range
SELECT * FROM prompts WHERE score >= 80;

-- 4. Test constraint (should fail)
-- INSERT INTO prompts (source, content, score) VALUES ('test', 'content', 150);

-- 5. Test UUID generation
SELECT id, source FROM prompts LIMIT 1;

-- Cleanup test data
-- DELETE FROM prompts WHERE source IN ('user_input', 'api_request', 'template');