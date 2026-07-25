import React from 'react';
import { Shield, PhoneCall, Mail, MapPin, Globe } from 'lucide-react';

export default function Footer() {
  return (
    <footer style={{ marginTop: '5rem', borderTop: '1px solid rgba(255, 255, 255, 0.1)', background: 'rgba(9, 13, 22, 0.95)', padding: '3rem 0 1.5rem' }}>
      <div className="container">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '2.5rem', marginBottom: '2.5rem' }}>
          
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <span style={{ fontSize: '1.8rem' }}>⚽</span>
              <span style={{ fontSize: '1.5rem', fontWeight: '800', color: '#fff' }}>MATCH<span style={{ color: '#10b981' }}>DAY</span></span>
            </div>
            <p style={{ color: '#9ca3af', fontSize: '0.9rem', lineHeight: '1.6' }}>
              Nền tảng công nghệ quản lý sân bóng đá, đặt cọc giữ chỗ trực tuyến và kết nối cộng đồng ghép kèo hàng đầu Việt Nam.
            </p>
          </div>

          <div>
            <h4 style={{ color: '#fff', fontSize: '1rem', fontWeight: '700', marginBottom: '1rem' }}>Quy Định Hệ Thống</h4>
            <ul style={{ listStyle: 'none', color: '#9ca3af', fontSize: '0.875rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              <li>Hủy sân & Hoàn 80% cọc trước 24h</li>
              <li>Thanh toán đặt cọc tối thiểu 30%</li>
              <li>Khóa sân tạm thời 10 phút giữ chỗ</li>
              <li>Quét mã QR nhận sân</li>
              <li>Xử lý khiếu nại trong 48 giờ</li>
            </ul>
          </div>

          <div>
            <h4 style={{ color: '#fff', fontSize: '1rem', fontWeight: '700', marginBottom: '1rem' }}>Bộ Phận Chăm Sóc Khách Hàng</h4>
            <div style={{ color: '#9ca3af', fontSize: '0.875rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}><PhoneCall size={16} color="#10b981" /> Hotline 24/7: 1900-MATCHDAY</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}><Mail size={16} color="#10b981" /> Email: cskh@matchday.vn</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}><MapPin size={16} color="#10b981" /> Tòa nhà MatchDay Tower, TP.HCM</div>
            </div>
          </div>

          <div>
            <h4 style={{ color: '#fff', fontSize: '1rem', fontWeight: '700', marginBottom: '1rem' }}>Đối Tác Kinh Doanh</h4>
            <p style={{ color: '#9ca3af', fontSize: '0.875rem', lineHeight: '1.6', marginBottom: '1rem' }}>
              Bạn là chủ sân bóng? Đăng ký hợp tác với MatchDay để tiếp cận hàng triệu khách hàng và tối ưu tỷ lệ lấp đầy.
            </p>
            <a href="/owner/register-venue" className="btn-secondary" style={{ fontSize: '0.85rem', padding: '0.5rem 1rem' }}>
              Đăng ký hợp tác ngay
            </a>
          </div>

        </div>

        <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '1.5rem', textAlign: 'center', color: '#6b7280', fontSize: '0.8rem' }}>
          © 2026 MatchDay Application. Tất cả quyền được bảo lưu. Tuân thủ tiêu chuẩn ISO/IEC 27001 & HMAC-SHA512.
        </div>
      </div>
    </footer>
  );
}
