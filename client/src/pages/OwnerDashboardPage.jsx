import React, { useState, useEffect } from 'react';
import { BarChart2, Plus, Calendar, Clock, DollarSign, QrCode, CheckCircle2, ShieldCheck, FileText, AlertCircle } from 'lucide-react';
import { apiFetch } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

export default function OwnerDashboardPage() {
  const { user } = useAuth();
  
  const [venues, setVenues] = useState([]);
  const [selectedVenueId, setSelectedVenueId] = useState('');
  const [timeslots, setTimeslots] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  // Tab control: 'SLOTS', 'BOOKINGS', 'REPORT_REVENUE', 'REPORT_OCCUPANCY'
  const [activeTab, setActiveTab] = useState('SLOTS');

  // Form add new timeslot (BM06)
  const [showSlotModal, setShowSlotModal] = useState(false);
  const [pitchName, setPitchName] = useState('Sân 5A');
  const [pitchType, setPitchType] = useState('5');
  const [timeSlot, setTimeSlot] = useState('17:00 - 18:30');
  const [dayType, setDayType] = useState('Ngày thường');
  const [price, setPrice] = useState(400000);

  // Reports data
  const [revenueReport, setRevenueReport] = useState(null);
  const [occupancyReport, setOccupancyReport] = useState(null);

  // Scan QR Checkin input (QD05)
  const [scanQrInput, setScanQrInput] = useState('');
  const [bookingFilter, setBookingFilter] = useState('ALL');

  useEffect(() => {
    fetchOwnerVenues();
  }, []);

  useEffect(() => {
    if (selectedVenueId) {
      fetchTimeslotsAndBookings(selectedVenueId);
    }
  }, [selectedVenueId]);

  const fetchOwnerVenues = async () => {
    setLoading(true);
    try {
      const data = await apiFetch('/venues?all=true');
      const list = data.venues || [];
      setVenues(list);
      if (list.length > 0 && !selectedVenueId) {
        setSelectedVenueId(list[0].id);
      }
    } catch (e) {
      console.error('Fetch owner venues error', e);
    } finally {
      setLoading(false);
    }
  };

  const fetchTimeslotsAndBookings = async (vId) => {
    try {
      const slotsData = await apiFetch(`/timeslots?venueId=${vId}`);
      setTimeslots(slotsData.timeslots || []);

      const bkData = await apiFetch('/bookings');
      setBookings((bkData.bookings || []).filter(b => b.venueId === vId));

      const revData = await apiFetch(`/reports/revenue?venueId=${vId}`);
      setRevenueReport(revData);

      const occData = await apiFetch(`/reports/occupancy?venueId=${vId}`);
      setOccupancyReport(occData);
    } catch (e) {
      console.error('Fetch stats error', e);
    }
  };

  // UC08 / BM06: Add new Timeslot & Price
  const handleAddTimeslot = async (e) => {
    e.preventDefault();
    if (!selectedVenueId) {
      alert('Vui lòng chọn cụm sân trước khi thêm khung giờ.');
      return;
    }

    try {
      const res = await apiFetch('/timeslots', {
        method: 'POST',
        body: JSON.stringify({
          venueId: selectedVenueId,
          pitchName,
          pitchType,
          timeSlot,
          dayType,
          price: Number(price),
          status: 'TRONG'
        })
      });

      alert(res.message);
      setShowSlotModal(false);
      fetchTimeslotsAndBookings(selectedVenueId);
    } catch (e) {
      alert(e.message || 'Không thể lưu cấu hình khung giờ.');
    }
  };

  // QD05: QR Code scan check-in (Chủ sân quét vé)
  const handleCheckInScan = async (e) => {
    e.preventDefault();
    if (!scanQrInput) return;

    try {
      const res = await apiFetch('/bookings/checkin', {
        method: 'POST',
        body: JSON.stringify({ ticketCode: scanQrInput })
      });

      alert(res.message);
      setScanQrInput('');
      fetchTimeslotsAndBookings(selectedVenueId);
    } catch (e) {
      alert(e.message || 'Mã vé không hợp lệ.');
    }
  };

  // Tiếp nhận & Duyệt lịch đặt sân (Approve / Reject booking)
  const handleUpdateBookingStatus = async (bookingId, newStatus) => {
    try {
      const res = await apiFetch(`/bookings/${bookingId}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status: newStatus })
      });
      alert(res.message);
      fetchTimeslotsAndBookings(selectedVenueId);
    } catch (e) {
      alert(e.message || 'Lỗi khi cập nhật trạng thái đơn đặt.');
    }
  };

  return (
    <div className="container" style={{ padding: '2.5rem 1.5rem' }}>
      
      {/* Header & Venue Select Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '2.2rem', fontWeight: '800', color: '#fff', marginBottom: '0.5rem' }}>
            Bộ Phận Quản Lý Sân (Chủ Sân / Nhân Viên)
          </h1>
          <p style={{ color: '#9ca3af', fontSize: '1rem' }}>
            Cấu hình bảng giá giờ cao điểm, tiếp nhận đơn cọc real-time và xuất báo cáo tự động.
          </p>
        </div>

        {/* Venue Switcher dropdown */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <label style={{ color: '#9ca3af', fontWeight: '600', fontSize: '0.9rem' }}>Chọn cụm sân:</label>
          <select
            className="input-control"
            value={selectedVenueId}
            onChange={(e) => setSelectedVenueId(e.target.value)}
            style={{ width: '260px' }}
          >
            {venues.map(v => (
              <option key={v.id} value={v.id}>{v.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Overview Metric Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
        <div className="glass-card" style={{ padding: '1.25rem' }}>
          <span style={{ fontSize: '0.75rem', color: '#9ca3af', textTransform: 'uppercase' }}>TỔNG ĐƠN ĐẶT THÀNH CÔNG</span>
          <div style={{ fontSize: '1.8rem', fontWeight: '800', color: '#10b981', marginTop: '0.3rem' }}>
            {revenueReport?.totalBookings || 0} lượt
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.25rem' }}>
          <span style={{ fontSize: '0.75rem', color: '#9ca3af', textTransform: 'uppercase' }}>DOANH THU KHUNG GIỜ</span>
          <div style={{ fontSize: '1.8rem', fontWeight: '800', color: '#3b82f6', marginTop: '0.3rem' }}>
            {(revenueReport?.totalRevenue || 0).toLocaleString('vi-VN')} đ
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.25rem' }}>
          <span style={{ fontSize: '0.75rem', color: '#9ca3af', textTransform: 'uppercase' }}>TỔNG TIỀN CỌC ĐÃ THU (30%)</span>
          <div style={{ fontSize: '1.8rem', fontWeight: '800', color: '#fbbf24', marginTop: '0.3rem' }}>
            {(revenueReport?.totalDepositsCollected || 0).toLocaleString('vi-VN')} đ
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.25rem' }}>
          <span style={{ fontSize: '0.75rem', color: '#9ca3af', textTransform: 'uppercase' }}>TỶ LỆ LẤP ĐẦY TRUNG BÌNH</span>
          <div style={{ fontSize: '1.8rem', fontWeight: '800', color: '#a855f7', marginTop: '0.3rem' }}>
            68.5%
          </div>
        </div>
      </div>

      {/* Tabs Menu */}
      <div style={{ display: 'flex', gap: '1rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '0.75rem', marginBottom: '2rem' }}>
        <button
          onClick={() => setActiveTab('SLOTS')}
          className={activeTab === 'SLOTS' ? 'btn-primary' : 'btn-secondary'}
          style={{ fontSize: '0.9rem' }}
        >
          <Clock size={16} /> Cấu hình Khung giờ & Giá
        </button>

        <button
          onClick={() => setActiveTab('BOOKINGS')}
          className={activeTab === 'BOOKINGS' ? 'btn-primary' : 'btn-secondary'}
          style={{ fontSize: '0.9rem' }}
        >
          <Calendar size={16} /> Danh sách Đơn Đặt & Quét QR
        </button>

        <button
          onClick={() => setActiveTab('REPORT_REVENUE')}
          className={activeTab === 'REPORT_REVENUE' ? 'btn-primary' : 'btn-secondary'}
          style={{ fontSize: '0.9rem' }}
        >
          <FileText size={16} /> Báo Cáo Doanh Thu
        </button>

        <button
          onClick={() => setActiveTab('REPORT_OCCUPANCY')}
          className={activeTab === 'REPORT_OCCUPANCY' ? 'btn-primary' : 'btn-secondary'}
          style={{ fontSize: '0.9rem' }}
        >
          <BarChart2 size={16} /> Tỷ Lệ Lấp Đầy
        </button>
      </div>

      {/* TAB 1: CẤU HÌNH LỊCH & BẢNG GIÁ (BM06 & UC08) */}
      {activeTab === 'SLOTS' && (
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <div>
              <h2 style={{ color: '#fff', fontSize: '1.3rem', fontWeight: '800' }}>
                Bảng Cấu Hình Lịch Trống & Giá Thuê
              </h2>
              <p style={{ color: '#9ca3af', fontSize: '0.85rem' }}>
                Chủ sân có quyền cấu hình mở bán hoặc tạm khóa bảo trì khung giờ.
              </p>
            </div>

            <button onClick={() => setShowSlotModal(true)} className="btn-primary" style={{ fontSize: '0.9rem' }}>
              <Plus size={16} /> Thêm Khung Giờ Mới
            </button>
          </div>

          <table className="custom-table">
            <thead>
              <tr>
                <th>STT</th>
                <th>Sân con</th>
                <th>Loại sân</th>
                <th>Khung giờ áp dụng</th>
                <th>Loại ngày</th>
                <th>Đơn giá (VND)</th>
                <th>Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {timeslots.map((s, idx) => (
                <tr key={s.id}>
                  <td>{idx + 1}</td>
                  <td><strong>{s.pitchName}</strong></td>
                  <td>Sân {s.pitchType}</td>
                  <td style={{ color: '#10b981', fontWeight: '700' }}>{s.timeSlot}</td>
                  <td>{s.dayType}</td>
                  <td style={{ fontWeight: '700' }}>{s.price.toLocaleString('vi-VN')} đ</td>
                  <td>
                    <span className={`badge ${s.status === 'TRONG' ? 'badge-success' : s.status === 'DANG_GIU_CHO' ? 'badge-warning' : 'badge-danger'}`}>
                      {s.status === 'TRONG' ? 'Còn trống' : s.status === 'DANG_GIU_CHO' ? 'Đang giữ chỗ' : s.status === 'DA_DAT' ? 'Đã đặt' : 'Bảo trì'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 2: TIẾP NHẬN ĐƠN & QUÉT QR CHECK-IN (QĐ05) */}
      {activeTab === 'BOOKINGS' && (
        <div>
          {/* Quick QR Check-in scan bar */}
          <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '2rem', border: '1px solid #10b981' }}>
            <h3 style={{ color: '#fff', fontSize: '1.1rem', fontWeight: '800', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <QrCode size={20} color="#10b981" /> Quét Mã QR Nhận Sân Thực Tế
            </h3>
            <p style={{ color: '#9ca3af', fontSize: '0.85rem', marginBottom: '1rem' }}>
              Nhập hoặc quét mã vé để chuyển trạng thái sang "Đang sử dụng".
            </p>

            <form onSubmit={handleCheckInScan} style={{ display: 'flex', gap: '1rem', maxWidth: '500px' }}>
              <input
                type="text"
                className="input-control"
                placeholder="Nhập mã vé (VD: VE-889102)..."
                value={scanQrInput}
                onChange={(e) => setScanQrInput(e.target.value)}
                style={{ flex: 1 }}
              />
              <button type="submit" className="btn-primary">
                Xác nhận nhận sân
              </button>
            </form>
          </div>

          <div className="glass-panel" style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
              <h2 style={{ color: '#fff', fontSize: '1.3rem', fontWeight: '800' }}>
                Tiếp Nhận & Duyệt Đơn Đặt Sân
              </h2>

              {/* Status Filter Buttons */}
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {[
                  { key: 'ALL', label: 'Tất cả' },
                  { key: 'PENDING', label: 'Chờ tiếp nhận' },
                  { key: 'DEPOSITED', label: 'Đã cọc' },
                  { key: 'COMPLETED', label: 'Đã duyệt' },
                  { key: 'CANCELLED', label: 'Đã hủy / Từ chối' }
                ].map(f => (
                  <button
                    key={f.key}
                    onClick={() => setBookingFilter(f.key)}
                    className={bookingFilter === f.key ? 'btn-primary' : 'btn-secondary'}
                    style={{ padding: '0.35rem 0.8rem', fontSize: '0.8rem' }}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <table className="custom-table">
              <thead>
                <tr>
                  <th>Mã vé</th>
                  <th>Khách hàng</th>
                  <th>Sân & Ca đá</th>
                  <th>Ngày</th>
                  <th>Tiền cọc (30%)</th>
                  <th>Trạng thái</th>
                  <th>Thao tác duyệt & Tiếp nhận</th>
                </tr>
              </thead>
              <tbody>
                {bookings
                  .filter(b => bookingFilter === 'ALL' || b.status === bookingFilter || (bookingFilter === 'PENDING' && b.status === 'ChoTT'))
                  .map((b) => (
                  <tr key={b.id}>
                    <td style={{ color: '#10b981', fontWeight: '800' }}>{b.ticketCode}</td>
                    <td>{b.customerName} <br /><span style={{ fontSize: '0.8rem', color: '#9ca3af' }}>{b.customerPhone}</span></td>
                    <td><strong>{b.pitchName}</strong> <br /><span style={{ fontSize: '0.85rem', color: '#34d399' }}>{b.timeSlot}</span></td>
                    <td>{b.date}</td>
                    <td style={{ fontWeight: '700' }}>{b.depositAmount?.toLocaleString('vi-VN')} đ</td>
                    <td>
                      <span className={`badge ${
                        b.status === 'DEPOSITED' ? 'badge-success' : 
                        b.status === 'COMPLETED' ? 'badge-info' : 
                        b.status === 'PENDING' || b.status === 'ChoTT' ? 'badge-warning' : 'badge-danger'
                      }`}>
                        {
                          b.status === 'DEPOSITED' ? 'Đã đặt cọc' : 
                          b.status === 'COMPLETED' ? 'Đã duyệt / Nhận sân' : 
                          b.status === 'PENDING' || b.status === 'ChoTT' ? 'Chờ tiếp nhận' : 'Đã hủy / Từ chối'
                        }
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                        {/* Duyệt đơn / Nhận sân Button */}
                        {(b.status === 'DEPOSITED' || b.status === 'PENDING' || b.status === 'ChoTT') && (
                          <button
                            onClick={() => handleUpdateBookingStatus(b.id, 'COMPLETED')}
                            className="btn-primary"
                            style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem', background: '#10b981' }}
                            title="Xác nhận duyệt lịch đặt sân"
                          >
                            ✓ Duyệt đơn
                          </button>
                        )}

                        {/* Quét vé checkin button */}
                        {b.status === 'DEPOSITED' && (
                          <button
                            onClick={() => {
                              setScanQrInput(b.ticketCode);
                              window.scrollTo({ top: 300, behavior: 'smooth' });
                            }}
                            className="btn-secondary"
                            style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }}
                          >
                            Quét vé
                          </button>
                        )}

                        {/* Từ chối / Hủy đơn Button */}
                        {b.status !== 'CANCELLED' && (
                          <button
                            onClick={() => {
                              if (window.confirm(`Bạn có chắc chắn muốn từ chối / hủy vé ${b.ticketCode}?`)) {
                                handleUpdateBookingStatus(b.id, 'CANCELLED');
                              }
                            }}
                            className="btn-secondary"
                            style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem', color: '#f87171', borderColor: 'rgba(239, 68, 68, 0.4)' }}
                            title="Từ chối đơn đặt này"
                          >
                            ✕ Từ chối
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: BÁO CÁO DOANH THU (BM03) */}
      {activeTab === 'REPORT_REVENUE' && revenueReport && (
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <div>
              <h2 style={{ color: '#fff', fontSize: '1.4rem', fontWeight: '800' }}>{revenueReport.reportTitle}</h2>
              <p style={{ color: '#9ca3af', fontSize: '0.85rem' }}>Chỉ tính các đơn đặt có trạng thái "Đã cọc" hoặc "Đã thanh toán đủ".</p>
            </div>
            <button onClick={() => window.print()} className="btn-secondary" style={{ fontSize: '0.85rem' }}>
              🖨️ Xuất báo cáo PDF/In
            </button>
          </div>

          <div style={{ background: 'rgba(255,255,255,0.03)', padding: '1.25rem', borderRadius: '12px', marginBottom: '1.5rem', display: 'flex', gap: '3rem' }}>
            <div>
              <span style={{ fontSize: '0.8rem', color: '#9ca3af' }}>CỤM SÂN</span>
              <div style={{ color: '#fff', fontWeight: '700' }}>{venues.find(v => v.id === selectedVenueId)?.name}</div>
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: '#9ca3af' }}>TỔNG SỐ ĐƠN ĐẶT</span>
              <div style={{ color: '#10b981', fontWeight: '800', fontSize: '1.2rem' }}>{revenueReport.totalBookings} đơn</div>
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: '#9ca3af' }}>TỔNG DOANH THU THỰC TẾ</span>
              <div style={{ color: '#3b82f6', fontWeight: '800', fontSize: '1.2rem' }}>{revenueReport.totalRevenue.toLocaleString('vi-VN')} đ</div>
            </div>
          </div>

          <table className="custom-table">
            <thead>
              <tr>
                <th>Mã vé</th>
                <th>Khách hàng</th>
                <th>Khung giờ đá</th>
                <th>Tổng tiền</th>
                <th>Số tiền cọc đã thu</th>
              </tr>
            </thead>
            <tbody>
              {revenueReport.details.map((b) => (
                <tr key={b.id}>
                  <td style={{ color: '#10b981', fontWeight: '700' }}>{b.ticketCode}</td>
                  <td>{b.customerName}</td>
                  <td>{b.pitchName} | {b.timeSlot} ({b.date})</td>
                  <td style={{ fontWeight: '700' }}>{b.totalPrice.toLocaleString('vi-VN')} đ</td>
                  <td style={{ color: '#fbbf24', fontWeight: '700' }}>{b.depositAmount.toLocaleString('vi-VN')} đ</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 4: BÁO CÁO TỶ LỆ LẤP ĐẦY SÂN (BM09) */}
      {activeTab === 'REPORT_OCCUPANCY' && occupancyReport && (
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h2 style={{ color: '#fff', fontSize: '1.4rem', fontWeight: '800', marginBottom: '0.5rem' }}>{occupancyReport.reportTitle}</h2>
          <p style={{ color: '#9ca3af', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
            Tỉ lệ lấp đầy = (Số lượt đặt thành công / Tổng số khung giờ mở bán) × 100%.
          </p>

          <table className="custom-table">
            <thead>
              <tr>
                <th>STT</th>
                <th>Khung giờ vàng</th>
                <th>Số lượt đặt thành công</th>
                <th>Tổng khung giờ mở bán</th>
                <th>Tỉ lệ lấp đầy (%)</th>
              </tr>
            </thead>
            <tbody>
              {occupancyReport.details.map((item, idx) => (
                <tr key={idx}>
                  <td>{idx + 1}</td>
                  <td style={{ color: '#10b981', fontWeight: '700' }}>{item.timeSlot}</td>
                  <td>{item.bookedCount} lượt</td>
                  <td>{item.totalAvailable} ca</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div style={{ flex: 1, height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${item.occupancyRate}%`, background: '#10b981' }}></div>
                      </div>
                      <strong style={{ color: '#fff', minWidth: '50px' }}>{item.occupancyRate}%</strong>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal Add Timeslot (BM06) */}
      {showSlotModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', zIndex: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <div className="glass-panel" style={{ padding: '2rem', maxWidth: '500px', width: '100%', background: '#0f172a' }}>
            <h3 style={{ color: '#fff', fontSize: '1.3rem', fontWeight: '800', marginBottom: '1.5rem' }}>
              Cấu Hình Khung Giờ & Đơn Giá Mới
            </h3>

            <form onSubmit={handleAddTimeslot}>
              <div className="input-group">
                <label>Tên sân con</label>
                <input type="text" className="input-control" value={pitchName} onChange={e => setPitchName(e.target.value)} required />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="input-group">
                  <label>Loại sân (người)</label>
                  <select className="input-control" value={pitchType} onChange={e => setPitchType(e.target.value)}>
                    <option value="5">Sân 5</option>
                    <option value="7">Sân 7</option>
                    <option value="11">Sân 11</option>
                  </select>
                </div>

                <div className="input-group">
                  <label>Khung giờ áp dụng</label>
                  <input type="text" className="input-control" placeholder="17:00 - 18:30" value={timeSlot} onChange={e => setTimeSlot(e.target.value)} required />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="input-group">
                  <label>Loại ngày</label>
                  <input type="text" className="input-control" placeholder="Ngày thường / Giờ Vàng" value={dayType} onChange={e => setDayType(e.target.value)} required />
                </div>

                <div className="input-group">
                  <label>Đơn giá (VND)</label>
                  <input type="number" className="input-control" value={price} onChange={e => setPrice(e.target.value)} required />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <button type="button" onClick={() => setShowSlotModal(false)} className="btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>
                  Hủy
                </button>
                <button type="submit" className="btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
                  Lưu cấu hình
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
