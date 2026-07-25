import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapPin, Phone, Calendar, Clock, ShieldCheck, CheckCircle2, Lock, AlertCircle, ArrowLeft } from 'lucide-react';
import { apiFetch } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

export default function VenueDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [venue, setVenue] = useState(null);
  const [timeslots, setTimeslots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [holdingSlotId, setHoldingSlotId] = useState(null);

  useEffect(() => {
    fetchVenueDetails();
  }, [id]);

  const fetchVenueDetails = async () => {
    setLoading(true);
    try {
      const data = await apiFetch(`/venues/${id}`);
      setVenue(data.venue);
      setTimeslots(data.timeslots || []);
    } catch (e) {
      console.error('Fetch venue details error', e);
    } finally {
      setLoading(false);
    }
  };

  // UC04: Hold pitch for 10 minutes (QD03)
  const handleHoldSlot = async (slot) => {
    if (!user) {
      alert('Vui lòng đăng nhập tài khoản trước khi thực hiện đặt sân.');
      navigate('/login');
      return;
    }

    if (slot.status !== 'TRONG') {
      alert('Khung giờ này vừa bị người khác giữ chỗ hoặc đã được đặt.');
      return;
    }

    setHoldingSlotId(slot.id);

    try {
      const res = await apiFetch('/bookings/hold', {
        method: 'POST',
        body: JSON.stringify({ slotId: slot.id })
      });

      alert(res.message);
      // Navigate to payment page for 10-minute deposit countdown
      navigate(`/payment/${res.booking.id}`);
    } catch (e) {
      alert(e.message || 'Không thể giữ chỗ khung giờ này.');
      fetchVenueDetails();
    } finally {
      setHoldingSlotId(null);
    }
  };

  if (loading) {
    return <div className="container" style={{ padding: '5rem 0', textAlign: 'center', color: '#9ca3af' }}>Đang tải thông tin sân...</div>;
  }

  if (!venue) {
    return (
      <div className="container" style={{ padding: '5rem 0', textAlign: 'center' }}>
        <h2 style={{ color: '#fff' }}>Không tìm thấy cụm sân!</h2>
        <button onClick={() => navigate('/search')} className="btn-secondary" style={{ marginTop: '1rem' }}>Quay lại danh sách</button>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '2.5rem 1.5rem' }}>
      
      <button onClick={() => navigate('/search')} className="btn-secondary" style={{ marginBottom: '1.5rem', padding: '0.4rem 1rem', fontSize: '0.85rem' }}>
        <ArrowLeft size={16} /> Quay lại kết quả tìm kiếm
      </button>

      {/* Header Info Banner */}
      <div className="glass-panel" style={{ padding: '2rem', display: 'grid', gridTemplateColumns: '320px 1fr', gap: '2rem', marginBottom: '2.5rem' }}>
        <img
          src={venue.image}
          alt={venue.name}
          style={{ width: '100%', height: '220px', objectFit: 'cover', borderRadius: '12px' }}
        />
        <div>
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
            {venue.pitchTypes.map(pt => (
              <span key={pt} className="badge badge-info">Sân {pt} người</span>
            ))}
            <span className="badge badge-success">Verified Active</span>
          </div>

          <h1 style={{ fontSize: '2.2rem', color: '#fff', fontWeight: '800', marginBottom: '0.6rem' }}>{venue.name}</h1>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', color: '#9ca3af', fontSize: '0.925rem', marginBottom: '1rem' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><MapPin size={16} color="#10b981" /> {venue.address}</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Phone size={16} color="#10b981" /> SĐT Chủ sân: {venue.phone}</span>
          </div>

          <p style={{ color: '#d1d5db', fontSize: '0.95rem', lineHeight: '1.6' }}>{venue.description}</p>
        </div>
      </div>

      {/* Timeslots Matrix (BM06 & BM08) */}
      <div className="glass-panel" style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
          <div>
            <h2 style={{ color: '#fff', fontSize: '1.5rem', fontWeight: '800' }}>
              Lịch Trống & Bảng Giá Khung Giờ
            </h2>
            <p style={{ color: '#9ca3af', fontSize: '0.875rem' }}>
              Chọn khung giờ ưng ý để giữ chỗ tạm thời trong 10 phút và hoàn tất thanh toán cọc 30%.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '1rem', fontSize: '0.8rem' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#34d399' }}><CheckCircle2 size={16} /> Còn trống</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#fbbf24' }}><Clock size={16} /> Đang giữ chỗ</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#ef4444' }}><Lock size={16} /> Đã đặt / Bảo trì</span>
          </div>
        </div>

        {timeslots.length === 0 ? (
          <div style={{ textTransform: 'uppercase', color: '#9ca3af', textAlign: 'center', padding: '3rem' }}>Chủ sân chưa cấu hình khung giờ cho cụm sân này.</div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1.25rem' }}>
            {timeslots.map((slot) => {
              const isAvailable = slot.status === 'TRONG';
              const isLocked = slot.status === 'DANG_GIU_CHO';
              const isBooked = slot.status === 'DA_DAT';
              const isMaintenance = slot.status === 'BAO_TRI';

              return (
                <div
                  key={slot.id}
                  className="glass-card"
                  style={{
                    padding: '1.25rem',
                    borderLeft: `4px solid ${isAvailable ? '#10b981' : isLocked ? '#fbbf24' : '#ef4444'}`,
                    opacity: isBooked || isMaintenance ? 0.6 : 1
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <span style={{ fontWeight: '700', color: '#fff', fontSize: '1.05rem' }}>{slot.pitchName}</span>
                    <span className="badge badge-info" style={{ fontSize: '0.7rem' }}>Sân {slot.pitchType}</span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#10b981', fontWeight: '700', fontSize: '1.1rem', marginBottom: '0.4rem' }}>
                    <Clock size={18} /> {slot.timeSlot}
                  </div>

                  <div style={{ color: '#9ca3af', fontSize: '0.8rem', marginBottom: '0.8rem' }}>
                    {slot.dayType || 'Ngày thường'}
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <span style={{ fontSize: '0.7rem', color: '#9ca3af', display: 'block' }}>Giá thuê sân</span>
                      <span style={{ fontWeight: '800', color: '#fff', fontSize: '1.1rem' }}>{slot.price.toLocaleString('vi-VN')} đ</span>
                    </div>

                    {isAvailable ? (
                      <button
                        onClick={() => handleHoldSlot(slot)}
                        disabled={holdingSlotId === slot.id}
                        className="btn-primary"
                        style={{ padding: '0.4rem 0.8rem', fontSize: '0.825rem' }}
                      >
                        {holdingSlotId === slot.id ? 'Đang giữ...' : 'Đặt ngay'}
                      </button>
                    ) : isLocked ? (
                      <span className="badge badge-warning">Đang giữ chỗ</span>
                    ) : isBooked ? (
                      <span className="badge badge-danger">Đã kín lịch</span>
                    ) : (
                      <span className="badge badge-danger">Bảo trì</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>

    </div>
  );
}
