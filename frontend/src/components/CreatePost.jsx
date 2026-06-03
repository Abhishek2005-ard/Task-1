import React, { useState, useRef } from 'react';
import './CreatePost.css';

export default function CreatePost({ activeUser, onAddPost, onCancel }) {
  const [postType, setPostType] = useState('image'); // 'image' or 'quote'
  const [caption, setCaption] = useState('');
  const [image, setImage] = useState(null);
  const [imageUrl, setImageUrl] = useState('');
  const [quoteText, setQuoteText] = useState('');
  
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddImageUrl = (e) => {
    e.preventDefault();
    if (imageUrl.trim()) {
      setImage(imageUrl.trim());
      setImageUrl('');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    let newPost = {
      id: `post-${Date.now()}`,
      userId: activeUser.id,
      author: activeUser.name,
      avatar: activeUser.avatar,
      likes: [],
      comments: [],
      timestamp: new Date().toISOString()
    };

    if (postType === 'quote') {
      if (!quoteText.trim()) return;
      newPost.isQuote = true;
      // Add smart curly quotes if not present
      let finalQuote = quoteText.trim();
      if (!finalQuote.startsWith('“') && !finalQuote.startsWith('"')) {
        finalQuote = `“${finalQuote}`;
      }
      if (!finalQuote.endsWith('”') && !finalQuote.endsWith('"')) {
        finalQuote = `${finalQuote}”`;
      }
      newPost.content = finalQuote;
    } else {
      if (!caption.trim() && !image) return;
      newPost.content = caption.trim();
      newPost.image = image;
    }

    onAddPost(newPost);
  };

  const isFormValid = postType === 'quote' ? quoteText.trim().length > 0 : (caption.trim().length > 0 || image);

  return (
    <div className="create-post-overlay pulse-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
        <h3 style={{ fontSize: '18px', fontWeight: '800', color: 'var(--text-dark)' }}>Create New Post</h3>
        <button
          onClick={onCancel}
          style={{ background: 'none', border: 'none', fontSize: '20px', color: 'var(--text-muted)', cursor: 'pointer' }}
        >
          &times;
        </button>
      </div>

      {/* Post Type Toggles */}
      <div className="post-type-selector">
        <button
          type="button"
          className={`post-type-btn ${postType === 'image' ? 'active' : ''}`}
          onClick={() => setPostType('image')}
        >
          📷 Image Post
        </button>
        <button
          type="button"
          className={`post-type-btn ${postType === 'quote' ? 'active' : ''}`}
          onClick={() => setPostType('quote')}
        >
          ✍️ Quote Card
        </button>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        
        {postType === 'quote' ? (
          <div>
            <div className="form-label">Quote Text</div>
            <textarea
              className="pulse-input"
              placeholder="e.g. The best way to predict the future is to create it."
              value={quoteText}
              onChange={(e) => setQuoteText(e.target.value)}
              style={{ minHeight: '120px', resize: 'none' }}
              required
            />
          </div>
        ) : (
          <>
            <div>
              <div className="form-label">Caption / Description</div>
              <textarea
                className="pulse-input"
                placeholder="What's on your mind? Add #hashtags..."
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                style={{ minHeight: '80px', resize: 'none' }}
              />
            </div>

            <div>
              <div className="form-label">Image Asset</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="image/*"
                  style={{ display: 'none' }}
                />
                
                <button
                  type="button"
                  className="pulse-btn pulse-btn-secondary"
                  onClick={() => fileInputRef.current.click()}
                  style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                    <circle cx="8.5" cy="8.5" r="1.5" />
                    <polyline points="21 15 16 10 5 21" />
                  </svg>
                  Select Local File
                </button>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                    type="url"
                    className="pulse-input"
                    placeholder="Or paste Web Image URL..."
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    style={{ fontSize: '13px' }}
                  />
                  <button
                    type="button"
                    className="pulse-btn pulse-btn-primary"
                    onClick={handleAddImageUrl}
                    style={{ padding: '8px 12px' }}
                  >
                    Load
                  </button>
                </div>
              </div>

              {/* Upload image preview */}
              {image && (
                <div style={{ position: 'relative', marginTop: '12px', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--border-color)', maxHeight: '200px' }}>
                  <img src={image} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <button
                    type="button"
                    onClick={() => setImage(null)}
                    style={{
                      position: 'absolute', top: '8px', right: '8px', background: 'rgba(0,0,0,0.6)', color: 'white',
                      border: 'none', width: '28px', height: '28px', borderRadius: '50%', cursor: 'pointer', fontSize: '16px'
                    }}
                  >
                    &times;
                  </button>
                </div>
              )}
            </div>
          </>
        )}

        <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
          <button
            type="button"
            className="pulse-btn pulse-btn-secondary"
            onClick={onCancel}
            style={{ flex: 1 }}
          >
            Cancel
          </button>
          
          <button
            type="submit"
            className="pulse-btn pulse-btn-primary"
            disabled={!isFormValid}
            style={{ flex: 2, opacity: isFormValid ? 1 : 0.5, cursor: isFormValid ? 'pointer' : 'not-allowed' }}
          >
            Post to Feed
          </button>
        </div>

      </form>
    </div>
  );
}
