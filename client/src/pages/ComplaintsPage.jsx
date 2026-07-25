import React, { useState, useEffect } from 'react';
import { MessageSquare, ShieldAlert, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import { apiFetch } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

export default function ComplaintsPage() {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form state
  const [bookingCode, setBookingCode] = useState('');
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    setLoading(true);
    try {
      const data = await apiFetch('/complaints');
      setComplaints(data.complaints || []);
    } catch (e) {
      console.error('Fetch complaints error', e);
    } finally {
      setLoading(false);
    }
  };

  // UC11 / BM07: Submit complaint
  const handleSubmitComplaint = async (e) => {
    e.preventDefault();
    if (!bookingCode || !content) {
      alert('Vui lòng nhập đầy đủ Mã vé đặt sân và nội dung khiếu nại.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch('/complaints', {
        method: 'POST',
        body: JSON.stringify({ bookingCode, content })
      });

      alert(res.message);
      setBookingCode('');
      setContent('');
      fetchComplaints();
    } catch (e) {
      alert(e.message || 'Không thể gửi khiếu nại.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container" style={{ padding: '2.5rem 1.5rem', maxWidth: '1000px' }}>
      
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2.2rem', fontWeight: '800', color: '#fff', marginBottom: '0.5rem' }}>
          Tiếp Nhận & Giải Quyết Khiếu Nại
        </h1>
        <p style={{ color: '#9ca3af', fontSize: '1rem' }}>
          Cam kết xử lý và phản hồi hướng giải quyết trong vòng 48 giờ cho các sự cố bàn giao sân hoặc tranh chấp tài chính.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '360px 1fr', gap: '2rem', alignItems: 'start' }}>
        
        {/* Form Submit Complaint */}
        <div className="glass-panel" style={{ padding: '1.75rem' }}>
          <h3 style={{ color: '#fff', fontSize: '1.2rem', fontWeight: '800', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ShieldAlert size={18} color="#ef4444" /> Gửi Khiếu Nại Mới
          </h3>

          <form onSubmit={handleSubmitComplaint}>
            <div className="input-group">
              <label>Mã Vé Đặt Sân liên quan</label>
              <input
                type="text"
                className="input-control"
                placeholder="VD: VE-889102"
                value={bookingCode}
                onChange={(e) => setBookingCode(e.target.value)}
                required
              />
            </div>

            <div className="input-group">
              <label>Nội dung chi tiết sự cố</label>
              <textarea
                className="input-control"
                rows={4}
                placeholder="Mô tả sự cố cấp sân sai/trễ hoặc thắc mắc hoàn cọc..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
              ></textarea>
            </div>

            <button type="submit" disabled={submitting} className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
              {submitting ? 'Đang gửi...' : 'Gửi khiếu nại tới CSKH'}
            </button>
          </form>
        </div>

        {/* Complaints History List (BM07 Table) */}
        <div>
          <h3 style={{ color: '#fff', fontSize: '1.2rem', fontWeight: '800', marginBottom: '1rem' }}>
            Danh sách khiếu nại của tôi ({complaints.length})
          </h3>

          {loading ? (
            <div style={{ textTransform: 'uppercase', color: '#9ca3af', textAlign: 'center', padding: '3rem' }}>Đang nạp dữ liệu khiếu nại...</div>
          ) : complaints.length === 0 ? (
            <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center' }}>
              <CheckCircle2 size={48} color="#10b981" style={{ margin: '0 auto 1rem' }} />
              <h4 style={{ color: '#fff', marginBottom: '0.5rem' }}>Bạn chưa có khiếu nại nào</h4>
              <p style={{ color: '#9ca3af', fontSize: '0.85rem' }}>Mọi giao dịch trên MatchDay luôn được giám sát và bảo đảm an toàn.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {complaints.map((c) => (
                <div key={c.id} className="glass-card" style={{ padding: '1.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                    <div>
                      <span style={{ fontSize: '0.75rem', color: '#9ca3af' }}>MÃ KHIẾU NẠI</span>
                      <div style={{ fontWeight: '800', color: '#ef4444', fontSize: '1.05rem' }}>{c.complaintCode}</div>
                    </div>
                    <span className={`badge ${c.status === 'RESOLVED' ? 'badge-success' : 'badge-warning'}`}>
                      {c.status === 'RESOLVED' ? 'ĐÃ GIẢI QUYẾT' : 'ĐANG XỬ LÝ (48H SLA)'}
                    </span>
                  </div>

                  <div style={{ fontSize: '0.875rem', color: '#d1d5db', marginBottom: '1rem', background: 'rgba(255,255,255,0.03)', padding: '0.9rem', borderRadius: '10px' }}>
                    <strong>Vé liên quan:</strong> {c.bookingCode}<br />
                    <strong>Nội dung:</strong> "{c.content}"
                  </div>

                  {c.resolutionText && (
                    <div style={{ borderTop: '1px dashed #10b981', paddingTop: '0.75rem', fontSize: '0.875rem', color: '#34d399' }}>
                      <strong>Hướng xử lý CSKH:</strong> {c.resolutionText}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
