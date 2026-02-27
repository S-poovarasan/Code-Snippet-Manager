const mongoose = require('mongoose');

const SnippetSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true
  },
  language: {
    type: String,
    default: 'javascript'
  },
  code: {
    type: String,
    required: true
  }
}, {
  timestamps: true // Adds both createdAt and updatedAt
});

module.exports = mongoose.model('Snippet', SnippetSchema);
