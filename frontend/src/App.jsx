import React, { useState, useEffect } from 'react';
import Auth from './components/Auth';
import CreatePost from './components/CreatePost';
import PostCard from './components/PostCard';
import Profile from './components/Profile';

// Curated portraits from Unsplash to match the Google Stitch design screenshot
export const PORTRAITS = {
  active: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop', // default active user (portrait of a professional woman/man)
  elena: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=150&auto=format&fit=crop',
  marcus: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop',
  sarah: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=150&auto=format&fit=crop',
  david: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=150&auto=format&fit=crop'
};

const DEFAULT_ACCOUNTS = [
  { id: 'user-1', name: 'Elena Rodriguez', email: 'elena@pulse.com', password: '123', avatar: PORTRAITS.elena, bio: 'Photographer & explorer. Finding peace in wild places. 🏔️✨' },
  { id: 'user-2', name: 'Marcus Chen', email: 'marcus@pulse.com', password: '123', avatar: PORTRAITS.marcus, bio: 'UI Designer & Thinker. Predicting the future by creating it.' },
  { id: 'user-3', name: 'Sarah Johnson', email: 'sarah@pulse.com', password: '123', avatar: PORTRAITS.sarah, bio: 'Team lead & Tech builder. Always brewing exciting things. 🚀' },
  { id: 'user-4', name: 'David Kim', email: 'david@pulse.com', password: '123', avatar: PORTRAITS.david, bio: 'Visual artist and writer. Chasing digital aesthetics.' }
];

const DEFAULT_POSTS = [
  {
    id: 'post-1',
    userId: 'user-1',
    author: 'Elena Rodriguez',
    avatar: PORTRAITS.elena,
    content: 'Chasing sunsets and finding peace in the mountains. 🏔️✨ #adventure #nature',
    image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=800&auto=format&fit=crop', // Mountain lake sunset
    baseLikes: 1200,
    likes: [],
    baseComments: 48,
    comments: [
      { id: 'c-1', userId: 'user-2', author: 'Marcus Chen', avatar: PORTRAITS.marcus, text: 'This reflection is flawless, Elena!', timestamp: new Date(Date.now() - 3600000).toISOString() }
    ],
    timestamp: new Date(Date.now() - 3600000 * 2).toISOString() // 2 hours ago
  },
  {
    id: 'post-2',
    userId: 'user-2',
    author: 'Marcus Chen',
    avatar: PORTRAITS.marcus,
    isQuote: true,
    content: '“The best way to predict the future is to create it.”',
    baseLikes: 856,
    likes: [],
    baseComments: 12,
    comments: [],
    timestamp: new Date(Date.now() - 3600000 * 5).toISOString() // 5 hours ago
  },
  {
    id: 'post-3',
    userId: 'user-3',
    author: 'Sarah Johnson',
    avatar: PORTRAITS.sarah,
    content: 'Exciting things are brewing with the team this week! Can\'t wait to share what we\'ve been working on. 🚀',
    collage: [
      'https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=500&auto=format&fit=crop', // Clean workspace office
      'https://images.unsplash.com/photo-1531538606174-0f90ff5dce83?q=80&w=500&auto=format&fit=crop', // Meeting group
      'https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=500&auto=format&fit=crop'  // Team hands stack
    ],
    baseLikes: 2400,
    likes: [],
    baseComments: 156,
    comments: [],
    timestamp: new Date(Date.now() - 86400000).toISOString() // Yesterday
  }
];

function App() {
  const [accounts, setAccounts] = useState(() => {
    const saved = localStorage.getItem('pulse_accounts');
    return saved ? JSON.parse(saved) : DEFAULT_ACCOUNTS;
  });

  const [posts, setPosts] = useState(() => {
    const saved = localStorage.getItem('pulse_posts');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return parsed.map((p) => ({
          ...p,
          likes: Array.isArray(p.likes) ? p.likes : [],
          comments: Array.isArray(p.comments) ? p.comments : []
        }));
      } catch (e) {
        return DEFAULT_POSTS;
      }
    }
    return DEFAULT_POSTS;
  });

  const [activeUser, setActiveUser] = useState(() => {
    const saved = localStorage.getItem('pulse_active_user');
    return saved ? JSON.parse(saved) : null;
  });

  // currentTab: 'home', 'create', 'profile'
  const [currentTab, setCurrentTab] = useState('home');
  // viewedProfileUser: user object if looking at another user profile
  const [viewedProfileUser, setViewedProfileUser] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => setToastMessage(''), 3000);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  // Synchronize localStorage
  useEffect(() => {
    localStorage.setItem('pulse_accounts', JSON.stringify(accounts));
  }, [accounts]);

  useEffect(() => {
    localStorage.setItem('pulse_posts', JSON.stringify(posts));
  }, [posts]);

  useEffect(() => {
    if (activeUser) {
      localStorage.setItem('pulse_active_user', JSON.stringify(activeUser));
    } else {
      localStorage.removeItem('pulse_active_user');
    }
  }, [activeUser]);

  useEffect(() => {
    const fetchFeed = async () => {
      try {
        const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
        const res = await fetch(`${apiUrl}/api/posts`);
        if (!res.ok) throw new Error('Failed to reach REST API');
        const data = await res.json();
        const mapped = data.map((p) => ({
          ...p,
          id: p._id || p.id,
          likes: Array.isArray(p.likes) ? p.likes : [],
          comments: Array.isArray(p.comments) ? p.comments.map(c => ({ ...c, id: c._id || c.id })) : []
        }));
        setPosts(mapped);
      } catch (err) {
        console.warn('Could not load MVC feed, falling back to local posts storage:', err.message);
      }
    };
    fetchFeed();
  }, [activeUser]);

  const handleRegister = (newAccount) => {
    setAccounts((prev) => [...prev, newAccount]);
    setActiveUser(newAccount);
    setCurrentTab('home');
  };

  const handleLogin = (account) => {
    setActiveUser(account);
    setCurrentTab('home');
  };

  const handleLogout = () => {
    setActiveUser(null);
    setCurrentTab('home');
    setViewedProfileUser(null);
  };

  const handleAddPost = async (newPost) => {
    try {
      const token = localStorage.getItem('pulse_jwt_token');
      if (!token) throw new Error('No active user token');

      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const res = await fetch(`${apiUrl}/api/posts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          content: newPost.content,
          image: newPost.image,
          isQuote: newPost.isQuote
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create post');

      const saved = {
        ...data,
        id: data._id || data.id,
        likes: Array.isArray(data.likes) ? data.likes : [],
        comments: Array.isArray(data.comments) ? data.comments.map(c => ({ ...c, id: c._id || c.id })) : []
      };

      setPosts((prev) => [saved, ...prev]);
    } catch (err) {
      console.warn('API Post creation failed, using LocalStorage fallback:', err.message);
      setPosts((prev) => [newPost, ...prev]);
    }
    setCurrentTab('home'); // Redirect to feed
  };

  const handleLike = async (postId) => {
    if (!activeUser) return;
    const userIdentifier = activeUser._id || activeUser.id;
    
    try {
      const token = localStorage.getItem('pulse_jwt_token');
      if (!token) throw new Error('No JWT token found');

      // Optimistically toggle locally first for a premium responsive feel
      setPosts((prevPosts) =>
        prevPosts.map((post) => {
          if (post.id !== postId) return post;
          const isLiked = post.likes.some((like) =>
            typeof like === 'object' && like
              ? (like._id === userIdentifier || like.id === userIdentifier)
              : like === userIdentifier
          );
          const updatedLikes = isLiked
            ? post.likes.filter((like) =>
                typeof like === 'object' && like
                  ? (like._id !== userIdentifier && like.id !== userIdentifier)
                  : like !== userIdentifier
              )
            : [...post.likes, { _id: userIdentifier, name: activeUser.name, avatar: activeUser.avatar }];
          return { ...post, likes: updatedLikes };
        })
      );

      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const res = await fetch(`${apiUrl}/api/posts/${postId}/like`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to like');

      // Re-sync state with accurate database array
      setPosts((prevPosts) =>
        prevPosts.map((post) => {
          if (post.id !== postId) return post;
          return { ...post, likes: data.likes };
        })
      );
    } catch (err) {
      console.warn('API Like failed, falling back to local toggle:', err.message);
    }
  };

  const handleAddComment = async (postId, comment) => {
    try {
      const token = localStorage.getItem('pulse_jwt_token');
      if (!token) throw new Error('No JWT token found');

      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const res = await fetch(`${apiUrl}/api/posts/${postId}/comment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ text: comment.text })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to comment');

      const savedComment = {
        ...data,
        id: data._id || data.id
      };

      setPosts((prevPosts) =>
        prevPosts.map((post) => {
          if (post.id !== postId) return post;
          return { ...post, comments: [...post.comments, savedComment] };
        })
      );
    } catch (err) {
      console.warn('API Comment failed, falling back to local comment:', err.message);
      setPosts((prevPosts) =>
        prevPosts.map((post) => {
          if (post.id !== postId) return post;
          return { ...post, comments: [...post.comments, comment] };
        })
      );
    }
  };

  const handleDeletePost = async (postId) => {
    try {
      const token = localStorage.getItem('pulse_jwt_token');
      if (!token) throw new Error('No active user token');

      // Optimistically remove from state
      setPosts((prevPosts) => prevPosts.filter((post) => post.id !== postId));
      setToastMessage('Deleting post... 🗑️');

      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const res = await fetch(`${apiUrl}/api/posts/${postId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete post');

      setToastMessage('Post deleted successfully from MongoDB! 🗑️✨');
    } catch (err) {
      console.warn('API Post Delete failed:', err.message);
      setToastMessage(`Delete failed: ${err.message}`);
      
      // Self-healing: Re-fetch feed to recover state
      try {
        const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
        const res = await fetch(`${apiUrl}/api/posts`);
        if (res.ok) {
          const data = await res.json();
          const mapped = data.map((p) => ({
            ...p,
            id: p._id || p.id,
            likes: Array.isArray(p.likes) ? p.likes : [],
            comments: Array.isArray(p.comments) ? p.comments.map(c => ({ ...c, id: c._id || c.id })) : []
          }));
          setPosts(mapped);
        }
      } catch (e) {
        console.error('Recover fetch failed:', e);
      }
    }
  };

  const handleUpdateProfile = (updatedUser) => {
    setAccounts((prevAccs) =>
      prevAccs.map((acc) => (acc.id === updatedUser.id ? updatedUser : acc))
    );
    setActiveUser(updatedUser);
    if (viewedProfileUser && viewedProfileUser.id === updatedUser.id) {
      setViewedProfileUser(updatedUser);
    }

    // Propagate profile details to existing posts and comments
    setPosts((prevPosts) =>
      prevPosts.map((post) => {
        let updatedPost = { ...post };
        if (post.userId === updatedUser.id) {
          updatedPost.author = updatedUser.name;
          updatedPost.avatar = updatedUser.avatar;
        }
        updatedPost.comments = post.comments.map((comment) => {
          if (comment.userId === updatedUser.id) {
            return {
              ...comment,
              author: updatedUser.name,
              avatar: updatedUser.avatar
            };
          }
          return comment;
        });
        return updatedPost;
      })
    );
  };

  const handleViewProfile = (user) => {
    setViewedProfileUser(user);
    setCurrentTab('profile');
  };

  const handleGoHome = () => {
    setViewedProfileUser(null);
    setCurrentTab('home');
  };

  // If not logged in, render Auth flow
  if (!activeUser) {
    return (
      <div className="app-shell">
        <Auth
          accounts={accounts}
          onLogin={handleLogin}
          onRegister={handleRegister}
        />
      </div>
    );
  }

  // Active user posts
  const activeUserPosts = posts.filter((p) => p.userId === activeUser.id);
  const activeUserLikes = activeUserPosts.reduce((acc, curr) => acc + curr.likes.length + (curr.baseLikes || 0), 0);

  return (
    <div className="app-shell">
      
      {/* Header Bar */}
      <header className="app-header">
        <div className="header-avatar" onClick={() => handleViewProfile(activeUser)} title="View Profile">
          <img src={activeUser.avatar} alt="Me" />
        </div>
        <div className="header-title" onClick={handleGoHome} style={{ cursor: 'pointer' }}>
          Pulse
        </div>
        <div className="header-icon" onClick={handleLogout} title="Log Out">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="app-content">
        
        {currentTab === 'home' && (
          <>
            {/* Stories Horizontal Scrolling */}
            <div className="stories-container">
              {/* Active user Story item */}
              <div className="story-item" onClick={() => handleViewProfile(activeUser)}>
                <div className="story-ring active-blue">
                  <div className="story-avatar">
                    <img src={activeUser.avatar} alt="You" />
                  </div>
                </div>
                <div className="story-name">Your Story</div>
              </div>

              {/* Other seeded user stories */}
              {accounts.map((acc, index) => (
                <div key={acc.id} className="story-item" onClick={() => handleViewProfile(acc)}>
                  <div className={`story-ring ${index === 0 ? 'active-gradient' : 'active-blue'}`}>
                    <div className="story-avatar">
                      <img src={acc.avatar} alt={acc.name} />
                    </div>
                  </div>
                  <div className="story-name">{acc.name.split(' ')[0]}</div>
                </div>
              ))}
            </div>

            {/* Posts Feed */}
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                activeUser={activeUser}
                onLike={handleLike}
                onAddComment={handleAddComment}
                onViewProfile={(authorName) => {
                  const author = accounts.find((a) => a.name === authorName);
                  if (author) handleViewProfile(author);
                }}
                onDeletePost={handleDeletePost}
                onToast={setToastMessage}
              />
            ))}
            
            {/* Floating Action Button (FAB) */}
            <button
              className="floating-plus-btn"
              onClick={() => setCurrentTab('create')}
              aria-label="Create new post"
            >
              +
            </button>
          </>
        )}

        {currentTab === 'create' && (
          <CreatePost
            activeUser={activeUser}
            onAddPost={handleAddPost}
            onCancel={() => setCurrentTab('home')}
          />
        )}

        {currentTab === 'profile' && (
          <Profile
            profileUser={viewedProfileUser || activeUser}
            activeUser={activeUser}
            posts={posts}
            accounts={accounts}
            onLike={handleLike}
            onAddComment={handleAddComment}
            onUpdateProfile={handleUpdateProfile}
            onViewUser={(user) => handleViewProfile(user)}
            onDeletePost={handleDeletePost}
            onToast={setToastMessage}
          />
        )}

      </div>

      {/* Bottom Navigation Fixed */}
      <nav className="bottom-nav">
        <div
          className={`bottom-nav-item ${currentTab === 'home' ? 'active' : ''}`}
          onClick={handleGoHome}
        >
          <div className="nav-pill">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
          </div>
          Home
        </div>

        <div
          className={`bottom-nav-item ${currentTab === 'create' ? 'active' : ''}`}
          onClick={() => setCurrentTab('create')}
        >
          <div className="nav-pill">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="16" />
              <line x1="8" y1="12" x2="16" y2="12" />
            </svg>
          </div>
          Create
        </div>

        <div
          className={`bottom-nav-item ${currentTab === 'profile' && viewedProfileUser?.id === activeUser.id ? 'active' : ''}`}
          onClick={() => handleViewProfile(activeUser)}
        >
          <div className="nav-pill">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </div>
          Profile
        </div>
      </nav>

      {toastMessage && (
        <div className="pulse-toast-notification">
          {toastMessage}
        </div>
      )}
    </div>
  );
}

export default App;
