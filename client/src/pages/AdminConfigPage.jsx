import React, { useState, useEffect } from 'react';
import { Settings, Shield, CheckCircle2, Sliders } from 'lucide-react';
import { apiFetch } from '../services/api';

export default function AdminConfigPage() {
  const [minDepositRate, setMinDepositRate] = useState(30);
  const [cancelRefundHours, setCancelRefundHours] = useState(24);
  const [cancelRefundRate, setCancelRefundRate] = useState(80);
  const [holdTimeoutMinutes, setHoldTimeoutMinutes] = useState(10);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    setLoading(true);
    try {
      const data = await apiFetch('/config');
      if (data.config) {
        setMinDepositRate(data.config.minDepositRate || 30);
        setCancelRefundHours(data.config.cancelRefundHours || 24);
        setCancelRefundRate(data.config.cancelRefundRate || 80);
        setHoldTimeoutMinutes(data.config.holdTimeoutMinutes || 10);
      }
    } catch (e) {
      console.error('Fetch config error', e);
    } finally {
      setLoading(false);
    }
  };

  // UC12 / 1.5.2 Evolutionary requirement update
  const handleSaveConfig = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await apiFetch('/config', {
        method: 'PUT',
        body: JSON.stringify({
          minDepositRate,
          cancelRefundHours,
          cancelRefundRate,
          holdTimeoutMinutes
        })
      });

      alert(res.message);
      fetchConfig();
    } catch (e) {
      alert(e.message || 'Không thể lưu tham số hệ thống.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container" style={{ padding: '2.5rem 1.5rem', maxWidth: '750px' }}>
      
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2.2rem', fontWeight: '800', color: '#fff', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <Sliders size={32} color="#10b981" /> Cấu Hình Tham Số Hệ Thống
        </h1>
        <p style={{ color: '#9ca3af', fontSize: '1rem' }}>
          Thay đổi linh hoạt các tham số quy định đặt cọc, hủy sân và giữ chỗ mà không cần sửa mã nguồn.
        </p>
      </div>

      <div className="glass-panel" style={{ padding: '2.5rem' }}>
        
        {loading ? (
          <div style={{ textTransform: 'uppercase', color: '#9ca3af', textAlign: 'center', padding: '3rem' }}>Đang nạp cấu hình hệ thống...</div>
        ) : (
          <form onSubmit={handleSaveConfig}>
            
            {/* Config Item 1: Min Deposit Rate QD02 */}
            <div style={{ background: 'rgba(255,255,255,0.03)', padding: '1.25rem', borderRadius: '12px', marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <label style={{ color: '#fff', fontWeight: '700', fontSize: '1rem' }}>
                  1. Tỷ lệ đặt cọc tối thiểu
                </label>
                <span className="badge badge-success" style={{ fontSize: '0.85rem' }}>{minDepositRate}% giá trị đơn</span>
              </div>
              <p style={{ color: '#9ca3af', fontSize: '0.825rem', marginBottom: '1rem' }}>
                Miền giá trị tiến hóa: từ <strong>10%</strong> đến <strong>100%</strong>. Áp dụng cho mọi đơn đặt sân.
              </p>
              <input
                type="range"
                min="10"
                max="100"
                step="5"
                value={minDepositRate}
                onChange={(e) => setMinDepositRate(Number(e.target.value))}
                style={{ width: '100%', accentColor: '#10b981' }}
              />
            </div>

            {/* Config Item 2: Cancel Refund Hours QD01 */}
            <div style={{ background: 'rgba(255,255,255,0.03)', padding: '1.25rem', borderRadius: '12px', marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <label style={{ color: '#fff', fontWeight: '700', fontSize: '1rem' }}>
                  2. Thời gian giới hạn cho phép hủy hoàn cọc
                </label>
                <span className="badge badge-info" style={{ fontSize: '0.85rem' }}>{cancelRefundHours} tiếng trước giờ đá</span>
              </div>
              <p style={{ color: '#9ca3af', fontSize: '0.825rem', marginBottom: '1rem' }}>
                Miền giá trị tiến hóa: từ <strong>12 tiếng</strong> đến <strong>72 tiếng</strong>. Hủy trước mốc này được hoàn {cancelRefundRate}% cọc.
              </p>
              <input
                type="range"
                min="12"
                max="72"
                step="6"
                value={cancelRefundHours}
                onChange={(e) => setCancelRefundHours(Number(e.target.value))}
                style={{ width: '100%', accentColor: '#3b82f6' }}
              />
            </div>

            {/* Config Item 3: Hold Timeout Minutes QD03 */}
            <div style={{ background: 'rgba(255,255,255,0.03)', padding: '1.25rem', borderRadius: '12px', marginBottom: '2rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <label style={{ color: '#fff', fontWeight: '700', fontSize: '1rem' }}>
                  3. Thời gian giữ chỗ chờ thanh toán cọc
                </label>
                <span className="badge badge-warning" style={{ fontSize: '0.85rem' }}>{holdTimeoutMinutes} phút</span>
              </div>
              <p style={{ color: '#9ca3af', fontSize: '0.825rem', marginBottom: '1rem' }}>
                Miền giá trị tiến hóa: từ <strong>5 phút</strong> đến <strong>30 phút</strong>. Hệ thống tự động giải phóng sân nếu quá hạn.
              </p>
              <input
                type="range"
                min="5"
                max="30"
                step="1"
                value={holdTimeoutMinutes}
                onChange={(e) => setHoldTimeoutMinutes(Number(e.target.value))}
                style={{ width: '100%', accentColor: '#fbbf24' }}
              />
            </div>

            <button type="submit" disabled={saving} className="btn-primary" style={{ width: '100%', padding: '1rem', fontSize: '1.05rem', justifyContent: 'center' }}>
              {saving ? 'Đang lưu cấu hình...' : 'Lưu và Áp Dụng Cấu Hình Tham Số'}
            </button>

          </form>
        )}

      </div>

    </div>
  );
}
