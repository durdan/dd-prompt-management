const express = require('express');
const { body, param, validationResult } = require('express-validator');
const promptService = require('./services/promptService');
const { handleValidationErrors } = require('./middleware/validation');

const app = express();
app.use(express.json({ limit: '1mb' }));

// GET /api/prompts/leaderboard
app.get('/api/prompts/leaderboard', async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 10, 100); // Max 100 items
    const prompts = await promptService.getTopPrompts(limit);
    
    res.json({
      success: true,
      data: prompts,
      count: prompts.length
    });
  } catch (error) {
    console.error('Leaderboard error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch leaderboard'
    });
  }
});

// POST /api/prompts/vote
app.post('/api/prompts/vote',
  [
    param('').custom(() => true), // Allow body validation
    body('promptId')
      .isString()
      .trim()
      .isLength({ min: 1, max: 100 })
      .withMessage('promptId must be a non-empty string (max 100 chars)'),
    body('vote')
      .isInt({ min: -1, max: 1 })
      .custom(value => value === 1 || value === -1)
      .withMessage('vote must be 1 (upvote) or -1 (downvote)'),
    body('userId')
      .optional()
      .isString()
      .trim()
      .isLength({ min: 1, max: 100 })
      .withMessage('userId must be a string (max 100 chars)')
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { promptId, vote, userId } = req.body;
      
      const result = await promptService.voteOnPrompt(promptId, vote, userId);
      
      if (!result.success) {
        return res.status(404).json({
          success: false,
          error: result.error
        });
      }
      
      res.json({
        success: true,
        data: {
          promptId,
          newScore: result.newScore,
          vote
        }
      });
    } catch (error) {
      console.error('Vote error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to process vote'
      });
    }
  }
);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found'
  });
});

// Global error handler
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error);
  res.status(500).json({
    success: false,
    error: 'Internal server error'
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;