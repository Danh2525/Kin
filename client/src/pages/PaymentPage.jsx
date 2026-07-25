import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Clock, ShieldCheck, CreditCard, QrCode, CheckCircle2, AlertTriangle, ArrowLeft } from 'lucide-react';
import { apiFetch } from '../services/api';

export default function PaymentPage() {
  const { bookingId } = useParams();
  const navigate = useNavigate();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeLeftSeconds, setTimeLeftSeconds] = useState(600); // 10 minutes default
  const [paymentMethod, setPaymentMethod] = useState('VNPAY');
  const [processing, setProcessing] = useState(false);
  const [ticketResult, setTicketResult] = useState(null);

  useEffect(() => {
    fetchBookingInfo();
  }, [bookingId]);

  const fetchBookingInfo = async () => {
    setLoading(true);
    try {
      const data = await apiFetch(`/bookings`);
      const found = (data.bookings || []).find(b => b.id === bookingId);
      if (found) {
        setBooking(found);
        if (found.autoUnlockAt) {
          const expiresAt = new Date(found.autoUnlockAt).getTime();
          const remaining = Math.max(0, Math.floor((expiresAt - Date.now()) / 1000));
          setTimeLeftSeconds(remaining);
        }
      }
    } catch (e) {
      console.error('Fetch booking error', e);
    } finally {
      setLoading(false);
    }
  };

  // Countdown timer effect
  useEffect(() => {
    if (timeLeftSeconds <= 0 || ticketResult) return;
    const timer = setInterval(() => {
      setTimeLeftSeconds(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          alert('Đã hết thời hạn 10 phút giữ chỗ. Khung giờ đã tự động được giải phóng!');
          navigate('/search');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeftSeconds, ticketResult]);

  const formatTimer = (totalSec) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // UC05: Pay deposit
  const handlePayDeposit = async () => {
    setProcessing(true);
    try {
      const res = await apiFetch(`/bookings/${bookingId}/pay`, {
        method: 'POST',
        body: JSON.stringify({ paymentMethod })
      });

      alert(res.message);
      setTicketResult(res.ticket || res.booking);
    } catch (e) {
      alert(e.message || 'Thanh toán thất bại.');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return <div className="container" style={{ padding: '5rem 0', textAlign: 'center', color: '#9ca3af' }}>Đang nạp thông tin thanh toán...</div>;
  }

  if (!booking) {
    return (
      <div className="container" style={{ padding: '5rem 0', textAlign: 'center' }}>
        <h2 style={{ color: '#fff' }}>Không tìm thấy đơn hàng!</h2>
        <button onClick={() => navigate('/search')} className="btn-secondary" style={{ marginTop: '1rem' }}>Quay lại tìm sân</button>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '2.5rem 1.5rem', maxWidth: '800px' }}>
      
      {/* If Payment completed, show BM02 Ticket Card */}
      {ticketResult ? (
        <div className="glass-panel" style={{ padding: '2.5rem', textAlign: 'center', borderTop: '4px solid #10b981' }}>
          <CheckCircle2 size={64} color="#10b981" style={{ margin: '0 auto 1rem' }} />
          <h1 style={{ color: '#fff', fontSize: '2rem', marginBottom: '0.5rem' }}>Đặt Sân & Thanh Toán Cọc Thành Công!</h1>
          <p style={{ color: '#9ca3af', marginBottom: '2rem' }}>Vé Đặt Sân trực tuyến đã được kích hoạt. Vui lòng đưa mã QR bên dưới cho chủ sân khi bàn giao sân.</p>

          {/* BM02 Ticket Component */}
          <div style={{
            background: '#090d16',
            border: '2px dashed #10b981',
            borderRadius: '16px',
            padding: '2rem',
            maxWidth: '480px',
            margin: '0 auto 2rem',
            textAlign: 'left',
            position: 'relative'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '1rem', marginBottom: '1rem' }}>
              <div>
                <span style={{ fontSize: '0.75rem', color: '#9ca3af', textTransform: 'uppercase' }}>MÃ VÉ ĐẶT</span>
                <div style={{ fontSize: '1.25rem', fontWeight: '800', color: '#10b981' }}>{ticketResult.ticketCode || booking.ticketCode}</div>
              </div>
              <span className="badge badge-success" style={{ alignSelf: 'center' }}>Đã Cọc (30%)</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', fontSize: '0.875rem', color: '#d1d5db', marginBottom: '1.5rem' }}>
              <div>
                <span style={{ color: '#9ca3af', display: 'block', fontSize: '0.75rem' }}>Khách hàng</span>
                <strong>{booking.customerName}</strong>
              </div>
              <div>
                <span style={{ color: '#9ca3af', display: 'block', fontSize: '0.75rem' }}>Tên cụm sân</span>
                <strong>{booking.venueName}</strong>
              </div>
              <div>
                <span style={{ color: '#9ca3af', display: 'block', fontSize: '0.75rem' }}>Sân & Khung giờ</span>
                <strong>{booking.pitchName} | {booking.timeSlot}</strong>
              </div>
              <div>
                <span style={{ color: '#9ca3af', display: 'block', fontSize: '0.75rem' }}>Ngày đá</span>
                <strong>{booking.date}</strong>
              </div>
            </div>

            {/* Simulated QR Code Canvas */}
            <div style={{ textAlign: 'center', background: '#fff', padding: '1rem', borderRadius: '12px', width: '160px', margin: '0 auto' }}>
              <div style={{ fontSize: '3rem' }}>📱</div>
              <div style={{ fontSize: '0.65rem', color: '#000', fontWeight: '700', fontFamily: 'monospace' }}>
                {booking.ticketCode}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <button onClick={() => navigate('/my-bookings')} className="btn-primary">
              Xem lịch sử đặt sân của tôi
            </button>
            <button onClick={() => navigate('/community')} className="btn-secondary">
              Đăng tin ghép kèo ngay
            </button>
          </div>
        </div>
      ) : (
        /* Payment Checkout Form with Countdown Timer (QD03) */
        <div>
          <button onClick={() => navigate('/search')} className="btn-secondary" style={{ marginBottom: '1.5rem', padding: '0.4rem 1rem', fontSize: '0.85rem' }}>
            <ArrowLeft size={16} /> Quay lại
          </button>

          {/* Countdown Warning Bar */}
          <div className="glass-panel" style={{
            padding: '1.25rem 1.5rem',
            marginBottom: '1.5rem',
            background: 'rgba(251, 191, 36, 0.12)',
            border: '1px solid rgba(251, 191, 36, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <Clock size={24} color="#fbbf24" />
              <div>
                <strong style={{ color: '#fbbf24', display: 'block', fontSize: '0.95rem' }}>Thời gian giữ chỗ tạm thời</strong>
                <span style={{ color: '#d1d5db', fontSize: '0.825rem' }}>Khung giờ tự giải phóng nếu không thanh toán cọc trong thời hạn.</span>
              </div>
            </div>
            <div style={{ fontSize: '1.8rem', fontWeight: '800', color: '#fbbf24', fontFamily: 'monospace' }}>
              {formatTimer(timeLeftSeconds)}
            </div>
          </div>

          {/* Booking Summary */}
          <div className="glass-panel" style={{ padding: '2rem', marginBottom: '1.5rem' }}>
            <h2 style={{ color: '#fff', fontSize: '1.4rem', fontWeight: '800', marginBottom: '1rem' }}>
              Xác Nhận Đơn Đặt Sân & Đặt Cọc
            </h2>

            <div style={{ background: 'rgba(255,255,255,0.03)', padding: '1.25rem', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#9ca3af' }}>Cụm sân:</span>
                <strong style={{ color: '#fff' }}>{booking.venueName}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#9ca3af' }}>Khung giờ thuê:</span>
                <strong style={{ color: '#10b981' }}>{booking.pitchName} | {booking.timeSlot} ({booking.date})</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#9ca3af' }}>Tổng tiền khung giờ:</span>
                <span style={{ color: '#fff', fontWeight: '600' }}>{booking.totalPrice.toLocaleString('vi-VN')} đ</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '0.75rem' }}>
                <span style={{ color: '#fff', fontWeight: '700' }}>Tiền cọc tối thiểu ({booking.depositRate}%):</span>
                <strong style={{ color: '#10b981', fontSize: '1.4rem' }}>{booking.depositAmount.toLocaleString('vi-VN')} đ</strong>
              </div>
            </div>

            {/* Payment Method Selector */}
            <h3 style={{ color: '#fff', fontSize: '1.05rem', fontWeight: '700', marginBottom: '1rem' }}>
              Chọn phương thức thanh toán
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
              <div
                className="glass-card"
                style={{
                  padding: '1.25rem',
                  border: paymentMethod === 'VNPAY' ? '2px solid #10b981' : '1px solid var(--border)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem'
                }}
                onClick={() => setPaymentMethod('VNPAY')}
              >
                <CreditCard size={24} color="#10b981" />
                <div>
                  <strong style={{ color: '#fff', display: 'block', fontSize: '0.95rem' }}>Cổng VNPAY (ATM/QR)</strong>
                  <span style={{ color: '#9ca3af', fontSize: '0.75rem' }}>Thanh toán qua quét mã QR Bank</span>
                </div>
              </div>

              <div
                className="glass-card"
                style={{
                  padding: '1.25rem',
                  border: paymentMethod === 'MOMO' ? '2px solid #10b981' : '1px solid var(--border)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem'
                }}
                onClick={() => setPaymentMethod('MOMO')}
              >
                <span style={{ fontSize: '1.4rem' }}>📱</span>
                <div>
                  <strong style={{ color: '#fff', display: 'block', fontSize: '0.95rem' }}>Ví Điện Tử MoMo</strong>
                  <span style={{ color: '#9ca3af', fontSize: '0.75rem' }}>Thanh toán tức thì trong 3s</span>
                </div>
              </div>
            </div>

            <button
              onClick={handlePayDeposit}
              disabled={processing}
              className="btn-primary"
              style={{ width: '100%', padding: '1rem', fontSize: '1.1rem', justifyContent: 'center' }}
            >
              {processing ? 'Đang xử lý giao dịch...' : `Thanh toán cọc ${booking.depositAmount.toLocaleString('vi-VN')} đ ngay`}
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
