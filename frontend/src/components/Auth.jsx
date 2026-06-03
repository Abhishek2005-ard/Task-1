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
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [bio, setBio] = useState('');
  const [avatar, setAvatar] = useState(SIGNUP_AVATARS[0]);
  
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Please fill in all required fields.');
      return;
    }

    if (isRegistering && !username.trim()) {
      setError('Please provide a display name.');
      return;
    }

    try {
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

      localStorage.setItem('pulse_jwt_token', data.token);

      if (isRegistering) {
        onRegister(data.user);
      } else {
        onLogin(data.user);
      }

    } catch (err) {
      setError(err.message || 'Connection failed.');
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
    </div>
  );
}
