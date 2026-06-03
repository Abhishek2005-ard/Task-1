import React, { useState } from 'react';
import './Profile.css';
import PostCard from './PostCard';

const PROFILE_PICTURES = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=150&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=150&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?q=80&w=150&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=150&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=150&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?q=80&w=150&auto=format&fit=crop'
];

export default function Profile({ profileUser, activeUser, posts, accounts, onLike, onAddComment, onUpdateProfile, onViewUser, onDeletePost, onToast }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(profileUser.name);
  const [editBio, setEditBio] = useState(profileUser.bio);
  const [editAvatar, setEditAvatar] = useState(profileUser.avatar);

  // Filter posts by this user
  const userPosts = posts.filter((p) => p.userId === profileUser.id);
  const totalPosts = userPosts.length;
  
  // Total likes received on their posts (base + dynamic)
  const totalLikesReceived = userPosts.reduce((acc, curr) => acc + curr.likes.length + (curr.baseLikes || 0), 0);

  const handleSave = (e) => {
    e.preventDefault();
    if (!editName.trim()) return;

    onUpdateProfile({
      ...profileUser,
      name: editName.trim(),
      bio: editBio.trim(),
      avatar: editAvatar
    });

    setIsEditing(false);
  };

  const isOwnProfile = profileUser.id === activeUser.id;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', width: '100%' }}>
      
      {/* Profile Header Stats Card */}
      <div className="pulse-card profile-stats-card">
        <div className="profile-avatar-large">
          <img src={profileUser.avatar} alt={profileUser.name} style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
        </div>
        
        <div className="profile-details">
          <div className="profile-title-row">
            <h2 className="profile-name">{profileUser.name}</h2>
            {isOwnProfile && (
              <button
                className="pulse-btn pulse-btn-secondary"
                style={{ padding: '6px 12px', fontSize: '11px', fontWeight: 'bold' }}
                onClick={() => {
                  setEditName(profileUser.name);
                  setEditBio(profileUser.bio);
                  setEditAvatar(profileUser.avatar);
                  setIsEditing(true);
                }}
              >
                Edit
              </button>
            )}
          </div>
          
          <p className="profile-bio">{profileUser.bio}</p>

          <div className="pulse-stat-grid">
            <div className="pulse-stat-box">
              <span className="pulse-stat-num">{totalPosts}</span>
              <span className="pulse-stat-lbl">{totalPosts === 1 ? 'Post' : 'Posts'}</span>
            </div>
            <div className="pulse-stat-box">
              <span className="pulse-stat-num">
                {totalLikesReceived >= 1000 ? (totalLikesReceived / 1000).toFixed(1).replace('.0', '') + 'k' : totalLikesReceived}
              </span>
              <span className="pulse-stat-lbl">Likes</span>
            </div>
          </div>
        </div>
      </div>

      {/* Explorer Discover Ring (Horizontal navigation inside profile tab) */}
      <div className="pulse-card" style={{ padding: '14px 16px' }}>
        <div className="form-label" style={{ marginBottom: '10px' }}>Discover Other Accounts</div>
        <div style={{ display: 'flex', gap: '12px', overflowX: 'auto', scrollbarWidth: 'none' }}>
          {accounts
            .filter((acc) => acc.id !== profileUser.id)
            .map((acc) => (
              <div
                key={acc.id}
                onClick={() => onViewUser(acc)}
                style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#fafafc', padding: '6px 12px', borderRadius: '20px', border: '1px solid var(--border-color)', cursor: 'pointer', flexShrink: 0, transition: 'var(--transition-smooth)' }}
                className="discover-profile-chip"
              >
                <div className="author-avatar" style={{ width: '24px', height: '24px', fontSize: '12px' }}>
                  <img src={acc.avatar} alt={acc.name} />
                </div>
                <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-dark)' }}>
                  {acc.name.split(' ')[0]}
                </span>
              </div>
            ))}
        </div>
      </div>

      {/* User's Post Feed */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <h3 style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', paddingLeft: '4px' }}>
          {isOwnProfile ? 'Your Feed' : `${profileUser.name.split(' ')[0]}'s Feed`}
        </h3>

        {userPosts.length > 0 ? (
          userPosts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              activeUser={activeUser}
              onLike={onLike}
              onAddComment={onAddComment}
              onViewProfile={(name) => {
                const author = accounts.find((a) => a.name === name);
                if (author) onViewUser(author);
              }}
              onDeletePost={onDeletePost}
              onToast={onToast}
            />
          ))
        ) : (
          <div className="pulse-card empty-state" style={{ padding: '30px', textAlign: 'center' }}>
            <div style={{ fontSize: '32px', marginBottom: '8px' }}>📝</div>
            <h4 style={{ fontWeight: '800' }}>No posts shared</h4>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
              {isOwnProfile ? "You haven't posted anything yet. Share a quote or image!" : "This explorer hasn't posted anything yet."}
            </p>
          </div>
        )}
      </div>

      {/* Edit Profile Modal Dialog */}
      {isEditing && (
        <div className="pulse-modal-backdrop">
          <div className="pulse-modal-body">
            <h3 className="modal-title">Edit Pulse Profile</h3>
            
            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <div className="form-label">Display Name</div>
                <input
                  type="text"
                  className="pulse-input"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  required
                />
              </div>

              <div>
                <div className="form-label">Bio</div>
                <textarea
                  className="pulse-input"
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  style={{ minHeight: '80px', resize: 'none' }}
                  maxLength={120}
                />
              </div>

              <div>
                <div className="form-label">Profile Avatar</div>
                <div className="avatar-grid-3">
                  {PROFILE_PICTURES.map((url) => (
                    <button
                      key={url}
                      type="button"
                      className={`avatar-grid-btn ${editAvatar === url ? 'active' : ''}`}
                      onClick={() => setEditAvatar(url)}
                      style={{ padding: '0', overflow: 'hidden' }}
                    >
                      <img src={url} alt="Avatar portrait" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </button>
                  ))}
                </div>
              </div>

              <div className="modal-actions-row">
                <button type="button" className="pulse-btn pulse-btn-secondary" onClick={() => setIsEditing(false)}>
                  Cancel
                </button>
                <button type="submit" className="pulse-btn pulse-btn-primary">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
