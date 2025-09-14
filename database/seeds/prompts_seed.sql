-- Clear existing data
DELETE FROM prompts;

-- Reset auto-increment
ALTER TABLE prompts AUTO_INCREMENT = 1;

-- Insert diverse seed data
INSERT INTO prompts (source, content, url, score, created_at, updated_at) VALUES
-- High scoring prompts from different sources
('reddit', 'Create a comprehensive guide for building a personal finance tracker with React and Node.js. Include authentication, data visualization, and budget alerts.', 'https://reddit.com/r/programming/comments/abc123', 95, '2024-01-15 10:30:00', '2024-01-15 10:30:00'),

('hackernews', 'Build a distributed system for real-time collaborative code editing. Consider conflict resolution, operational transforms, and WebSocket scaling.', 'https://news.ycombinator.com/item?id=123456', 87, '2024-01-14 14:20:00', '2024-01-14 14:20:00'),

('twitter', 'Design an AI-powered code review assistant that can detect security vulnerabilities, suggest performance improvements, and enforce coding standards.', 'https://twitter.com/user/status/123456789', 92, '2024-01-13 09:15:00', '2024-01-13 09:15:00'),

('github', 'Implement a microservices architecture for an e-commerce platform with event sourcing, CQRS, and proper monitoring/observability.', 'https://github.com/user/repo/issues/42', 89, '2024-01-12 16:45:00', '2024-01-12 16:45:00'),

-- Medium scoring prompts
('reddit', 'Create a simple todo app with drag-and-drop functionality using vanilla JavaScript. No frameworks allowed.', 'https://reddit.com/r/webdev/comments/def456', 65, '2024-01-11 11:00:00', '2024-01-11 11:00:00'),

('hackernews', 'Build a command-line tool for managing Docker containers with a TUI interface. Include container stats and log viewing.', 'https://news.ycombinator.com/item?id=789012', 58, '2024-01-10 13:30:00', '2024-01-10 13:30:00'),

('twitter', 'Develop a Chrome extension that blocks distracting websites during work hours with customizable schedules.', 'https://twitter.com/dev/status/987654321', 72, '2024-01-09 08:45:00', '2024-01-09 08:45:00'),

('github', 'Create a REST API for a library management system with book reservations, user management, and overdue notifications.', 'https://github.com/library/system/issues/15', 61, '2024-01-08 15:20:00', '2024-01-08 15:20:00'),

-- Low scoring prompts
('reddit', 'Make a calculator app with basic arithmetic operations. Use any technology you want.', 'https://reddit.com/r/learnprogramming/comments/ghi789', 23, '2024-01-07 12:10:00', '2024-01-07 12:10:00'),

('hackernews', 'Write a script to rename files in a directory based on their creation date.', 'https://news.ycombinator.com/item?id=345678', 18, '2024-01-06 10:05:00', '2024-01-06 10:05:00'),

('twitter', 'Create a "Hello World" program but make it print in rainbow colors.', 'https://twitter.com/beginner/status/456789123', 12, '2024-01-05 14:30:00', '2024-01-05 14:30:00'),

('github', 'Fix the typo in the README file and update the installation instructions.', 'https://github.com/project/repo/issues/3', 8, '2024-01-04 09:20:00', '2024-01-04 09:20:00'),

-- Zero/very low scoring prompts
('reddit', 'help me with my homework plz', 'https://reddit.com/r/programming/comments/jkl012', 0, '2024-01-03 16:15:00', '2024-01-03 16:15:00'),

('twitter', 'anyone know how to code?', 'https://twitter.com/lost/status/789123456', 2, '2024-01-02 11:40:00', '2024-01-02 11:40:00'),

-- Edge cases
('hackernews', 'Build a quantum computing simulator that can handle Shor''s algorithm for factoring large integers. Implement quantum gates, superposition states, and measurement collapse. The simulator should support at least 20 qubits and provide visualization of quantum circuits. Include error correction codes and noise modeling for realistic quantum hardware simulation.', 'https://news.ycombinator.com/item?id=999999', 94, '2024-01-01 20:00:00', '2024-01-01 20:00:00'),

('github', 'Create a blockchain-based voting system with zero-knowledge proofs for privacy, homomorphic encryption for vote tallying, and formal verification of smart contracts. Support multiple voting methods (ranked choice, approval voting) and ensure scalability for national elections.', 'https://github.com/voting/blockchain/issues/100', 88, '2023-12-31 23:59:00', '2023-12-31 23:59:00'),

-- Recent prompts (today)
('reddit', 'Develop a real-time multiplayer game using WebRTC for peer-to-peer connections. Include game state synchronization and lag compensation.', 'https://reddit.com/r/gamedev/comments/mno345', 78, NOW() - INTERVAL 2 HOUR, NOW() - INTERVAL 2 HOUR),

('twitter', 'Build a machine learning pipeline for sentiment analysis of social media posts with automated model retraining.', 'https://twitter.com/ml/status/111222333', 83, NOW() - INTERVAL 1 HOUR, NOW() - INTERVAL 1 HOUR),

('hackernews', 'Design a fault-tolerant message queue system with exactly-once delivery guarantees and horizontal scaling capabilities.', 'https://news.ycombinator.com/item?id=777888', 91, NOW() - INTERVAL 30 MINUTE, NOW() - INTERVAL 30 MINUTE),

-- Prompts with special characters and formatting
('github', 'Implement OAuth 2.0 + PKCE flow for SPA authentication. Handle token refresh, secure storage, and CSRF protection. Support multiple providers (Google, GitHub, Auth0).', 'https://github.com/auth/spa/issues/25', 76, '2024-01-16 08:00:00', '2024-01-16 08:00:00'),

('reddit', 'Create a data visualization dashboard for COVID-19 statistics using D3.js. Include interactive maps, time series charts, and real-time updates via WebSocket.', 'https://reddit.com/r/datascience/comments/pqr678', 69, '2024-01-15 19:30:00', '2024-01-15 19:30:00');