import React, { useState } from 'react';
import {
  Lock, Mail, User, KeyRound, ArrowRight,
  AlertCircle, CheckCircle2, Eye, EyeOff, Sparkles
} from 'lucide-react';
import { authApi } from '../services/api';

export default function Login({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const switchMode = (register) => {
    setIsRegister(register);
    setError('');
    setSuccess('');
    setUsername('');
    setEmail('');
    setFullName('');
    setPassword('');
    setConfirm('');
  };

  const handleQuickDemo = () => {
    setUsername('admin');
    setPassword('admin123');
    setError('');
    setSuccess('Demo credentials loaded');
    setTimeout(() => setSuccess(''), 2500);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (isRegister) {
      if (password !== confirm) {
        setError('Passwords do not match');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters');
        return;
      }
    }

    setIsLoading(true);
    try {
      if (isRegister) {
        const data = await authApi.register(username, email, password, fullName);
        setSuccess('Account created!');
        setTimeout(() => onLogin(data.user), 600);
      } else {
        const data = await authApi.login(username, password);
        setSuccess('Login successful!');
        setTimeout(() => onLogin(data.user), 500);
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        width: '100%',
        backgroundImage: "url('/samples/clean_construction_bg.jpg')",
        backgroundPosition: 'center',
        backgroundSize: 'cover',
        backgroundRepeat: 'no-repeat',
        backgroundAttachment: 'fixed',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 16px',
        position: 'relative',
        fontFamily: "'Inter', sans-serif",
      }}
    >
      {/* Main Login Card */}
      <div
        style={{
          maxWidth: '420px',
          width: '100%',
          background: 'rgba(255, 255, 255, 0.98)',
          borderRadius: '24px',
          padding: '34px 28px',
          boxShadow: '0 25px 60px rgba(0, 0, 0, 0.35)',
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
          zIndex: 10,
        }}
      >
        {/* Brand Header */}
        <div style={{ textAlign: 'center' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 58,
              height: 58,
              borderRadius: 18,
              background: '#ffffff',
              border: '2px solid #a7f3d0',
              boxShadow: '0 4px 14px rgba(16, 185, 129, 0.15)',
              padding: 6,
              marginBottom: 10,
            }}
          >
            <img
              src="/logo.png"
              alt="SafeGuard AI Logo"
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
            />
          </div>

          <h1
            style={{
              fontSize: 24,
              fontWeight: 900,
              color: '#0f172a',
              letterSpacing: '-0.4px',
              margin: 0,
            }}
          >
            SafeGuard <span style={{ color: '#059669' }}>AI</span>
          </h1>
        </div>

        {/* Tab Selector (Sign In vs Create Account) */}
        <div
          style={{
            display: 'flex',
            background: '#f1f5f9',
            padding: 4,
            borderRadius: 12,
          }}
        >
          <button
            type="button"
            onClick={() => switchMode(false)}
            style={{
              flex: 1,
              padding: '8px 12px',
              borderRadius: 9,
              border: 'none',
              background: !isRegister ? '#059669' : 'transparent',
              color: !isRegister ? '#ffffff' : '#64748b',
              fontWeight: 700,
              fontSize: 12,
              cursor: 'pointer',
              boxShadow: !isRegister ? '0 2px 6px rgba(5, 150, 105, 0.25)' : 'none',
              transition: 'all 0.2s ease',
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => switchMode(true)}
            style={{
              flex: 1,
              padding: '8px 12px',
              borderRadius: 9,
              border: 'none',
              background: isRegister ? '#059669' : 'transparent',
              color: isRegister ? '#ffffff' : '#64748b',
              fontWeight: 700,
              fontSize: 12,
              cursor: 'pointer',
              boxShadow: isRegister ? '0 2px 6px rgba(5, 150, 105, 0.25)' : 'none',
              transition: 'all 0.2s ease',
            }}
          >
            Create Account
          </button>
        </div>

        {/* Quick Demo Button (Only in Sign In Mode) */}
        {!isRegister && (
          <button
            type="button"
            onClick={handleQuickDemo}
            style={{
              width: '100%',
              padding: '8px 12px',
              borderRadius: 10,
              background: '#f8fafc',
              border: '1px dashed #cbd5e1',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#059669';
              e.currentTarget.style.background = '#f0fdf4';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#cbd5e1';
              e.currentTarget.style.background = '#f8fafc';
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 700, color: '#334155' }}>
              <Sparkles style={{ width: 14, height: 14, color: '#059669' }} />
              <span>Demo Login</span>
            </div>
            <span style={{ fontSize: 10, color: '#059669', fontWeight: 700, fontFamily: 'monospace' }}>
              admin / admin123
            </span>
          </button>
        )}

        {/* Authentication Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {isRegister && (
            <>
              <div>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                  Full Name
                </label>
                <div style={{ position: 'relative' }}>
                  <User style={{ width: 16, height: 16, color: '#94a3b8', position: 'absolute', left: 12, top: 11 }} />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Sarah Chen"
                    style={{
                      width: '100%',
                      background: '#f8fafc',
                      border: '1px solid #cbd5e1',
                      borderRadius: 10,
                      padding: '9px 12px 9px 38px',
                      fontSize: 12,
                      color: '#0f172a',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                    onFocus={(e) => (e.target.style.borderColor = '#059669')}
                    onBlur={(e) => (e.target.style.borderColor = '#cbd5e1')}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                  Email Address
                </label>
                <div style={{ position: 'relative' }}>
                  <Mail style={{ width: 16, height: 16, color: '#94a3b8', position: 'absolute', left: 12, top: 11 }} />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@enterprise.com"
                    style={{
                      width: '100%',
                      background: '#f8fafc',
                      border: '1px solid #cbd5e1',
                      borderRadius: 10,
                      padding: '9px 12px 9px 38px',
                      fontSize: 12,
                      color: '#0f172a',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                    onFocus={(e) => (e.target.style.borderColor = '#059669')}
                    onBlur={(e) => (e.target.style.borderColor = '#cbd5e1')}
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
              Username
            </label>
            <div style={{ position: 'relative' }}>
              <User style={{ width: 16, height: 16, color: '#94a3b8', position: 'absolute', left: 12, top: 11 }} />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username"
                style={{
                  width: '100%',
                  background: '#f8fafc',
                  border: '1px solid #cbd5e1',
                  borderRadius: 10,
                  padding: '9px 12px 9px 38px',
                  fontSize: 12,
                  color: '#0f172a',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
                onFocus={(e) => (e.target.style.borderColor = '#059669')}
                onBlur={(e) => (e.target.style.borderColor = '#cbd5e1')}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <Lock style={{ width: 16, height: 16, color: '#94a3b8', position: 'absolute', left: 12, top: 11 }} />
              <input
                type={showPw ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                style={{
                  width: '100%',
                  background: '#f8fafc',
                  border: '1px solid #cbd5e1',
                  borderRadius: 10,
                  padding: '9px 38px 9px 38px',
                  fontSize: 12,
                  color: '#0f172a',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
                onFocus={(e) => (e.target.style.borderColor = '#059669')}
                onBlur={(e) => (e.target.style.borderColor = '#cbd5e1')}
              />
              <button
                type="button"
                onClick={() => setShowPw((v) => !v)}
                style={{
                  position: 'absolute',
                  right: 12,
                  top: 10,
                  background: 'none',
                  border: 'none',
                  color: '#94a3b8',
                  cursor: 'pointer',
                  padding: 0,
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                {showPw ? <EyeOff style={{ width: 16, height: 16 }} /> : <Eye style={{ width: 16, height: 16 }} />}
              </button>
            </div>
          </div>

          {isRegister && (
            <div>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                Confirm Password
              </label>
              <div style={{ position: 'relative' }}>
                <KeyRound style={{ width: 16, height: 16, color: '#94a3b8', position: 'absolute', left: 12, top: 11 }} />
                <input
                  type={showPw ? 'text' : 'password'}
                  required
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  placeholder="Re-enter password"
                  style={{
                    width: '100%',
                    background: '#f8fafc',
                    border: '1px solid #cbd5e1',
                    borderRadius: 10,
                    padding: '9px 12px 9px 38px',
                    fontSize: 12,
                    color: '#0f172a',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                  onFocus={(e) => (e.target.style.borderColor = '#059669')}
                  onBlur={(e) => (e.target.style.borderColor = '#cbd5e1')}
                />
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div
              style={{
                padding: '9px 12px',
                borderRadius: 10,
                background: '#fef2f2',
                border: '1px solid #fecaca',
                color: '#b91c1c',
                fontSize: 11,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <AlertCircle style={{ width: 15, height: 15, flexShrink: 0, color: '#ef4444' }} />
              <span>{error}</span>
            </div>
          )}

          {/* Success Message */}
          {success && (
            <div
              style={{
                padding: '9px 12px',
                borderRadius: 10,
                background: '#ecfdf5',
                border: '1px solid #a7f3d0',
                color: '#065f46',
                fontSize: 11,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <CheckCircle2 style={{ width: 15, height: 15, flexShrink: 0, color: '#059669' }} />
              <span>{success}</span>
            </div>
          )}

          {/* Action Button */}
          <button
            type="submit"
            disabled={isLoading}
            style={{
              marginTop: 4,
              padding: '11px 18px',
              borderRadius: 12,
              border: 'none',
              background: 'linear-gradient(135deg, #059669 0%, #0d9488 50%, #0284c7 100%)',
              color: '#ffffff',
              fontWeight: 700,
              fontSize: 13,
              cursor: isLoading ? 'not-allowed' : 'pointer',
              boxShadow: '0 4px 14px rgba(5, 150, 105, 0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              transition: 'all 0.2s ease',
              opacity: isLoading ? 0.75 : 1,
            }}
          >
            {isLoading ? (
              <span>{isRegister ? 'Creating Account...' : 'Signing In...'}</span>
            ) : (
              <>
                <span>{isRegister ? 'Create Account' : 'Sign In'}</span>
                <ArrowRight style={{ width: 16, height: 16 }} />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
