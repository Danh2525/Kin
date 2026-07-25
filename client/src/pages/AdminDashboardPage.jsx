import React, { useState, useEffect } from 'react';
import { Shield, CheckCircle2, XCircle, AlertCircle, FileSpreadsheet, MessageSquare, Settings } from 'lucide-react';
import { apiFetch } from '../services/api';

export default function AdminDashboardPage() {
  const [pendingVenues, setPendingVenues] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [posts, setPosts] = useState([]);
  const [reconciliationReport, setReconciliationReport] = useState(null);
  const [loading, setLoading] = useState(true);

  // Tab: 'PENDING_VENUES', 'COMPLAINTS', 'POSTS', 'REPORT_RECONCILIATION'
  const [activeTab, setActiveTab] = useState('PENDING_VENUES');

  // Resolution modal state
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [resolutionText, setResolutionText] = useState('');

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      // Fetch pending venues
      const vData = await apiFetch('/venues?status=PENDING');
      setPendingVenues(vData.venues || []);

      // Fetch complaints
      const cData = await apiFetch('/complaints');
      setComplaints(cData.complaints || []);

      // Fetch posts
      const pData = await apiFetch('/posts');
      setPosts(pData.posts || []);

      // Fetch BM10 Reconciliation
      const rData = await apiFetch('/reports/reconciliation');
      setReconciliationReport(rData);
    } catch (e) {
      console.error('Fetch admin data error', e);
    } finally {
      setLoading(false);
    }
  };

  // UC07 Alt Flow 1: Approve venue
  const handleApproveVenue = async (venueId) => {
    try {
      const res = await apiFetch(`/venues/${venueId}/approve`, { method: 'PUT' });
      alert(res.message);
      fetchAdminData();
    } catch (e) {
      alert(e.message || 'Không thể phê duyệt cụm sân.');
    }
  };

  // UC11 / BM07: Resolve complaint
  const handleResolveComplaint = async (e) => {
    e.preventDefault();
    if (!selectedComplaint) return;

    try {
      const res = await apiFetch(`/complaints/${selectedComplaint.id}/resolve`, {
        method: 'PUT',
        body: JSON.stringify({ resolutionText, status: 'RESOLVED' })
      });

      alert(res.message);
      setSelectedComplaint(null);
      setResolutionText('');
      fetchAdminData();
    } catch (e) {
      alert(e.message || 'Lỗi khi cập nhật hướng xử lý.');
    }
  };

  // UC13: Hide violating post
  const handleHidePost = async (postId) => {
    try {
      const res = await apiFetch(`/posts/${postId}`, { method: 'DELETE' });
      alert(res.message);
      fetchAdminData();
    } catch (e) {
      alert(e.message || 'Lỗi khi gỡ bài viết.');
    }
  };

  return (
    <div className="container" style={{ padding: '2.5rem 1.5rem' }}>
      
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2.2rem', fontWeight: '800', color: '#fff', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <Shield size={32} color="#ef4444" /> Ban Quản Trị MatchDay (Admin)
        </h1>
        <p style={{ color: '#9ca3af', fontSize: '1rem' }}>
          Kiểm duyệt hồ sơ đối tác kinh doanh, xử lý tranh chấp khiếu nại và đối soát cọc định kỳ.
        </p>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '1rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '0.75rem', marginBottom: '2rem' }}>
        <button
          onClick={() => setActiveTab('PENDING_VENUES')}
          className={activeTab === 'PENDING_VENUES' ? 'btn-primary' : 'btn-secondary'}
        >
          Duyệt Hồ Sơ Sân ({pendingVenues.length})
        </button>

        <button
          onClick={() => setActiveTab('COMPLAINTS')}
          className={activeTab === 'COMPLAINTS' ? 'btn-primary' : 'btn-secondary'}
        >
          Xử Lý Khiếu Nại ({complaints.filter(c => c.status === 'PENDING').length})
        </button>

        <button
          onClick={() => setActiveTab('POSTS')}
          className={activeTab === 'POSTS' ? 'btn-primary' : 'btn-secondary'}
        >
          Quét Bài Đăng Vi Phạm
        </button>

        <button
          onClick={() => setActiveTab('REPORT_RECONCILIATION')}
          className={activeTab === 'REPORT_RECONCILIATION' ? 'btn-primary' : 'btn-secondary'}
        >
          Báo Cáo Đối Soát Đặt Cọc
        </button>
      </div>

      {/* TAB 1: DUYỆT HỒ SƠ SÂN (UC07 & BM01) */}
      {activeTab === 'PENDING_VENUES' && (
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h2 style={{ color: '#fff', fontSize: '1.3rem', fontWeight: '800', marginBottom: '1.5rem' }}>
            Hồ Sơ Đăng Ký Cụm Sân Chờ Kiểm Duyệt
          </h2>

          {pendingVenues.length === 0 ? (
            <div style={{ color: '#9ca3af', textAlign: 'center', padding: '3rem' }}>Hiện không có hồ sơ cụm sân nào chờ duyệt.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {pendingVenues.map((v) => (
                <div key={v.id} className="glass-card" style={{ padding: '1.5rem', display: 'grid', gridTemplateColumns: '180px 1fr auto', gap: '1.5rem', alignItems: 'center' }}>
                  <img src={v.image} alt={v.name} style={{ width: '100%', height: '120px', objectFit: 'cover', borderRadius: '12px' }} />
                  <div>
                    <span className="badge badge-warning" style={{ marginBottom: '0.5rem' }}>PENDING REVIEW</span>
                    <h3 style={{ color: '#fff', fontSize: '1.2rem', marginBottom: '0.3rem' }}>{v.name} ({v.code})</h3>
                    <div style={{ color: '#9ca3af', fontSize: '0.85rem' }}>Địa chỉ: {v.address}</div>
                    <div style={{ color: '#9ca3af', fontSize: '0.85rem' }}>Hotline: {v.phone} | Loại sân: {v.pitchTypes.join(', ')}</div>
                  </div>
                  <button onClick={() => handleApproveVenue(v.id)} className="btn-primary">
                    <CheckCircle2 size={18} /> Phê duyệt hoạt động
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: XỬ LÝ KHIẾU NẠI (BM07 & UC11) */}
      {activeTab === 'COMPLAINTS' && (
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h2 style={{ color: '#fff', fontSize: '1.3rem', fontWeight: '800', marginBottom: '1.5rem' }}>
            Biên Bản Tiếp Nhận & Giải Quyết Khiếu Nại
          </h2>

          <table className="custom-table">
            <thead>
              <tr>
                <th>Mã khiếu nại</th>
                <th>Khách hàng gửi</th>
                <th>Mã vé liên quan</th>
                <th>Nội dung khiếu nại</th>
                <th>Trạng thái</th>
                <th>Hướng xử lý</th>
              </tr>
            </thead>
            <tbody>
              {complaints.map((c) => (
                <tr key={c.id}>
                  <td style={{ color: '#ef4444', fontWeight: '800' }}>{c.complaintCode}</td>
                  <td>{c.customerName} ({c.customerPhone})</td>
                  <td style={{ color: '#10b981', fontWeight: '700' }}>{c.bookingCode}</td>
                  <td>"{c.content}"</td>
                  <td>
                    <span className={`badge ${c.status === 'RESOLVED' ? 'badge-success' : 'badge-warning'}`}>
                      {c.status === 'RESOLVED' ? 'Đã xử lý' : 'Chưa phản hồi (48h SLA)'}
                    </span>
                  </td>
                  <td>
                    {c.status === 'RESOLVED' ? (
                      <span style={{ color: '#34d399', fontSize: '0.85rem' }}>{c.resolutionText}</span>
                    ) : (
                      <button
                        onClick={() => {
                          setSelectedComplaint(c);
                          setResolutionText('');
                        }}
                        className="btn-secondary"
                        style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }}
                      >
                        Xử lý ngay
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 3: MODERATE POSTS (UC13) */}
      {activeTab === 'POSTS' && (
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h2 style={{ color: '#fff', fontSize: '1.3rem', fontWeight: '800', marginBottom: '1.5rem' }}>
            Kiểm Duyệt / Quét Bài Đăng Vi Phạm Tiêu Chuẩn
          </h2>

          <div className="grid-cards">
            {posts.map((p) => (
              <div key={p.id} className="glass-card" style={{ padding: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span style={{ fontSize: '0.75rem', color: '#10b981' }}>{p.postCode}</span>
                  <span style={{ fontSize: '0.75rem', color: '#9ca3af' }}>{p.customerName}</span>
                </div>
                <h4 style={{ color: '#fff', fontSize: '1rem', marginBottom: '0.5rem' }}>{p.venueName}</h4>
                <p style={{ color: '#9ca3af', fontSize: '0.85rem', marginBottom: '1rem' }}>"{p.description}"</p>
                <button onClick={() => handleHidePost(p.id)} className="btn-danger" style={{ width: '100%', fontSize: '0.8rem' }}>
                  Gỡ bỏ bài đăng
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: BÁO CÁO ĐỐI SOÁT ĐẶT CỌC (BM10) */}
      {activeTab === 'REPORT_RECONCILIATION' && reconciliationReport && (
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <div>
              <h2 style={{ color: '#fff', fontSize: '1.4rem', fontWeight: '800' }}>{reconciliationReport.reportTitle}</h2>
              <p style={{ color: '#9ca3af', fontSize: '0.85rem' }}>
                Doanh thu thực nhận = Tổng tiền cọc thu – Tổng tiền hoàn cọc.
              </p>
            </div>
            <button onClick={() => window.print()} className="btn-secondary" style={{ fontSize: '0.85rem' }}>
              🖨️ In Báo Cáo Đối Soát
            </button>
          </div>

          <div style={{ background: 'rgba(255,255,255,0.03)', padding: '1.25rem', borderRadius: '12px', marginBottom: '1.5rem', display: 'flex', gap: '3rem' }}>
            <div>
              <span style={{ fontSize: '0.8rem', color: '#9ca3af' }}>TỔNG CỌC THU QUA CỔNG</span>
              <div style={{ color: '#fbbf24', fontWeight: '800', fontSize: '1.3rem' }}>{reconciliationReport.grandTotalDeposits.toLocaleString('vi-VN')} đ</div>
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: '#9ca3af' }}>TỔNG TIỀN HOÀN CỌC</span>
              <div style={{ color: '#ef4444', fontWeight: '800', fontSize: '1.3rem' }}>{reconciliationReport.grandTotalRefunds.toLocaleString('vi-VN')} đ</div>
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: '#9ca3af' }}>DOANH THU THỰC NHẬN</span>
              <div style={{ color: '#10b981', fontWeight: '800', fontSize: '1.3rem' }}>{reconciliationReport.grandNetRevenue.toLocaleString('vi-VN')} đ</div>
            </div>
          </div>

          <table className="custom-table">
            <thead>
              <tr>
                <th>STT</th>
                <th>Tên cụm sân</th>
                <th>Tổng tiền cọc thu</th>
                <th>Tổng tiền hoàn cọc</th>
                <th>Doanh thu thực nhận</th>
              </tr>
            </thead>
            <tbody>
              {reconciliationReport.venues.map((v, idx) => (
                <tr key={v.venueId}>
                  <td>{idx + 1}</td>
                  <td style={{ color: '#fff', fontWeight: '700' }}>{v.venueName}</td>
                  <td style={{ color: '#fbbf24', fontWeight: '600' }}>{v.totalDepositCollected.toLocaleString('vi-VN')} đ</td>
                  <td style={{ color: '#ef4444', fontWeight: '600' }}>{v.totalRefundPaid.toLocaleString('vi-VN')} đ</td>
                  <td style={{ color: '#10b981', fontWeight: '800' }}>{v.netRevenue.toLocaleString('vi-VN')} đ</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Complaint Resolution Modal */}
      {selectedComplaint && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', zIndex: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <div className="glass-panel" style={{ padding: '2rem', maxWidth: '500px', width: '100%', background: '#0f172a' }}>
            <h3 style={{ color: '#fff', fontSize: '1.25rem', marginBottom: '1rem' }}>
              Xử Lý Khiếu Nại {selectedComplaint.complaintCode}
            </h3>

            <form onSubmit={handleResolveComplaint}>
              <div className="input-group">
                <label>Nội dung hướng xử lý đền bù / phản hồi</label>
                <textarea
                  className="input-control"
                  rows={4}
                  placeholder="Nhập hướng xử lý đã làm việc với chủ sân..."
                  value={resolutionText}
                  onChange={(e) => setResolutionText(e.target.value)}
                  required
                ></textarea>
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <button type="button" onClick={() => setSelectedComplaint(null)} className="btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>
                  Hủy
                </button>
                <button type="submit" className="btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
                  Xác nhận xử lý
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
