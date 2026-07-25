import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlusCircle, ArrowLeft, AlertCircle } from 'lucide-react';
import { apiFetch } from '../services/api';

export default function OwnerRegisterPage() {
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [pitchTypes, setPitchTypes] = useState(['5', '7']);
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('https://images.unsplash.com/photo-1575361204480-aadea25e6e68?auto=format&fit=crop&w=800&q=80');
  const [errorMessage, setErrorMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handlePitchTypeToggle = (type) => {
    if (pitchTypes.includes(type)) {
      if (pitchTypes.length === 1) return;
      setPitchTypes(pitchTypes.filter(t => t !== type));
    } else {
      setPitchTypes([...pitchTypes, type]);
    }
  };

  // UC07 / BM01: Submit registration
  const handleSubmitVenue = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!name || !address || !phone) {
      setErrorMessage('Vui lòng điền đầy đủ Tên cụm sân, Địa chỉ và Số điện thoại.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch('/venues', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          address: address.trim(),
          phone: phone.trim(),
          pitchTypes,
          description,
          image
        })
      });

      alert(res.message);
      navigate('/owner/dashboard');
    } catch (e) {
      setErrorMessage(e.message || 'Đăng ký cụm sân không thành công. Vui lòng kiểm tra lại thông tin.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container" style={{ padding: '2.5rem 1.5rem', maxWidth: '750px' }}>
      
      <button onClick={() => navigate('/owner/dashboard')} className="btn-secondary" style={{ marginBottom: '1.5rem', padding: '0.4rem 1rem', fontSize: '0.85rem' }}>
        <ArrowLeft size={16} /> Quay lại trang quản lý
      </button>

      <div className="glass-panel" style={{ padding: '2.5rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: '800', color: '#fff', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <PlusCircle size={28} color="#10b981" /> Phiếu Đăng Ký Cụm Sân Mới
        </h1>
        <p style={{ color: '#9ca3af', fontSize: '0.9rem', marginBottom: '2rem', lineHeight: '1.6' }}>
          Khởi tạo hồ sơ đối tác kinh doanh. Thông tin chỉ được kích hoạt hiển thị sau khi Ban quản trị (Admin) xác minh đầy đủ.
        </p>

        {errorMessage && (
          <div style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#f87171', padding: '0.9rem 1.2rem', borderRadius: '12px', fontSize: '0.9rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <AlertCircle size={20} /> {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmitVenue}>
          
          <div className="input-group">
            <label>Tên cụm sân</label>
            <input
              type="text"
              className="input-control"
              placeholder="VD: Cụm Sân Bóng Sài Gòn Arena..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="input-group">
            <label>Địa chỉ chính xác cụm sân</label>
            <input
              type="text"
              className="input-control"
              placeholder="VD: 234 Điện Biên Phủ, Phường 15, Bình Thạnh..."
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
            />
          </div>

          <div className="input-group">
            <label>Số điện thoại hotline liên hệ</label>
            <input
              type="text"
              className="input-control"
              placeholder="VD: 0901234567"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          </div>

          <div className="input-group">
            <label>Các loại sân hỗ trợ (5/7/11 người)</label>
            <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
              {['5', '7', '11'].map(pt => (
                <button
                  key={pt}
                  type="button"
                  onClick={() => handlePitchTypeToggle(pt)}
                  className={pitchTypes.includes(pt) ? 'btn-primary' : 'btn-secondary'}
                  style={{ padding: '0.6rem 1.2rem', fontSize: '0.9rem' }}
                >
                  Sân {pt} người
                </button>
              ))}
            </div>
          </div>

          <div className="input-group">
            <label>Hình ảnh thực tế cụm sân (URL Link)</label>
            <input
              type="url"
              className="input-control"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              required
            />
          </div>

          <div className="input-group">
            <label>Mô tả tiện ích (đèn chiếu sáng, bãi đỗ xe, căng tin...)</label>
            <textarea
              className="input-control"
              rows={3}
              placeholder="Giới thiệu hệ thống mặt cỏ, phòng tắm nóng lạnh..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            ></textarea>
          </div>

          <button type="submit" disabled={submitting} className="btn-primary" style={{ width: '100%', padding: '1rem', fontSize: '1.05rem', justifyContent: 'center', marginTop: '1rem' }}>
            {submitting ? 'Đang gửi hồ sơ...' : 'Gửi hồ sơ đăng ký cụm sân'}
          </button>

        </form>
      </div>

    </div>
  );
}
