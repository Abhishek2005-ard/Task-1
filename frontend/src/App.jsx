import React, { useState, useEffect } from 'react';
import Auth from './components/Auth';
import CreatePost from './components/CreatePost';
import PostCard from './components/PostCard';
import Profile from './components/Profile';

function App() {
  const [accounts, setAccounts] = useState([]);
  const [posts, setPosts] = useState([]);

  const [activeUser, setActiveUser] = useState(() => {
    const saved = localStorage.getItem('pulse_active_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [currentTab, setCurrentTab] = useState('home');
  const [viewedProfileUser, setViewedProfileUser] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => setToastMessage(''), 3000);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);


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
        setToastMessage('Could not load feed from server');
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
      setToastMessage(err.message || 'Post creation failed');
    }
    setCurrentTab('home');
  };

  const handleLike = async (postId) => {
    if (!activeUser) return;
    const userIdentifier = activeUser._id || activeUser.id;
    
    try {
      const token = localStorage.getItem('pulse_jwt_token');
      if (!token) throw new Error('No JWT token found');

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

      setPosts((prevPosts) =>
        prevPosts.map((post) => {
          if (post.id !== postId) return post;
          return { ...post, likes: data.likes };
        })
      );
    } catch (err) {
      setToastMessage('Failed to like post');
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
      setToastMessage('Failed to add comment');
    }
  };

  const handleDeletePost = async (postId) => {
    try {
      const token = localStorage.getItem('pulse_jwt_token');
      if (!token) throw new Error('No active user token');

      setPosts((prevPosts) => prevPosts.filter((post) => post.id !== postId));
      setToastMessage('Deleting post...');

      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const res = await fetch(`${apiUrl}/api/posts/${postId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete post');

      setToastMessage('Post deleted successfully');
    } catch (err) {
      setToastMessage('Failed to delete post');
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

  const activeUserPosts = posts.filter((p) => p.userId === activeUser.id);
  const activeUserLikes = activeUserPosts.reduce((acc, curr) => acc + curr.likes.length + (curr.baseLikes || 0), 0);

  return (
    <div className="app-shell">
      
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

      <div className="app-content">
        
        {currentTab === 'home' && (
          <>
            <div className="stories-container">
              <div className="story-item" onClick={() => handleViewProfile(activeUser)}>
                <div className="story-ring active-blue">
                  <div className="story-avatar">
                    <img src={activeUser.avatar} alt="You" />
                  </div>
                </div>
                <div className="story-name">Your Story</div>
              </div>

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
