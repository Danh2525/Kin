import React, { useState, useEffect } from 'react';
import { Users, PlusCircle, Calendar, Clock, MapPin, PhoneCall, Flag, ShieldAlert, AlertTriangle } from 'lucide-react';
import { apiFetch } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

export default function CommunityPage() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [myBookings, setMyBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form state for creating match post
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedTicketCode, setSelectedTicketCode] = useState('CUSTOM');
  const [venueName, setVenueName] = useState('Cụm Sân Bóng Sài Gòn Arena');
  const [pitchName, setPitchName] = useState('Sân 5A');
  const [timeSlot, setTimeSlot] = useState('19:00 - 20:30');
  const [matchDate, setMatchDate] = useState(new Date().toISOString().split('T')[0]);
  const [desiredLevel, setDesiredLevel] = useState('Trung bình - Vui vẻ');
  const [missingPlayers, setMissingPlayers] = useState(2);
  const [estimatedCost, setEstimatedCost] = useState('Chia đều tiền sân');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Form state for reporting a post (Thủ công người dùng tự báo cáo vi phạm)
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportingPost, setReportingPost] = useState(null);
  const [reportReason, setReportReason] = useState('Nội dung xúc phạm / Ngôn từ thô tục');
  const [submittingReport, setSubmittingReport] = useState(false);

  useEffect(() => {
    fetchPosts();
    if (user) {
      fetchUserBookings();
      if (user.phone) setCustomerPhone(user.phone);
    }
  }, [user]);

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const data = await apiFetch('/posts');
      // Filter out hidden posts
      setPosts((data.posts || []).filter(p => p.status !== 'HIDDEN'));
    } catch (e) {
      console.error('Fetch posts error', e);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserBookings = async () => {
    try {
      const data = await apiFetch('/bookings');
      const valid = (data.bookings || []).filter(b => b.status === 'DEPOSITED' || b.status === 'COMPLETED');
      setMyBookings(valid);
      if (valid.length > 0) {
        setSelectedTicketCode(valid[0].ticketCode);
        applyBookingData(valid[0]);
      }
    } catch (e) {
      console.error('Fetch user bookings error', e);
    }
  };

  const applyBookingData = (bk) => {
    if (!bk) return;
    if (bk.venueName) setVenueName(bk.venueName);
    if (bk.pitchName) setPitchName(bk.pitchName);
    if (bk.timeSlot) setTimeSlot(bk.timeSlot);
    if (bk.date) setMatchDate(bk.date);
  };

  const handleTicketChange = (code) => {
    setSelectedTicketCode(code);
    if (code === 'CUSTOM') return;
    const bk = myBookings.find(b => b.ticketCode === code);
    if (bk) applyBookingData(bk);
  };

  // UC03 / BM05: Create Match Post
  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!user) {
      alert('Vui lòng đăng nhập trước khi đăng tin ghép kèo.');
      return;
    }

    if (!description.trim()) {
      alert('Vui lòng nhập nội dung mô tả bài viết.');
      return;
    }

    setSubmitting(true);

    try {
      const res = await apiFetch('/posts', {
        method: 'POST',
        body: JSON.stringify({
          ticketCode: selectedTicketCode,
          venueName,
          pitchName,
          timeSlot,
          date: matchDate,
          desiredLevel,
          missingPlayers,
          estimatedCost,
          customerPhone: customerPhone || user.phone || '0988888888',
          description
        })
      });

      alert(res.message || 'Đăng tin ghép kèo tìm đối thủ thành công!');
      setShowCreateModal(false);
      setDescription('');
      fetchPosts();
    } catch (e) {
      alert(e.message || 'Đã xảy ra lỗi khi đăng bài.');
    } finally {
      setSubmitting(false);
    }
  };

  // Open Report Modal
  const handleOpenReportModal = (post) => {
    if (!user) {
      alert('Vui lòng đăng nhập trước khi gửi báo cáo vi phạm bài đăng.');
      return;
    }
    setReportingPost(post);
    setShowReportModal(true);
  };

  // Submit Report
  const handleSubmitReport = async (e) => {
    e.preventDefault();
    if (!reportingPost) return;

    setSubmittingReport(true);
    try {
      const res = await apiFetch(`/posts/${reportingPost.id}/report`, {
        method: 'POST',
        body: JSON.stringify({ reason: reportReason })
      });
      alert(res.message || 'Đã gửi báo cáo thành công.');
      setShowReportModal(false);
      setReportingPost(null);
      fetchPosts();
    } catch (err) {
      alert(err.message || 'Không thể gửi báo cáo.');
    } finally {
      setSubmittingReport(false);
    }
  };

  return (
    <div className="container" style={{ padding: '2.5rem 1.5rem' }}>
      
      {/* Header Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '2.2rem', fontWeight: '800', color: '#fff', marginBottom: '0.5rem' }}>
            Bảng Tin Ghép Kèo Tìm Đối Thủ
          </h1>
          <p style={{ color: '#9ca3af', fontSize: '1rem' }}>
            Kết nối các đội bóng giao lưu, tìm đối thủ cùng khung giờ hoặc tuyển thêm chân đá.
          </p>
        </div>

        <button onClick={() => setShowCreateModal(true)} className="btn-primary" style={{ padding: '0.75rem 1.5rem' }}>
          <PlusCircle size={20} /> Đăng tin tìm đối thủ ngay
        </button>
      </div>

      {/* Match Posts Newsfeed Grid */}
      {loading ? (
        <div style={{ textTransform: 'uppercase', color: '#9ca3af', textAlign: 'center', padding: '4rem' }}>Đang nạp bảng tin cộng đồng...</div>
      ) : posts.length === 0 ? (
        <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center' }}>
          <Users size={48} color="#9ca3af" style={{ margin: '0 auto 1rem' }} />
          <h3 style={{ color: '#fff', marginBottom: '0.5rem' }}>Chưa có tin đăng ghép kèo nào!</h3>
          <p style={{ color: '#9ca3af', fontSize: '0.9rem' }}>Hãy là người đầu tiên đăng tin tìm đối thủ cho trận đấu của bạn.</p>
        </div>
      ) : (
        <div className="grid-cards">
          {posts.map((post) => (
            <div key={post.id} className="glass-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <span className="badge badge-info">{post.desiredLevel}</span>
                  <span style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: '700' }}>Mã vé: {post.ticketCode}</span>
                </div>

                <h3 style={{ color: '#fff', fontSize: '1.2rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <MapPin size={18} color="#10b981" /> {post.venueName}
                </h3>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', color: '#d1d5db', fontSize: '0.875rem', marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}><Clock size={16} color="#10b981" /> <strong>{post.pitchName} | {post.timeSlot}</strong></div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}><Calendar size={16} color="#10b981" /> Ngày đá: {post.date}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}><Users size={16} color="#fbbf24" /> Còn thiếu: <strong style={{ color: '#fbbf24' }}>{post.missingPlayers} người</strong></div>
                </div>

                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '0.9rem', borderRadius: '10px', fontSize: '0.875rem', color: '#e2e8f0', marginBottom: '1.25rem', lineHeight: '1.5' }}>
                  "{post.description}"
                </div>
              </div>

              <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <span style={{ fontSize: '0.75rem', color: '#9ca3af', display: 'block' }}>Người đăng</span>
                  <strong style={{ color: '#fff', fontSize: '0.9rem' }}>{post.customerName}</strong>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    onClick={() => handleOpenReportModal(post)}
                    className="btn-secondary"
                    style={{ padding: '0.4rem 0.65rem', fontSize: '0.8rem', color: '#f87171', borderColor: 'rgba(239, 68, 68, 0.3)' }}
                    title="Báo cáo bài viết vi phạm"
                  >
                    <Flag size={14} color="#f87171" /> Báo cáo
                  </button>

                  <a href={`tel:${post.customerPhone}`} className="btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>
                    <PhoneCall size={14} color="#10b981" /> {post.customerPhone || 'Gọi giao kèo'}
                  </a>
                </div>
              </div>

            </div>
          ))}
        </div>
      )}

      {/* Create Match Post Modal */}
      {showCreateModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', zIndex: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <div className="glass-panel" style={{ padding: '2rem', maxWidth: '580px', width: '100%', background: '#0f172a', maxHeight: '90vh', overflowY: 'auto' }}>
            <h2 style={{ color: '#fff', fontSize: '1.4rem', fontWeight: '800', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <PlusCircle size={20} color="#10b981" /> Đăng Tin Ghép Kèo Tìm Đối Thủ
            </h2>
            <p style={{ color: '#9ca3af', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
              Điền chi tiết thông tin trận đấu để kết nối cùng cộng đồng MatchDay.
            </p>

            <form onSubmit={handleCreatePost}>
              
              <div className="input-group">
                <label>Vé cọc sân (Tùy chọn)</label>
                <select
                  className="input-control"
                  value={selectedTicketCode}
                  onChange={(e) => handleTicketChange(e.target.value)}
                >
                  <option value="CUSTOM">-- Đăng tin tự do (Nhập thông tin bên dưới) --</option>
                  {myBookings.map(b => (
                    <option key={b.id} value={b.ticketCode}>
                      {b.ticketCode} - {b.venueName} ({b.pitchName} | {b.timeSlot} ngày {b.date})
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="input-group">
                  <label>Tên Cụm Sân</label>
                  <input
                    type="text"
                    className="input-control"
                    placeholder="VD: Cụm Sân Bóng Sài Gòn Arena"
                    value={venueName}
                    onChange={(e) => setVenueName(e.target.value)}
                    required
                  />
                </div>

                <div className="input-group">
                  <label>Sân con & Khung giờ</label>
                  <input
                    type="text"
                    className="input-control"
                    placeholder="VD: Sân 5A | 19:00 - 20:30"
                    value={`${pitchName} | ${timeSlot}`}
                    onChange={(e) => {
                      const parts = e.target.value.split('|');
                      setPitchName(parts[0] ? parts[0].trim() : 'Sân 5A');
                      setTimeSlot(parts[1] ? parts[1].trim() : '19:00 - 20:30');
                    }}
                    required
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="input-group">
                  <label>Ngày đá dự kiến</label>
                  <input
                    type="date"
                    className="input-control"
                    value={matchDate}
                    onChange={e => setMatchDate(e.target.value)}
                    required
                  />
                </div>

                <div className="input-group">
                  <label>Trình độ mong muốn</label>
                  <select className="input-control" value={desiredLevel} onChange={e => setDesiredLevel(e.target.value)}>
                    <option value="Vui vẻ - Mới chơi">Vui vẻ - Mới chơi</option>
                    <option value="Trung bình - Vui vẻ">Trung bình - Vui vẻ</option>
                    <option value="Trung bình - Văn minh">Trung bình - Văn minh</option>
                    <option value="Khá - Cạnh tranh">Khá - Cạnh tranh</option>
                    <option value="Chuyên nghiệp">Chuyên nghiệp</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="input-group">
                  <label>Số lượng người còn thiếu</label>
                  <input
                    type="number"
                    className="input-control"
                    min={1}
                    max={11}
                    value={missingPlayers}
                    onChange={e => setMissingPlayers(e.target.value)}
                    required
                  />
                </div>

                <div className="input-group">
                  <label>Số điện thoại liên hệ</label>
                  <input
                    type="text"
                    className="input-control"
                    placeholder="0988888888"
                    value={customerPhone}
                    onChange={e => setCustomerPhone(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="input-group">
                <label>Nội dung mô tả bài viết</label>
                <textarea
                  className="input-control"
                  rows={3}
                  placeholder="VD: Cần tìm 1-2 chân đá giao lưu vui vẻ tối nay..."
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  required
                ></textarea>
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <button type="button" onClick={() => setShowCreateModal(false)} className="btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>
                  Hủy bỏ
                </button>
                <button type="submit" disabled={submitting} className="btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
                  {submitting ? 'Đang gửi tin...' : 'Đăng tin công khai'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* User Report Post Modal (Người dùng báo cáo bài đăng vi phạm) */}
      {showReportModal && reportingPost && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', zIndex: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <div className="glass-panel" style={{ padding: '2rem', maxWidth: '480px', width: '100%', background: '#0f172a' }}>
            <h2 style={{ color: '#ef4444', fontSize: '1.3rem', fontWeight: '800', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ShieldAlert size={22} color="#ef4444" /> Báo Cáo Bài Đăng Vi Phạm
            </h2>
            <p style={{ color: '#9ca3af', fontSize: '0.85rem', marginBottom: '1.25rem', lineHeight: '1.5' }}>
              Vui lòng chọn lý do báo cáo bài viết của <strong>{reportingPost.customerName}</strong> ({reportingPost.venueName}):
            </p>

            <form onSubmit={handleSubmitReport}>
              <div className="input-group">
                <label>Lý do báo cáo vi phạm</label>
                <select
                  className="input-control"
                  value={reportReason}
                  onChange={e => setReportReason(e.target.value)}
                  required
                >
                  <option value="Nội dung xúc phạm / Ngôn từ thô tục">1. Nội dung xúc phạm / Ngôn từ thô tục</option>
                  <option value="Lừa đảo / Dụ dỗ đặt cọc giả">2. Lừa đảo / Dụ dỗ đặt cọc giả</option>
                  <option value="Spam / Quảng cáo không phù hợp">3. Spam / Quảng cáo không phù hợp</option>
                  <option value="Thông tin trận đấu sai sự thật">4. Thông tin trận đấu sai sự thật</option>
                  <option value="Lý do khác">5. Lý do khác</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
                <button type="button" onClick={() => setShowReportModal(false)} className="btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>
                  Hủy bỏ
                </button>
                <button type="submit" disabled={submittingReport} className="btn-primary" style={{ flex: 1, justifyContent: 'center', background: '#ef4444' }}>
                  {submittingReport ? 'Đang gửi...' : 'Xác nhận báo cáo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
