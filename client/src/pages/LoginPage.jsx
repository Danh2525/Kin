import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Phone, Lock, AlertCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { apiFetch } from '../services/api';

const REMEMBER_KEY = 'matchday_remembered_credentials';

export default function LoginPage() {
  const navigate = useNavigate();
  const { user, login } = useAuth();

  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);

  // Load remembered credentials on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(REMEMBER_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.phone && parsed.password) {
          setPhone(parsed.phone);
          setPassword(parsed.password);
          setRememberMe(true);
        }
      }
    } catch (e) {
      console.error('Failed to load remembered credentials', e);
    }
  }, []);

  // If already logged in, redirect automatically to their appropriate dashboard
  useEffect(() => {
    if (user) {
      if (user.role === 'owner') navigate('/owner/dashboard');
      else if (user.role === 'admin') navigate('/admin/dashboard');
      else navigate('/search');
    }
  }, [user, navigate]);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);

    try {
      const data = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ phone, password })
      });

      // Handle Remember Password checkbox
      if (rememberMe) {
        localStorage.setItem(REMEMBER_KEY, JSON.stringify({ phone, password }));
      } else {
        localStorage.removeItem(REMEMBER_KEY);
      }

      login(data.user, data.token);

      // Redirect immediately to the appropriate interface based on User Role
      if (data.user.role === 'owner') {
        navigate('/owner/dashboard');
      } else if (data.user.role === 'admin') {
        navigate('/admin/dashboard');
      } else {
        navigate('/search');
      }
    } catch (e) {
      setErrorMessage(e.message || 'Số điện thoại hoặc Mật khẩu không chính xác.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ padding: '3.5rem 1.5rem', maxWidth: '480px' }}>
      <div className="glass-panel" style={{ padding: '2.5rem' }}>
        
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            width: '56px',
            height: '56px',
            borderRadius: '16px',
            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '2rem',
            marginBottom: '0.75rem',
            boxShadow: '0 0 20px rgba(16, 185, 129, 0.4)'
          }}>
            ⚽
          </div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: '800', color: '#fff' }}>
            Đăng Nhập MatchDay
          </h1>
          <p style={{ color: '#9ca3af', fontSize: '0.875rem', marginTop: '0.25rem' }}>
            Truy cập hệ thống Đặt sân & Ghép kèo bóng đá
          </p>
        </div>

        {errorMessage && (
          <div style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#f87171', padding: '0.8rem', borderRadius: '10px', fontSize: '0.85rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <AlertCircle size={18} /> {errorMessage}
          </div>
        )}

        <form onSubmit={handleLoginSubmit}>
          
          <div className="input-group">
            <label><Phone size={14} /> Số điện thoại / Email</label>
            <input
              type="text"
              className="input-control"
              placeholder="Nhập số điện thoại hoặc email"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          </div>

          <div className="input-group">
            <label><Lock size={14} /> Mật khẩu</label>
            <input
              type="password"
              className="input-control"
              placeholder="Nhập mật khẩu"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {/* Remember Password & Forgot Password row */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', fontSize: '0.875rem' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', color: '#d1d5db', userSelect: 'none' }}>
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                style={{ width: '16px', height: '16px', accentColor: '#10b981', cursor: 'pointer' }}
              />
              <span>Ghi nhớ mật khẩu</span>
            </label>

            <Link to="/forgot-password" style={{ color: '#10b981', fontWeight: '600', textDecoration: 'none' }}>
              Quên mật khẩu?
            </Link>
          </div>

          <button type="submit" disabled={loading} className="btn-primary" style={{ width: '100%', padding: '0.9rem', fontSize: '1rem', justifyContent: 'center' }}>
            {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1.75rem', fontSize: '0.875rem', color: '#9ca3af' }}>
          Chưa có tài khoản? <Link to="/register" style={{ color: '#10b981', fontWeight: '700' }}>Đăng ký ngay</Link>
        </div>

      </div>
    </div>
  );
}
