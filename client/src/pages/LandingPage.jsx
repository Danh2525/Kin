import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Calendar, ShieldCheck, Users, Zap, CheckCircle, ArrowRight } from 'lucide-react';

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div>
      {/* Hero Banner */}
      <section style={{
        position: 'relative',
        padding: '5rem 0 6rem',
        background: 'linear-gradient(180deg, rgba(16, 185, 129, 0.12) 0%, rgba(9, 13, 22, 1) 100%)',
        overflow: 'hidden'
      }}>
        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ textAlign: 'center', maxWidth: '850px', margin: '0 auto' }}>
            <span className="badge badge-success" style={{ marginBottom: '1.25rem', padding: '0.4rem 1rem', fontSize: '0.85rem' }}>
              <Zap size={14} /> Nền Tảng Đặt Sân Bóng Đá Công Nghệ Real-time
            </span>
            <h1 style={{ fontSize: '3.2rem', fontWeight: '800', lineHeight: '1.15', marginBottom: '1.5rem', color: '#fff' }}>
              Đặt Sân Nhanh Chóng <br />
              <span style={{ background: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                Ghép Kèo Tìm Đối Thủ
              </span> Dễ Dàng
            </h1>
            <p style={{ fontSize: '1.15rem', color: '#9ca3af', marginBottom: '2.5rem', lineHeight: '1.7' }}>
              Không còn nỗi lo gọi điện thủ công, bị bùng lịch hẹn hay không đủ đội đá. MatchDay tự động khóa lịch trống 10 phút, đặt cọc 30% và hỗ trợ kết nối đối thủ tức thì.
            </p>

            {/* Quick Actions */}
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/search" className="btn-primary" style={{ padding: '1rem 2rem', fontSize: '1.1rem' }}>
                <Search size={20} /> Tìm sân trống ngay
              </Link>
              <Link to="/community" className="btn-secondary" style={{ padding: '1rem 2rem', fontSize: '1.1rem' }}>
                <Users size={20} /> Xem tin ghép kèo
              </Link>
            </div>
          </div>

          {/* Feature Highlights Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginTop: '4.5rem' }}>
            
            <div className="glass-card" style={{ padding: '2rem' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem', color: '#10b981' }}>
                <Search size={24} />
              </div>
              <h3 style={{ color: '#fff', fontSize: '1.2rem', marginBottom: '0.6rem' }}>Tra Cứu Khung Giờ Trống</h3>
              <p style={{ color: '#9ca3af', fontSize: '0.9rem', lineHeight: '1.6' }}>
                Lọc theo vị trí gần nhất, loại sân 5/7/11 và khung giờ vàng. Cập nhật trạng thái sân trống theo thời gian thực.
              </p>
            </div>

            <div className="glass-card" style={{ padding: '2rem' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(59, 130, 246, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem', color: '#3b82f6' }}>
                <ShieldCheck size={24} />
              </div>
              <h3 style={{ color: '#fff', fontSize: '1.2rem', marginBottom: '0.6rem' }}>Đặt Cọc Online 30%</h3>
              <p style={{ color: '#9ca3af', fontSize: '0.9rem', lineHeight: '1.6' }}>
                Thanh toán an toàn qua MoMo / VNPAY. Tự động giữ chỗ 10 phút và cấp Vé Đặt Sân mã QR chính thức.
              </p>
            </div>

            <div className="glass-card" style={{ padding: '2rem' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(251, 191, 36, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem', color: '#fbbf24' }}>
                <Users size={24} />
              </div>
              <h3 style={{ color: '#fff', fontSize: '1.2rem', marginBottom: '0.6rem' }}>Ghép Kèo Cộng Đồng</h3>
              <p style={{ color: '#9ca3af', fontSize: '0.9rem', lineHeight: '1.6' }}>
                Thiếu người hoặc cần tìm đội bóng khác giao lưu? Đăng bài ghép kèo công khai ngay sau khi cọc sân.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* Stats counter */}
      <section style={{ padding: '3rem 0', background: 'rgba(17, 24, 39, 0.6)', borderTop: '1px solid rgba(255,255,255,0.05)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <div className="container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2rem', textAlign: 'center' }}>
          <div>
            <div style={{ fontSize: '2.5rem', fontWeight: '800', color: '#10b981' }}>691+</div>
            <div style={{ color: '#9ca3af', fontSize: '0.9rem' }}>Lượt đặt sân thành công / tháng</div>
          </div>
          <div>
            <div style={{ fontSize: '2.5rem', fontWeight: '800', color: '#3b82f6' }}>&lt; 0.5s</div>
            <div style={{ color: '#9ca3af', fontSize: '0.9rem' }}>Tốc độ khóa sân chống trùng lịch</div>
          </div>
          <div>
            <div style={{ fontSize: '2.5rem', fontWeight: '800', color: '#fbbf24' }}>80%</div>
            <div style={{ color: '#9ca3af', fontSize: '0.9rem' }}>Tỷ lệ hoàn cọc khi hủy trước 24h</div>
          </div>
          <div>
            <div style={{ fontSize: '2.5rem', fontWeight: '800', color: '#a855f7' }}>100%</div>
            <div style={{ color: '#9ca3af', fontSize: '0.9rem' }}>Cụm sân verified bởi Admin</div>
          </div>
        </div>
      </section>

      {/* CTA Box */}
      <section style={{ padding: '5rem 0' }}>
        <div className="container">
          <div className="glass-panel" style={{ padding: '3.5rem 2.5rem', textAlign: 'center', background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(15, 23, 42, 0.9) 100%)' }}>
            <h2 style={{ fontSize: '2.2rem', color: '#fff', marginBottom: '1rem' }}>Sẵn Sàng Cho Trận Đấu Tiếp Theo?</h2>
            <p style={{ color: '#d1d5db', maxWidth: '600px', margin: '0 auto 2rem', fontSize: '1.05rem' }}>
              Trải nghiệm hệ thống đặt sân hiện đại, minh bạch và không lo bị bùng lịch hẹn ngay hôm nay!
            </p>
            <button onClick={() => navigate('/search')} className="btn-primary" style={{ padding: '1rem 2.5rem', fontSize: '1.1rem' }}>
              Khám phá danh sách sân trống <ArrowRight size={20} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
