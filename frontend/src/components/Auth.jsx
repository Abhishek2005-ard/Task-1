import React, { useState } from 'react';
import './Auth.css';

const SIGNUP_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=150&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=150&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?q=80&w=150&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=150&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=150&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?q=80&w=150&auto=format&fit=crop'
];

export default function Auth({ accounts, onLogin, onRegister }) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState(''); // Serves as name
  const [password, setPassword] = useState('');
  const [bio, setBio] = useState('');
  const [avatar, setAvatar] = useState(SIGNUP_AVATARS[0]);
  
  const [error, setError] = useState('');
  const [isOfflineMode, setIsOfflineMode] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsOfflineMode(false);

    if (!email.trim() || !password.trim()) {
      setError('Please fill in all required fields.');
      return;
    }

    if (isRegistering && !username.trim()) {
      setError('Please provide a display name.');
      return;
    }

    try {
      // 1. Try hitting the Node.js Express server + MongoDB backend
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const endpoint = isRegistering
        ? `${apiUrl}/api/auth/signup`
        : `${apiUrl}/api/auth/login`;

      const payload = isRegistering
        ? { name: username.trim(), email: email.toLowerCase().trim(), password, avatar, bio: bio.trim() }
        : { email: email.toLowerCase().trim(), password };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Server request failed.');
      }

      // Save secure JWT details
      localStorage.setItem('pulse_jwt_token', data.token);

      if (isRegistering) {
        onRegister(data.user);
      } else {
        onLogin(data.user);
      }

    } catch (err) {
      console.warn('API Connection failed, falling back to LocalStorage database:', err.message);
      
      // 2. Offline / LocalStorage Fallback Mechanism (for resilience)
      setIsOfflineMode(true);

      if (isRegistering) {
        const existing = accounts.find(
          (a) => a.email?.toLowerCase() === email.trim().toLowerCase()
        );
        if (existing) {
          setError('An account with this email already exists (Local Mode).');
          return;
        }

        const newAccount = {
          id: `user-${Date.now()}`,
          name: username.trim(),
          email: email.toLowerCase().trim(),
          password: password,
          avatar: avatar,
          bio: bio.trim() || 'No bio shared yet.'
        };
        
        onRegister(newAccount);
      } else {
        const account = accounts.find(
          (a) => a.email?.toLowerCase() === email.trim().toLowerCase() && a.password === password
        );

        if (!account) {
          setError('Invalid email or password (Local Mode).');
          return;
        }

        onLogin(account);
      }
    }
  };

  const handleQuickLogin = async (acc) => {
    const email = acc.email || `${acc.name.toLowerCase().split(' ')[0]}@pulse.com`;
    const password = 'seedpassword123';
    
    try {
      // 1. Attempt dynamic login on backend
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      let response = await fetch(`${apiUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      let data = await response.json();

      if (!response.ok) {
        // 2. If user doesn't exist yet on MongoDB, auto-register them
        response = await fetch(`${apiUrl}/api/auth/signup`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: acc.name,
            email: email,
            password: password,
            avatar: acc.avatar,
            bio: acc.bio || `Quick Demo Access profile for ${acc.name}.`
          })
        });
        
        data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || 'Failed to auto-register seed user');
        }
      }

      // Save valid backend session JWT
      localStorage.setItem('pulse_jwt_token', data.token);
      
      // Hydrate with correctly initialized database object
      const dbUser = {
        ...data.user,
        id: data.user.id || data.user._id
      };
      
      onLogin(dbUser);

    } catch (err) {
      console.warn('API Quick Login failed, falling back to Local Mode:', err.message);
      onLogin(acc);
    }
  };

  return (
    <div className="auth-panel">
      <div style={{ textAlign: 'center', marginBottom: '24px' }}>
        <h2 style={{ fontSize: '28px', color: 'var(--brand-violet-active)' }}>Pulse</h2>
        <p style={{ color: 'var(--text-muted)' }}>
          {isRegistering ? 'Create your social account' : 'Sign in to share and explore'}
        </p>
      </div>

      {isOfflineMode && (
        <div style={{
          background: 'rgba(245, 158, 11, 0.08)',
          border: '1px solid rgba(245, 158, 11, 0.2)',
          color: '#d97706',
          padding: '8px 12px',
          borderRadius: '8px',
          fontSize: '11px',
          marginBottom: '14px',
          textAlign: 'center',
          fontWeight: '600'
        }}>
          ⚠️ Offline Local Mode (Using LocalStorage)
        </div>
      )}

      {error && (
        <div style={{
          background: 'rgba(239, 68, 68, 0.08)',
          border: '1px solid rgba(239, 68, 68, 0.2)',
          color: '#ef4444',
          padding: '10px 14px',
          borderRadius: '8px',
          fontSize: '13px',
          marginBottom: '16px',
          textAlign: 'center'
        }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        
        {isRegistering && (
          <div>
            <div className="form-label">Display Name</div>
            <input
              type="text"
              className="pulse-input"
              placeholder="e.g. Elena Rodriguez"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
        )}

        <div>
          <div className="form-label">Email Address</div>
          <input
            type="email"
            className="pulse-input"
            placeholder="name@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div>
          <div className="form-label">Password</div>
          <input
            type="password"
            className="pulse-input"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        {isRegistering && (
          <>
            <div>
              <div className="form-label">Short Bio</div>
              <input
                type="text"
                className="pulse-input"
                placeholder="What do you do?"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
              />
            </div>

            <div>
              <div className="form-label">Select Avatar</div>
              <div className="avatar-grid-3">
                {SIGNUP_AVATARS.map((url) => (
                  <button
                    key={url}
                    type="button"
                    className={`avatar-grid-btn ${avatar === url ? 'active' : ''}`}
                    onClick={() => setAvatar(url)}
                    style={{ padding: '0', overflow: 'hidden' }}
                  >
                    <img src={url} alt="Avatar option" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        <button type="submit" className="pulse-btn pulse-btn-primary" style={{ width: '100%', padding: '12px', marginTop: '10px' }}>
          {isRegistering ? 'Create Account' : 'Sign In'}
        </button>
      </form>

      <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '13px', color: 'var(--text-muted)' }}>
        {isRegistering ? (
          <p>
            Already have an account?{' '}
            <button
              onClick={() => { setIsRegistering(false); setError(''); }}
              style={{ background: 'none', border: 'none', color: 'var(--brand-violet-active)', fontWeight: 'bold', cursor: 'pointer' }}
            >
              Sign In
            </button>
          </p>
        ) : (
          <p>
            New here?{' '}
            <button
              onClick={() => { setIsRegistering(true); setError(''); }}
              style={{ background: 'none', border: 'none', color: 'var(--brand-violet-active)', fontWeight: 'bold', cursor: 'pointer' }}
            >
              Register
            </button>
          </p>
        )}
      </div>

      {!isRegistering && accounts.length > 0 && (
        <div style={{ marginTop: '24px', borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
          <div className="form-label" style={{ textAlign: 'center', marginBottom: '10px' }}>Quick Demo Access</div>
          <div className="seed-logins-row">
            {accounts.slice(0, 3).map((acc) => (
              <div key={acc.id} className="seed-login-item" onClick={() => handleQuickLogin(acc)}>
                <div className="author-avatar" style={{ width: '32px', height: '32px' }}>
                  <img src={acc.avatar} alt={acc.name} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '13px', fontWeight: '700' }}>{acc.name}</span>
                  <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                    Email: {acc.email || `${acc.name.toLowerCase().split(' ')[0]}@pulse.com`}
                  </span>
                </div>
                <span style={{ marginLeft: 'auto', fontSize: '11px', fontWeight: 'bold', color: 'var(--brand-violet-active)' }}>
                  Login &rarr;
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
