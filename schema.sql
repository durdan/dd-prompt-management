-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create prompts table
CREATE TABLE prompts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    source VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    score INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add indexes for common queries
CREATE INDEX idx_prompts_source ON prompts(source);
CREATE INDEX idx_prompts_score ON prompts(score);
CREATE INDEX idx_prompts_created_at ON prompts(created_at);

-- Add constraints
ALTER TABLE prompts 
ADD CONSTRAINT chk_score_range CHECK (score >= 0 AND score <= 100);

-- Add comments for documentation
COMMENT ON TABLE prompts IS 'Stores prompts with their source, content, and scoring information';
COMMENT ON COLUMN prompts.id IS 'Unique identifier for each prompt';
COMMENT ON COLUMN prompts.source IS 'Source or origin of the prompt';
COMMENT ON COLUMN prompts.content IS 'The actual prompt content/text';
COMMENT ON COLUMN prompts.score IS 'Numerical score for the prompt (0-100)';
COMMENT ON COLUMN prompts.created_at IS 'Timestamp when the prompt was created';