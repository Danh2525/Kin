import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Phone, Lock, KeyRound, AlertCircle, CheckCircle2, ArrowLeft, ShieldCheck } from 'lucide-react';
import { apiFetch } from '../services/api';

export default function ForgotPasswordPage() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1); // 1: Send OTP, 2: Reset Password
  const [target, setTarget] = useState(''); // phone or email
  const [otpCode, setOtpCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);

  // Step 1: Request Verification Code
  const handleRequestOtp = (e) => {
    e.preventDefault();
    setErrorMessage('');
    if (!target.trim()) {
      setErrorMessage('Vui lòng nhập Số điện thoại hoặc Email đã đăng ký.');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setStep(2);
      // Pre-fill mock OTP for smooth testing experience
      setOtpCode('123456');
    }, 600);
  };

  // Step 2: Submit Reset Password
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (otpCode.trim() !== '123456') {
      setErrorMessage('Mã xác thực OTP không chính xác. Mã thử nghiệm là: 123456');
      return;
    }

    if (newPassword.length < 6) {
      setErrorMessage('Mật khẩu mới phải có ít nhất 6 ký tự.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage('Mật khẩu xác nhận không trùng khớp.');
      return;
    }

    setLoading(true);
    try {
      const res = await apiFetch('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({
          target: target.trim(),
          newPassword
        })
      });

      setSuccessMessage(res.message || 'Đặt lại mật khẩu thành công!');
    } catch (err) {
      setErrorMessage(err.message || 'Không thể đặt lại mật khẩu.');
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
            fontSize: '1.8rem',
            marginBottom: '0.75rem',
            boxShadow: '0 0 20px rgba(16, 185, 129, 0.4)'
          }}>
            🔑
          </div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: '800', color: '#fff' }}>
            Khôi Phục Mật Khẩu
          </h1>
          <p style={{ color: '#9ca3af', fontSize: '0.875rem', marginTop: '0.25rem' }}>
            Đặt lại mật khẩu cho tài khoản MatchDay của bạn
          </p>
        </div>

        {/* Success View */}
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
              Đặt Lại Mật Khẩu Thành Công!
            </h2>

            <p style={{ color: '#d1d5db', fontSize: '0.9rem', lineHeight: '1.6', marginBottom: '2rem' }}>
              Mật khẩu mới của bạn đã được cập nhật vào CSDL. Vui lòng đăng nhập lại để tiếp tục.
            </p>

            <button
              onClick={() => navigate('/login')}
              className="btn-primary"
              style={{ width: '100%', padding: '0.9rem', fontSize: '1rem', justifyContent: 'center' }}
            >
              Đăng nhập ngay
            </button>
          </div>
        ) : (
          <>
            {errorMessage && (
              <div style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#f87171', padding: '0.8rem', borderRadius: '10px', fontSize: '0.85rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <AlertCircle size={18} /> {errorMessage}
              </div>
            )}

            {step === 1 ? (
              <form onSubmit={handleRequestOtp}>
                <div className="input-group">
                  <label><Phone size={14} /> Số điện thoại / Email đăng ký</label>
                  <input
                    type="text"
                    className="input-control"
                    placeholder="Nhập 0988888888 hoặc email"
                    value={target}
                    onChange={(e) => setTarget(e.target.value)}
                    required
                  />
                </div>

                <button type="submit" disabled={loading} className="btn-primary" style={{ width: '100%', padding: '0.9rem', fontSize: '1rem', justifyContent: 'center', marginTop: '0.5rem' }}>
                  {loading ? 'Đang gửi mã...' : 'Nhận mã xác minh OTP'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleResetPassword}>
                <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', color: '#34d399', padding: '0.75rem', borderRadius: '8px', fontSize: '0.8rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <ShieldCheck size={16} /> Mã OTP thử nghiệm đã sẵn sàng: <strong>123456</strong>
                </div>

                <div className="input-group">
                  <label><KeyRound size={14} /> Mã xác minh OTP (6 chữ số)</label>
                  <input
                    type="text"
                    className="input-control"
                    placeholder="123456"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    required
                  />
                </div>

                <div className="input-group">
                  <label><Lock size={14} /> Mật khẩu mới</label>
                  <input
                    type="password"
                    className="input-control"
                    placeholder="Nhập mật khẩu mới"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                  />
                </div>

                <div className="input-group">
                  <label><Lock size={14} /> Xác nhận mật khẩu mới</label>
                  <input
                    type="password"
                    className="input-control"
                    placeholder="Nhập lại mật khẩu mới"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                </div>

                <button type="submit" disabled={loading} className="btn-primary" style={{ width: '100%', padding: '0.9rem', fontSize: '1rem', justifyContent: 'center', marginTop: '0.5rem' }}>
                  {loading ? 'Đang cập nhật...' : 'Xác nhận đặt lại mật khẩu'}
                </button>

                <button type="button" onClick={() => setStep(1)} className="btn-secondary" style={{ width: '100%', padding: '0.6rem', fontSize: '0.85rem', justifyContent: 'center', marginTop: '0.75rem' }}>
                  <ArrowLeft size={14} /> Thay đổi SĐT / Email
                </button>
              </form>
            )}

            <div style={{ textAlign: 'center', marginTop: '1.75rem', fontSize: '0.875rem', color: '#9ca3af' }}>
              Quay lại? <Link to="/login" style={{ color: '#10b981', fontWeight: '700' }}>Đăng nhập ngay</Link>
            </div>
          </>
        )}

      </div>
    </div>
  );
}
