import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Filter, Calendar, Clock, ChevronRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { apiFetch } from '../services/api';

export default function SearchPage() {
  const navigate = useNavigate();
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPitchType, setSelectedPitchType] = useState('ALL');
  const [selectedVenueOnMap, setSelectedVenueOnMap] = useState(null);

  useEffect(() => {
    fetchVenues();
  }, [selectedPitchType]);

  const fetchVenues = async () => {
    setLoading(true);
    try {
      let query = `/venues?status=ACTIVE`;
      if (selectedPitchType !== 'ALL') query += `&pitchType=${selectedPitchType}`;
      if (searchTerm) query += `&search=${encodeURIComponent(searchTerm)}`;

      const data = await apiFetch(query);
      setVenues(data.venues || []);
    } catch (e) {
      console.error('Fetch venues error', e);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchVenues();
  };

  return (
    <div className="container" style={{ padding: '2.5rem 1.5rem' }}>
      
      {/* Header & Filter Bar */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2.2rem', fontWeight: '800', color: '#fff', marginBottom: '0.5rem' }}>
          Tra Cứu Khung Giờ Sân Trống
        </h1>
        <p style={{ color: '#9ca3af', fontSize: '1rem' }}>
          Tìm kiếm trực quan theo vị trí bản đồ, loại sân 5/7/11 và đặt cọc an toàn trong 10 phút.
        </p>
      </div>

      {/* Filter Form */}
      <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '2.5rem' }}>
        <form onSubmit={handleSearchSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', alignItems: 'end' }}>
          
          <div className="input-group" style={{ marginBottom: 0 }}>
            <label><Search size={14} /> Tên sân hoặc khu vực</label>
            <input
              type="text"
              className="input-control"
              placeholder="VD: Bình Thạnh, Sài Gòn Arena..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="input-group" style={{ marginBottom: 0 }}>
            <label><Filter size={14} /> Loại sân (người)</label>
            <select
              className="input-control"
              value={selectedPitchType}
              onChange={(e) => setSelectedPitchType(e.target.value)}
            >
              <option value="ALL">Tất cả loại sân (5, 7, 11)</option>
              <option value="5">Sân 5 người</option>
              <option value="7">Sân 7 người</option>
              <option value="11">Sân 11 người</option>
            </select>
          </div>

          <button type="submit" className="btn-primary" style={{ height: '44px', justifyContent: 'center' }}>
            <Search size={18} /> Lọc kết quả
          </button>
        </form>
      </div>

      {/* Interactive Map & Venues Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '2rem', alignItems: 'start' }}>
        
        {/* Venues Cards */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
            <span style={{ color: '#fff', fontWeight: '700', fontSize: '1.1rem' }}>
              Danh sách cụm sân phù hợp ({venues.length})
            </span>
            <span style={{ color: '#10b981', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <span className="live-dot"></span> Cập nhật theo thời gian thực
            </span>
          </div>

          {loading ? (
            <div style={{ textTransform: 'uppercase', color: '#9ca3af', padding: '3rem', textAlign: 'center' }}>Đang tải danh sách sân...</div>
          ) : venues.length === 0 ? (
            <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center' }}>
              <AlertCircle size={48} color="#ef4444" style={{ margin: '0 auto 1rem' }} />
              <h3 style={{ color: '#fff', marginBottom: '0.5rem' }}>Không tìm thấy cụm sân nào phù hợp</h3>
              <p style={{ color: '#9ca3af', fontSize: '0.9rem' }}>Vui lòng thay đổi từ khóa hoặc bộ lọc loại sân để mở rộng phạm vi tìm kiếm.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {venues.map((venue) => (
                <div
                  key={venue.id}
                  className="glass-card"
                  style={{
                    padding: '1.5rem',
                    display: 'grid',
                    gridTemplateColumns: '220px 1fr auto',
                    gap: '1.5rem',
                    alignItems: 'center',
                    cursor: 'pointer'
                  }}
                  onClick={() => navigate(`/venues/${venue.id}`)}
                >
                  <img
                    src={venue.image}
                    alt={venue.name}
                    style={{ width: '100%', height: '140px', objectFit: 'cover', borderRadius: '12px' }}
                  />
                  <div>
                    <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '0.5rem' }}>
                      {venue.pitchTypes.map((pt) => (
                        <span key={pt} className="badge badge-info">Sân {pt}</span>
                      ))}
                    </div>
                    <h3 style={{ color: '#fff', fontSize: '1.25rem', marginBottom: '0.4rem' }}>{venue.name}</h3>
                    <p style={{ color: '#9ca3af', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.75rem' }}>
                      <MapPin size={16} color="#10b981" /> {venue.address}
                    </p>
                    <p style={{ color: '#d1d5db', fontSize: '0.85rem', lineClamp: 2, display: '-webkit-box', WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {venue.description}
                    </p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '0.75rem', color: '#9ca3af', display: 'block', marginBottom: '0.2rem' }}>Giá từ</span>
                    <div style={{ fontSize: '1.3rem', fontWeight: '800', color: '#10b981', marginBottom: '1rem' }}>
                      350.000đ <span style={{ fontSize: '0.75rem', color: '#9ca3af', fontWeight: 'normal' }}>/ ca</span>
                    </div>
                    <button className="btn-primary" style={{ padding: '0.6rem 1.2rem', fontSize: '0.9rem' }}>
                      Xem lịch trống <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Interactive Visual Map Widget */}
        <div className="glass-panel" style={{ padding: '1.5rem', position: 'sticky', top: '90px' }}>
          <h3 style={{ color: '#fff', fontSize: '1.1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <MapPin size={18} color="#10b981" /> Bản Đồ Vị Trí Sân
          </h3>
          
          <div style={{
            width: '100%',
            height: '380px',
            borderRadius: '12px',
            background: '#0d1527',
            position: 'relative',
            overflow: 'hidden',
            border: '1px solid rgba(255,255,255,0.1)'
          }}>
            {/* Grid pattern mock map */}
            <div style={{
              width: '100%',
              height: '100%',
              backgroundImage: 'radial-gradient(rgba(16, 185, 129, 0.2) 1px, transparent 0)',
              backgroundSize: '24px 24px'
            }}></div>

            {/* Pins */}
            {venues.map((v, i) => (
              <div
                key={v.id}
                style={{
                  position: 'absolute',
                  top: `${30 + i * 25}%`,
                  left: `${25 + i * 30}%`,
                  cursor: 'pointer',
                  transform: 'translate(-50%, -50%)',
                  zIndex: selectedVenueOnMap?.id === v.id ? 10 : 2
                }}
                onClick={() => setSelectedVenueOnMap(v)}
              >
                <div style={{
                  background: selectedVenueOnMap?.id === v.id ? '#10b981' : '#1f2937',
                  color: '#fff',
                  padding: '0.4rem 0.8rem',
                  borderRadius: '20px',
                  border: '2px solid #10b981',
                  fontSize: '0.75rem',
                  fontWeight: '700',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.3rem',
                  whiteSpace: 'nowrap'
                }}>
                  ⚽ {v.name.split(' ')[2] || v.name}
                </div>
              </div>
            ))}

            {selectedVenueOnMap && (
              <div style={{
                position: 'absolute',
                bottom: '10px',
                left: '10px',
                right: '10px',
                background: 'rgba(17, 24, 39, 0.95)',
                padding: '0.9rem',
                borderRadius: '10px',
                border: '1px solid #10b981'
              }}>
                <h4 style={{ color: '#fff', fontSize: '0.95rem' }}>{selectedVenueOnMap.name}</h4>
                <p style={{ color: '#9ca3af', fontSize: '0.75rem', margin: '0.2rem 0 0.5rem' }}>{selectedVenueOnMap.address}</p>
                <button onClick={() => navigate(`/venues/${selectedVenueOnMap.id}`)} className="btn-primary" style={{ width: '100%', padding: '0.4rem', fontSize: '0.8rem', justifyContent: 'center' }}>
                  Đặt sân tại đây
                </button>
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
