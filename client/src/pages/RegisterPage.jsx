import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Phone, Lock, Mail, AlertCircle, CheckCircle2, ArrowRight } from 'lucide-react';
import { apiFetch } from '../services/api';

export default function RegisterPage() {
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    setLoading(true);

    try {
      const data = await apiFetch('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, phone, email, password, role: 'customer' })
      });

      // Do NOT log in automatically; display success notification
      setSuccessMessage('Đăng ký tài khoản thành công! Vui lòng sử dụng số điện thoại và mật khẩu vừa tạo để đăng nhập.');
    } catch (e) {
      setErrorMessage(e.message || 'Không thể đăng ký tài khoản.');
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
            Đăng Ký Tài Khoản
          </h1>
          <p style={{ color: '#9ca3af', fontSize: '0.875rem', marginTop: '0.25rem' }}>
            Tạo tài khoản người dùng MatchDay
          </p>
        </div>

        {/* Success View after Registration */}
        {successMessage ? (
          <div style={{ textAlign: 'center', padding: '1rem 0' }}>
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              background: 'rgba(16, 185, 129, 0.15)',
              border: '2px solid #10b981',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '1.25rem'
            }}>
              <CheckCircle2 size={36} color="#10b981" />
            </div>

            <h2 style={{ color: '#fff', fontSize: '1.3rem', fontWeight: '800', marginBottom: '0.75rem' }}>
              Đăng Ký Thành Công!
            </h2>

            <p style={{ color: '#d1d5db', fontSize: '0.9rem', lineHeight: '1.6', marginBottom: '2rem' }}>
              Tài khoản của bạn đã được tạo thành công trên hệ thống. Vui lòng đăng nhập để bắt đầu đặt sân và trải nghiệm dịch vụ.
            </p>

            <button
              onClick={() => navigate('/login')}
              className="btn-primary"
              style={{ width: '100%', padding: '0.9rem', fontSize: '1rem', justifyContent: 'center' }}
            >
              Chuyển đến trang Đăng nhập <ArrowRight size={18} />
            </button>
          </div>
        ) : (
          <>
            {errorMessage && (
              <div style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#f87171', padding: '0.8rem', borderRadius: '10px', fontSize: '0.85rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <AlertCircle size={18} /> {errorMessage}
              </div>
            )}

            <form onSubmit={handleRegister}>
              
              <div className="input-group">
                <label><User size={14} /> Họ và tên</label>
                <input
                  type="text"
                  className="input-control"
                  placeholder="Nguyễn Văn A"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="input-group">
                <label><Phone size={14} /> Số điện thoại</label>
                <input
                  type="text"
                  className="input-control"
                  placeholder="0912345678"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>

              <div className="input-group">
                <label><Mail size={14} /> Email (Không bắt buộc)</label>
                <input
                  type="email"
                  className="input-control"
                  placeholder="nguyenvana@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="input-group">
                <label><Lock size={14} /> Mật khẩu</label>
                <input
                  type="password"
                  className="input-control"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <button type="submit" disabled={loading} className="btn-primary" style={{ width: '100%', padding: '0.9rem', fontSize: '1rem', justifyContent: 'center', marginTop: '0.5rem' }}>
                {loading ? 'Đang tạo tài khoản...' : 'Đăng ký tài khoản'}
              </button>
            </form>

            <div style={{ textAlign: 'center', marginTop: '1.75rem', fontSize: '0.875rem', color: '#9ca3af' }}>
              Đã có tài khoản? <Link to="/login" style={{ color: '#10b981', fontWeight: '700' }}>Đăng nhập ngay</Link>
            </div>
          </>
        )}

      </div>
    </div>
  );
}
