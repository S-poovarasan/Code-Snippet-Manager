const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const Snippet = require('../models/Snippet');

// Sanitize string inputs
const sanitize = (str) => {
  if (typeof str !== 'string') return '';
  return str.replace(/[\$]/g, '').trim();
};

// @route   POST /api/snippets
// @desc    Save a new snippet
// @access  Private
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { title, code, language } = req.body;

    if (!title || !code) {
      return res.status(400).json({ msg: 'Title and code are required' });
    }

    const newSnippet = new Snippet({
      title: sanitize(title),
      code: code,
      language: sanitize(language) || 'javascript',
      user: req.user,
    });

    const saved = await newSnippet.save();
    res.status(201).json(saved);
  } catch (err) {
    console.error('Error saving snippet:', err.message);
    res.status(500).json({ msg: 'Server error' });
  }
});

// GET /api/snippets - get all snippets for logged-in user
router.get('/', authMiddleware, async (req, res) => {
  try {
    const snippets = await Snippet.find({ user: req.user }).sort({ updatedAt: -1 });
    res.json(snippets);
  } catch (err) {
    console.error('Error fetching snippets:', err.message);
    res.status(500).json({ msg: 'Server error' });
  }
});

// PUT /api/snippets/:id - update a snippet
router.put('/:id', authMiddleware, async (req, res) => {
  const { title, code, language } = req.body;

  if (!title || !code) {
    return res.status(400).json({ msg: 'Title and code are required' });
  }

  try {
    const snippet = await Snippet.findOneAndUpdate(
      { _id: req.params.id, user: req.user },
      { title: sanitize(title), code: code, language: sanitize(language) },
      { new: true }
    );

    if (!snippet) {
      return res.status(404).json({ msg: 'Snippet not found or unauthorized' });
    }

    res.json(snippet);
  } catch (err) {
    console.error('Update snippet error:', err.message);
    res.status(500).json({ msg: 'Server error' });
  }
});

// DELETE /api/snippets/:id - delete a snippet
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const snippet = await Snippet.findOneAndDelete(
      { _id: req.params.id, user: req.user }
    );

    if (!snippet) {
      return res.status(404).json({ msg: 'Snippet not found or unauthorized' });
    }

    res.json({ msg: 'Snippet deleted' });
  } catch (err) {
    console.error('Delete snippet error:', err.message);
    res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router;
