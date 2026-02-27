import React, { useState, useEffect } from 'react';
import API from '../api';

const SnippetForm = ({ fetchSnippets, editingSnippet, clearEditing, showToast }) => {
  const [title, setTitle] = useState('');
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('javascript');

  const programmingLanguages = [
    'javascript', 'python', 'java', 'c', 'cpp', 'csharp',
    'php', 'ruby', 'go', 'rust', 'swift', 'kotlin',
    'typescript', 'html', 'css', 'sql', 'bash', 'other'
  ];

  useEffect(() => {
    if (editingSnippet) {
      setTitle(editingSnippet.title);
      setCode(editingSnippet.code);
      setLanguage(editingSnippet.language || 'javascript');
    } else {
      setTitle('');
      setCode('');
      setLanguage('javascript');
    }
  }, [editingSnippet]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const snippetData = { title, code, language };

    try {
      if (editingSnippet) {
        await API.put(`/api/snippets/${editingSnippet._id}`, snippetData);
        showToast('Snippet updated successfully!');
      } else {
        await API.post('/api/snippets', snippetData);
        showToast('Snippet saved successfully!');
      }

      setTitle('');
      setCode('');
      setLanguage('javascript');
      fetchSnippets();
      clearEditing();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error('Save snippet error:', err);
      showToast(err.response?.data?.msg || 'Failed to save snippet. Please try again.', 'error');
    }
  };

  return (
    <div className='snippet-form'>
      <form onSubmit={handleSubmit}>
        <h3>{editingSnippet ? '✏️ Edit Snippet' : '➕ New Snippet'}</h3>
        <div className="form-row">
          <div className="form-group" style={{ flex: 2 }}>
            <label>Snippet Title</label>
            <input
              type="text"
              placeholder="e.g., User Authentication, Binary Search"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div className="form-group" style={{ flex: 1 }}>
            <label>Language</label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              required
            >
              <option value="">Select...</option>
              {programmingLanguages.map(lang => (
                <option key={lang} value={lang}>
                  {lang.charAt(0).toUpperCase() + lang.slice(1)}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="form-group">
          <label>Code</label>
          <textarea
            placeholder="Paste or type your code here..."
            value={code}
            onChange={(e) => setCode(e.target.value)}
            required
            rows={12}
          />
        </div>
        <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
          <button type="submit">
            {editingSnippet ? '💾 Update' : '💾 Save'}
          </button>
          {editingSnippet && (
            <button
              type="button"
              onClick={() => {
                clearEditing();
                setTitle('');
                setCode('');
                setLanguage('javascript');
              }}
            >
              ✖ Cancel
            </button>
          )}
        </div>

      </form></div>
  );
};

export default SnippetForm;
