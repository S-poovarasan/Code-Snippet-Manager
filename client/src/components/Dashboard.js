import React, { useContext, useState, useEffect, useCallback } from 'react';
import API from '../api';
import { AuthContext } from '../context/AuthContext';
import SnippetForm from './SnippetForm';

const Dashboard = () => {
  const { token } = useContext(AuthContext);
  const [snippets, setSnippets] = useState([]);
  const [editingSnippet, setEditingSnippet] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewingCode, setViewingCode] = useState(null);
  const [toast, setToast] = useState({ msg: '', type: '' });

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast({ msg: '', type: '' }), 3000);
  };

  const fetchSnippets = useCallback(async () => {
    try {
      const res = await API.get('/api/snippets');
      setSnippets(res.data);
    } catch (err) {
      console.error('Fetch error:', err);
      if (err.response?.status === 401) {
        showToast('Session expired. Please login again.', 'error');
      }
    }
  }, []);

  useEffect(() => {
    if (token) {
      fetchSnippets();
    }
  }, [token, fetchSnippets]);

  useEffect(() => {
    if (viewingCode) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [viewingCode]);

  const clearEditing = () => {
    setEditingSnippet(null);
    setShowForm(false);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this snippet?')) {
      try {
        await API.delete(`/api/snippets/${id}`);
        fetchSnippets();
        showToast('Snippet deleted successfully');
      } catch (err) {
        console.error('Delete error:', err);
        showToast('Failed to delete snippet', 'error');
      }
    }
  };

  const handleCopy = (code) => {
    navigator.clipboard.writeText(code).then(() => {
      showToast('Code copied to clipboard!');
    }).catch(err => {
      console.error('Failed to copy:', err);
      showToast('Failed to copy code', 'error');
    });
  };

  const openCodeModal = (snippet) => {
    setViewingCode(snippet);
  };

  const closeCodeModal = () => {
    setViewingCode(null);
  };

  const filteredSnippets = snippets.filter(snippet => {
    const term = searchTerm.toLowerCase();
    return snippet.title.toLowerCase().includes(term) ||
      snippet.code.toLowerCase().includes(term) ||
      (snippet.language && snippet.language.toLowerCase().includes(term));
  });

  return (
    <div className="dashboard">
      {toast.msg && (
        <div className={`toast toast-${toast.type}`}>
          {toast.msg}
        </div>
      )}
      <div className="dashboard-container">
        {!showForm ? (
          <>
            <div className="dashboard-header">
              <div>
                <h1>My Code Snippets</h1>
                <p className="subtitle">Organize and manage your code collection</p>
              </div>
              <button
                onClick={() => {
                  setShowForm(true);
                  setEditingSnippet(null);
                }}
                className="btn-add"
              >
                + Add Code
              </button>
            </div>

            <div className="search-bar">
              <span className="search-icon">🔍</span>
              <input
                type="text"
                placeholder="Search by title, code, or language..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="snippets-grid">
              {filteredSnippets.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">📭</div>
                  <h3>{searchTerm ? 'No matches found' : 'No snippets yet'}</h3>
                  <p>{searchTerm ? 'Try a different search term' : 'Click "Add Code" to create your first snippet!'}</p>
                </div>
              ) : (
                filteredSnippets.map((snippet) => (
                  <div key={snippet._id} className="snippet-card">
                    <div className="snippet-header">
                      <h3>{snippet.title}</h3>
                      {snippet.language && (
                        <span className="language-badge">
                          {snippet.language}
                        </span>
                      )}
                    </div>
                    <div className="code-wrapper">
                      <button
                        onClick={() => handleCopy(snippet.code)}
                        className="btn-copy"
                        title="Copy code"
                      >
                        📋 Copy
                      </button>
                      <pre className="code-block" onClick={() => openCodeModal(snippet)}>
                        {snippet.code}
                      </pre>
                      <button
                        onClick={() => openCodeModal(snippet)}
                        className="btn-view-full"
                      >
                        View Full Code
                      </button>
                    </div>
                    <div className="snippet-footer">
                      <button
                        onClick={() => {
                          setEditingSnippet(snippet);
                          setShowForm(true);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="btn-edit"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(snippet._id)}
                        className="btn-delete"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        ) : (
          <div className="form-view">
            <button
              onClick={() => {
                setShowForm(false);
                setEditingSnippet(null);
              }}
              className="btn-back"
            >
              ← Back to Snippets
            </button>
            <div className="form-container">
              <SnippetForm
                fetchSnippets={fetchSnippets}
                editingSnippet={editingSnippet}
                clearEditing={clearEditing}
                showToast={showToast}
              />
            </div>
          </div>
        )}
      </div>

      {viewingCode && (
        <div className="modal-overlay" onClick={closeCodeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h2>{viewingCode.title}</h2>
                {viewingCode.language && (
                  <span className="language-badge-modal">{viewingCode.language}</span>
                )}
              </div>
              <button onClick={closeCodeModal} className="btn-close-modal">✕</button>
            </div>
            <div className="modal-actions">
              <button
                onClick={() => handleCopy(viewingCode.code)}
                className="btn-copy-modal"
              >
                📋 Copy Code
              </button>
            </div>
            <pre className="code-block-full">{viewingCode.code}</pre>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
