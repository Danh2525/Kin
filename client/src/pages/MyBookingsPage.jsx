import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Ticket, Calendar, Clock, MapPin, AlertCircle, XCircle, Users, QrCode, CheckCircle2 } from 'lucide-react';
import { apiFetch } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

export default function MyBookingsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicketForQR, setSelectedTicketForQR] = useState(null);
  const [cancellingBooking, setCancellingBooking] = useState(null);
  const [cancelReason, setCancelReason] = useState('');

  useEffect(() => {
    fetchMyBookings();
  }, []);

  const fetchMyBookings = async () => {
    setLoading(true);
    try {
      const data = await apiFetch('/bookings');
      setBookings(data.bookings || []);
    } catch (e) {
      console.error('Fetch my bookings error', e);
    } finally {
      setLoading(false);
    }
  };

  // UC06: Cancel booking & Refund calculation
  const handleCancelBooking = async (e) => {
    e.preventDefault();
    if (!cancellingBooking) return;

    try {
      const res = await apiFetch(`/bookings/${cancellingBooking.id}/cancel`, {
        method: 'POST',
        body: JSON.stringify({ reason: cancelReason })
      });

      alert(res.message);
      setCancellingBooking(null);
      setCancelReason('');
      fetchMyBookings();
    } catch (e) {
      alert(e.message || 'Không thể hủy đơn đặt sân này.');
    }
  };

  return (
    <div className="container" style={{ padding: '2.5rem 1.5rem' }}>
      
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2.2rem', fontWeight: '800', color: '#fff', marginBottom: '0.5rem' }}>
          Quản Lý Vé Đặt Sân & Lịch Sử
        </h1>
        <p style={{ color: '#9ca3af', fontSize: '1rem' }}>
          Xem thông tin vé đặt, xuất mã QR nhận sân hoặc yêu cầu hủy lịch hoàn cọc theo quy định 24h.
        </p>
      </div>

      {loading ? (
        <div style={{ textTransform: 'uppercase', color: '#9ca3af', textAlign: 'center', padding: '4rem' }}>Đang tải lịch sử vé đặt sân...</div>
      ) : bookings.length === 0 ? (
        <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center' }}>
          <Ticket size={48} color="#9ca3af" style={{ margin: '0 auto 1rem' }} />
          <h3 style={{ color: '#fff', marginBottom: '0.5rem' }}>Bạn chưa có vé đặt sân nào!</h3>
          <p style={{ color: '#9ca3af', fontSize: '0.9rem', marginBottom: '1.5rem' }}>Hãy tra cứu khung giờ sân trống và đặt cọc ngay để bắt đầu trận đấu.</p>
          <button onClick={() => navigate('/search')} className="btn-primary">
            Tra cứu và đặt sân ngay
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem' }}>
          {bookings.map((b) => {
            const isDeposited = b.status === 'DEPOSITED';
            const isCompleted = b.status === 'COMPLETED';
            const isCancelled = b.status === 'CANCELLED';

            return (
              <div key={b.id} className="glass-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '0.75rem', marginBottom: '1rem' }}>
                    <div>
                      <span style={{ fontSize: '0.75rem', color: '#9ca3af' }}>MÃ VÉ</span>
                      <div style={{ fontSize: '1.1rem', fontWeight: '800', color: '#10b981' }}>{b.ticketCode}</div>
                    </div>
                    <span className={`badge ${isDeposited ? 'badge-success' : isCancelled ? 'badge-danger' : 'badge-info'}`}>
                      {isDeposited ? 'ĐÃ ĐẶT CỌC 30%' : isCancelled ? 'ĐÃ HỦY LỊCH' : 'ĐANG SỬ DỤNG'}
                    </span>
                  </div>

                  <h3 style={{ color: '#fff', fontSize: '1.15rem', marginBottom: '0.5rem' }}>{b.venueName}</h3>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', color: '#d1d5db', fontSize: '0.875rem', marginBottom: '1.25rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Clock size={16} color="#10b981" /> <strong>{b.pitchName} | {b.timeSlot}</strong></div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Calendar size={16} color="#10b981" /> Ngày đá: {b.date}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Ticket size={16} color="#10b981" /> Tiền cọc đã trả: <strong style={{ color: '#10b981' }}>{b.depositAmount?.toLocaleString('vi-VN')} đ</strong></div>
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '1rem' }}>
                  {isDeposited && (
                    <>
                      <button onClick={() => setSelectedTicketForQR(b)} className="btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>
                        📱 Xem Mã QR nhận sân
                      </button>

                      <button onClick={() => navigate('/community')} className="btn-primary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>
                        <Users size={14} /> Ghép Kèo
                      </button>

                      <button onClick={() => setCancellingBooking(b)} className="btn-danger" style={{ fontSize: '0.8rem' }}>
                        Hủy lịch
                      </button>
                    </>
                  )}

                  {isCancelled && (
                    <span style={{ fontSize: '0.8rem', color: '#ef4444', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <AlertCircle size={14} /> Đơn hàng đã hủy
                    </span>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* QR Code Ticket Modal */}
      {selectedTicketForQR && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', zIndex: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <div className="glass-panel" style={{ padding: '2rem', maxWidth: '420px', width: '100%', textAlign: 'center', background: '#0f172a' }}>
            <h3 style={{ color: '#fff', fontSize: '1.25rem', marginBottom: '0.5rem' }}>Vé Đặt Sân Trực Tuyến</h3>
            <p style={{ color: '#9ca3af', fontSize: '0.85rem', marginBottom: '1.5rem' }}>Xuất trình mã QR này cho nhân viên cụm sân để quét check-in.</p>

            <div style={{ background: '#fff', padding: '1.5rem', borderRadius: '16px', display: 'inline-block', marginBottom: '1.5rem' }}>
              <div style={{ fontSize: '5rem', lineHeight: 1 }}>📱</div>
              <div style={{ color: '#000', fontWeight: '800', fontSize: '1.1rem', marginTop: '0.5rem', fontFamily: 'monospace' }}>
                {selectedTicketForQR.ticketCode}
              </div>
            </div>

            <div style={{ textAlign: 'left', fontSize: '0.85rem', color: '#d1d5db', background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '10px', marginBottom: '1.5rem' }}>
              <div>Sân: <strong>{selectedTicketForQR.venueName} ({selectedTicketForQR.pitchName})</strong></div>
              <div>Khung giờ: <strong>{selectedTicketForQR.timeSlot}</strong></div>
              <div>Ngày: <strong>{selectedTicketForQR.date}</strong></div>
            </div>

            <button onClick={() => setSelectedTicketForQR(null)} className="btn-secondary" style={{ width: '100%', justifyContent: 'center' }}>
              Đóng cửa sổ
            </button>
          </div>
        </div>
      )}

      {/* Cancel Booking & Refund Calculation Modal (BM04 & QD01) */}
      {cancellingBooking && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', zIndex: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <div className="glass-panel" style={{ padding: '2rem', maxWidth: '500px', width: '100%', background: '#0f172a' }}>
            <h3 style={{ color: '#ef4444', fontSize: '1.25rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <AlertCircle size={20} /> Phiếu Hủy Đặt Sân & Hoàn Cọc
            </h3>
            
            <p style={{ color: '#d1d5db', fontSize: '0.9rem', marginBottom: '1rem', lineHeight: '1.6' }}>
              <strong>Quy định hủy cọc:</strong> Hủy trước giờ bóng lăn tối thiểu <strong>24 tiếng</strong> được hoàn <strong>80% tiền cọc</strong>. Hủy trong vòng dưới 24 tiếng sẽ bị khấu trừ 100% cọc.
            </p>

            <form onSubmit={handleCancelBooking}>
              <div className="input-group">
                <label>Lý do hủy đặt sân</label>
                <textarea
                  className="input-control"
                  rows={3}
                  placeholder="VD: Bận việc đột xuất, không đủ thành viên..."
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  required
                ></textarea>
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <button type="button" onClick={() => setCancellingBooking(null)} className="btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>
                  Quay lại
                </button>
                <button type="submit" className="btn-danger" style={{ flex: 1, justifyContent: 'center' }}>
                  Xác nhận hủy lịch
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}
