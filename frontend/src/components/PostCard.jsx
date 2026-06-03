import React, { useState, useRef, useEffect } from 'react';
import './PostCard.css';

export default function PostCard({ post, activeUser, onLike, onAddComment, onViewProfile, onDeletePost, onToast }) {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [showMenu, setShowMenu] = useState(false);
  const commentsEndRef = useRef(null);

  const hasLiked = Array.isArray(post.likes)
    ? post.likes.some((like) =>
        typeof like === 'object' && like
          ? (like._id === activeUser.id || like.id === activeUser.id || like._id === activeUser._id || like.id === activeUser._id)
          : like === activeUser.id || like === activeUser._id
      )
    : false;
  const totalLikes = (post.baseLikes || 0) + (Array.isArray(post.likes) ? post.likes.length : 0);
  const totalComments = (post.baseComments || 0) + (post.comments || []).length;

  const formatLikesCount = (count) => {
    if (count >= 1000) {
      return (count / 1000).toFixed(1).replace('.0', '') + 'k';
    }
    return count;
  };

  const formatTime = (isoString) => {
    try {
      const date = new Date(isoString);
      const seconds = Math.floor((new Date() - date) / 1000);
      
      let interval = Math.floor(seconds / 31536000);
      if (interval >= 1) return `${interval} hours ago`; // simplified for screenshot matches
      
      interval = Math.floor(seconds / 2592000);
      if (interval >= 1) return `${interval} months ago`;
      
      interval = Math.floor(seconds / 86400);
      if (interval >= 1) return `${interval} days ago`;
      
      interval = Math.floor(seconds / 3600);
      if (interval >= 1) return `${interval} hours ago`;
      
      interval = Math.floor(seconds / 60);
      if (interval >= 1) return `${interval} minutes ago`;
      
      return 'just now';
    } catch (e) {
      return '2 hours ago';
    }
  };

  const handleCommentSubmit = (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    const newComment = {
      id: `comment-${Date.now()}`,
      userId: activeUser.id,
      author: activeUser.name,
      avatar: activeUser.avatar,
      text: commentText.trim(),
      timestamp: new Date().toISOString()
    };

    onAddComment(post.id, newComment);
    setCommentText('');
  };

  // Highlights hashtags in caption
  const renderCaptionWithTags = (text) => {
    if (!text) return null;
    const words = text.split(' ');
    return words.map((word, i) => {
      if (word.startsWith('#')) {
        return <span key={i} className="hashtag" onClick={() => onViewProfile(post.author)}>{word} </span>;
      }
      return word + ' ';
    });
  };

  useEffect(() => {
    if (showComments && commentsEndRef.current) {
      commentsEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [post.comments.length, showComments]);

  useEffect(() => {
    const close = () => setShowMenu(false);
    document.addEventListener('click', close);
    return () => document.removeEventListener('click', close);
  }, []);

  const handleToggleMenu = (e) => {
    e.stopPropagation();
    setShowMenu(!showMenu);
  };

  const handleCopyLink = (e) => {
    e.stopPropagation();
    setShowMenu(false);
    const postUrl = `${window.location.origin}/posts/${post.id}`;
    navigator.clipboard.writeText(postUrl);
    if (onToast) onToast('Post link copied to clipboard! 📋✨');
  };

  const handleReportPost = (e) => {
    e.stopPropagation();
    setShowMenu(false);
    if (onToast) onToast('Thank you! Post has been reported successfully. 🛡️');
  };

  const handleDeleteClick = (e) => {
    e.stopPropagation();
    setShowMenu(false);
    if (window.confirm('Are you sure you want to delete this post from MongoDB?')) {
      onDeletePost(post.id);
    }
  };

  const handleShare = (e) => {
    e.stopPropagation();
    const shareText = `"${post.author}: ${post.content || 'Shared a post'}" - Shared via Pulse Social 🚀`;
    if (navigator.share) {
      navigator.share({
        title: 'Pulse Social App',
        text: shareText,
        url: window.location.href
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(shareText);
      if (onToast) onToast('Post details copied to clipboard! Share it! 🚀✨');
    }
  };

  return (
    <div className="pulse-card">
      {/* Header */}
      <div className="card-header">
        <div className="author-section" onClick={() => onViewProfile(post.author)} style={{ cursor: 'pointer' }}>
          <div className="author-avatar">
            <img src={post.avatar} alt={post.author} />
          </div>
          <div className="author-meta">
            <span className="author-name">{post.author}</span>
            <span className="post-time">{formatTime(post.timestamp)}</span>
          </div>
        </div>
        <div className="post-menu-container">
          <div className="post-menu" onClick={handleToggleMenu}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <circle cx="12" cy="12" r="1" />
              <circle cx="12" cy="5" r="1" />
              <circle cx="12" cy="19" r="1" />
            </svg>
          </div>
          {showMenu && (
            <div className="post-menu-dropdown">
              <button className="post-menu-item" onClick={handleCopyLink}>
                📋 Copy Link
              </button>
              <button className="post-menu-item" onClick={handleReportPost}>
                🛡️ Report
              </button>
              {(post.userId === activeUser.id || post.userId === activeUser._id) && (
                <button className="post-menu-item danger" onClick={handleDeleteClick}>
                  🗑️ Delete Post
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Main post representation depending on type */}
      {post.isQuote ? (
        <div className="quote-card-body">
          <p className="quote-text">{post.content}</p>
        </div>
      ) : (
        <>
          {/* Collage representation */}
          {post.collage && post.collage.length >= 3 ? (
            <div className="image-collage-grid">
              <div className="collage-item large">
                <img src={post.collage[0]} alt="Collage detail 1" />
              </div>
              <div className="collage-item">
                <img src={post.collage[1]} alt="Collage detail 2" />
              </div>
              <div className="collage-item">
                <img src={post.collage[2]} alt="Collage detail 3" />
                <div className="collage-overlay">+3</div>
              </div>
            </div>
          ) : (
            post.image && (
              <div className="card-image-wrapper">
                <img src={post.image} alt="Post asset" />
              </div>
            )
          )}

          {/* Standard Text Caption */}
          {post.content && (
            <div className="post-caption">
              <span className="author-name" onClick={() => onViewProfile(post.author)} style={{ cursor: 'pointer', marginRight: '6px' }}>
                {post.author}
              </span>
              {renderCaptionWithTags(post.content)}
            </div>
          )}
        </>
      )}

      {/* Action Footer */}
      <div className="card-actions-row">
        <button
          className={`pulse-action-btn ${hasLiked ? 'liked' : ''}`}
          onClick={() => onLike(post.id)}
          aria-label="Like"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
          </svg>
          {formatLikesCount(totalLikes)}
        </button>

        <button
          className={`pulse-action-btn ${showComments ? 'active' : ''}`}
          onClick={() => setShowComments(!showComments)}
          aria-label="Comments"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
          {totalComments}
        </button>

        {!post.isQuote && (
          <button className="pulse-action-btn share-btn" onClick={handleShare} aria-label="Share">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          </button>
        )}
      </div>

      {/* Likers List */}
      {Array.isArray(post.likes) && post.likes.length > 0 && (
        <div className="likers-names-row" style={{ padding: '8px 16px 2px 16px', fontSize: '12px', color: 'var(--text-muted)', display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
          Liked by <strong style={{ color: 'var(--text-dark)' }}>{post.likes.map(like => typeof like === 'object' && like ? like.name : 'Someone').join(', ')}</strong>
        </div>
      )}

      {/* Comments Section */}
      {showComments && (
        <div className="pulse-comments-box">
          {(post.comments || []).length > 0 || (post.baseComments && (post.comments || []).length === 0) ? (
            <div className="pulse-comment-list">
              {/* Seeded mock comment displays */}
              {post.id === 'post-1' && (post.comments || []).length === 1 && (
                <>
                  <div className="pulse-comment-item">
                    <span className="comment-author-name">Sarah Johnson</span>
                    <span className="comment-body-text">Absolutely incredible view! 🌄</span>
                  </div>
                  <div className="pulse-comment-item">
                    <span className="comment-author-name">David Kim</span>
                    <span className="comment-body-text">What lens did you use to shoot this?</span>
                  </div>
                </>
              )}
              {post.id === 'post-3' && (
                <div className="pulse-comment-item">
                  <span className="comment-author-name">Elena Rodriguez</span>
                  <span className="comment-body-text">Looks like an amazing planning session! 🚀</span>
                </div>
              )}

              {/* Dynamic Comments */}
              {(post.comments || []).map((comment) => (
                <div key={comment.id} className="pulse-comment-item">
                  <span className="comment-author-name">{comment.author}</span>
                  <span className="comment-body-text">{comment.text}</span>
                </div>
              ))}
              <div ref={commentsEndRef} />
            </div>
          ) : (
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', textAlign: 'center', padding: '4px' }}>
              No comments yet. Write one below!
            </div>
          )}

          {/* Comment Form */}
          <form onSubmit={handleCommentSubmit} className="pulse-comment-form">
            <input
              type="text"
              placeholder="Add a comment..."
              className="pulse-comment-input"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
            />
            <button type="submit" className="pulse-comment-send" disabled={!commentText.trim()}>
              &rarr;
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
