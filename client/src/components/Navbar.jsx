import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Calendar, Search, Users, Shield, PlusCircle, LogOut, User, BarChart2, MessageSquare, Settings } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <header className="glass-panel" style={{ position: 'sticky', top: 0, zIndex: 100, borderRadius: 0, borderTop: 'none', borderLeft: 'none', borderRight: 'none' }}>
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '70px' }}>
        
        {/* Brand Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', textDecoration: 'none' }}>
          <div style={{
            width: '42px',
            height: '42px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.5rem',
            boxShadow: '0 0 15px rgba(16, 185, 129, 0.4)'
          }}>
            ⚽
          </div>
          <div>
            <span style={{ fontSize: '1.4rem', fontWeight: '800', letterSpacing: '-0.5px', color: '#fff' }}>
              MATCH<span style={{ color: '#10b981' }}>DAY</span>
            </span>
            <span style={{ display: 'block', fontSize: '0.65rem', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '1px' }}>
              Đặt sân & Ghép kèo 24/7
            </span>
          </div>
        </Link>

        {/* Navigation Links based on User Role */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          
          {/* Public / Common links */}
          <Link to="/search" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: isActive('/search') ? '#10b981' : '#d1d5db', fontWeight: isActive('/search') ? '700' : '500', fontSize: '0.925rem' }}>
            <Search size={18} /> Tra cứu sân
          </Link>

          <Link to="/community" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: isActive('/community') ? '#10b981' : '#d1d5db', fontWeight: isActive('/community') ? '700' : '500', fontSize: '0.925rem' }}>
            <Users size={18} /> Cộng đồng Ghép Kèo
          </Link>

          {/* Customer specific links */}
          {user && user.role === 'customer' && (
            <>
              <Link to="/my-bookings" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: isActive('/my-bookings') ? '#10b981' : '#d1d5db', fontWeight: isActive('/my-bookings') ? '700' : '500', fontSize: '0.925rem' }}>
                <Calendar size={18} /> Lịch sử đặt sân
              </Link>
              <Link to="/complaints" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: isActive('/complaints') ? '#10b981' : '#d1d5db', fontWeight: isActive('/complaints') ? '700' : '500', fontSize: '0.925rem' }}>
                <MessageSquare size={18} /> Khiếu nại
              </Link>
            </>
          )}

          {/* Owner specific links */}
          {user && user.role === 'owner' && (
            <>
              <Link to="/owner/dashboard" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: isActive('/owner/dashboard') ? '#10b981' : '#d1d5db', fontWeight: isActive('/owner/dashboard') ? '700' : '500', fontSize: '0.925rem' }}>
                <BarChart2 size={18} /> Quản lý sân & Giá
              </Link>
              <Link to="/owner/register-venue" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: isActive('/owner/register-venue') ? '#10b981' : '#d1d5db', fontWeight: isActive('/owner/register-venue') ? '700' : '500', fontSize: '0.925rem' }}>
                <PlusCircle size={18} /> Đăng ký sân mới
              </Link>
            </>
          )}

          {/* Admin specific links */}
          {user && user.role === 'admin' && (
            <>
              <Link to="/admin/dashboard" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: isActive('/admin/dashboard') ? '#10b981' : '#d1d5db', fontWeight: isActive('/admin/dashboard') ? '700' : '500', fontSize: '0.925rem' }}>
                <Shield size={18} /> Quản trị Admin
              </Link>
              <Link to="/admin/config" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: isActive('/admin/config') ? '#10b981' : '#d1d5db', fontWeight: isActive('/admin/config') ? '700' : '500', fontSize: '0.925rem' }}>
                <Settings size={18} /> Tham số hệ thống
              </Link>
            </>
          )}
        </nav>

        {/* User Status / Login Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '0.875rem', fontWeight: '700', color: '#fff' }}>{user.name}</div>
                <span className={`badge ${user.role === 'admin' ? 'badge-danger' : user.role === 'owner' ? 'badge-info' : 'badge-success'}`}>
                  {user.role === 'admin' ? 'BAN QUẢN TRỊ' : user.role === 'owner' ? 'CHỦ SÂN' : 'KHÁCH HÀNG'}
                </span>
              </div>
              <button 
                onClick={() => { logout(); navigate('/login'); }} 
                className="btn-secondary" 
                style={{ padding: '0.5rem 0.75rem', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem' }} 
                title="Đăng xuất"
              >
                <LogOut size={16} /> Đăng xuất
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <Link to="/login" className="btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>Đăng nhập</Link>
              <Link to="/register" className="btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>Đăng ký</Link>
            </div>
          )}
        </div>

      </div>
    </header>
  );
}
