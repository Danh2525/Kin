const express = require('express');
const router = express.Router();
const { readDB, createVenue, updateVenueStatus } = require('../db');
const { authenticateToken, requireRole } = require('../middleware/auth');

// UC02: Search & list active venues (Public)
router.get('/', async (req, res) => {
  try {
    const { search, pitchType, status } = req.query;
    const db = await readDB();

    let results = db.venues;

    if (status) {
      results = results.filter(v => v.status === status);
    } else if (!req.query.all) {
      results = results.filter(v => v.status === 'ACTIVE');
    }

    if (search) {
      const q = search.toLowerCase();
      results = results.filter(v => 
        v.name.toLowerCase().includes(q) || 
        v.address.toLowerCase().includes(q)
      );
    }

    if (pitchType) {
      results = results.filter(v => v.pitchTypes.includes(pitchType));
    }

    res.json({ venues: results });
  } catch (err) {
    console.error('Get venues error:', err);
    res.status(500).json({ message: 'Lỗi máy chủ khi lấy danh sách sân.' });
  }
});

// Get venue details + timeslots
router.get('/:id', async (req, res) => {
  try {
    const db = await readDB();
    const venue = db.venues.find(v => v.id === req.params.id);
    if (!venue) return res.status(404).json({ message: 'Không tìm thấy cụm sân.' });

    const slots = db.timeslots.filter(s => s.venueId === venue.id);

    res.json({ venue, timeslots: slots });
  } catch (err) {
    console.error('Get venue detail error:', err);
    res.status(500).json({ message: 'Lỗi máy chủ khi lấy thông tin sân.' });
  }
});

// UC07 / BM01: Register venue (Owner)
router.post('/', authenticateToken, requireRole(['owner', 'admin']), async (req, res) => {
  try {
    const { name, address, phone, pitchTypes, description, image, lat, lng } = req.body;

    if (!name || !address || !phone || !pitchTypes || pitchTypes.length === 0) {
      return res.status(400).json({ message: 'Vui lòng điền đầy đủ: Tên cụm sân, Địa chỉ, Số điện thoại và Loại sân.' });
    }

    const db = await readDB();

    // Check existing name/phone/address (MS11)
    const dup = db.venues.find(v => 
      v.name.trim().toLowerCase() === name.trim().toLowerCase() ||
      v.phone === phone || 
      v.address.toLowerCase() === address.toLowerCase()
    );
    if (dup) {
      return res.status(400).json({ code: 'MS11', message: 'Tên cụm sân, địa chỉ hoặc số điện thoại liên hệ đã tồn tại trên hệ thống. Vui lòng kiểm tra lại.' });
    }

    const newId = ('CS' + Date.now().toString().slice(-6)).slice(0, 10);

    const newVenue = {
      id: newId,
      code: newId,
      name: name.trim(),
      address: address.trim(),
      phone: phone.trim(),
      pitchTypes: Array.isArray(pitchTypes) ? pitchTypes : pitchTypes.split(','),
      image: image || 'https://images.unsplash.com/photo-1575361204480-aadea25e6e68?auto=format&fit=crop&w=800&q=80',
      description: description || 'Cụm sân hiện đại, tiện nghi đầy đủ.',
      lat: parseFloat(lat) || 10.7769,
      lng: parseFloat(lng) || 106.7009,
      ownerId: req.user.id,
      status: req.user.role === 'admin' ? 'ACTIVE' : 'PENDING',
      createdAt: new Date().toISOString()
    };

    await createVenue(newVenue);

    res.json({
      code: 'MS10',
      message: 'Hồ sơ đăng ký cụm sân của bạn đã được gửi thành công. Ban quản trị sẽ tiến hành kiểm duyệt và phản hồi trong vòng 24 giờ làm việc.',
      venue: newVenue
    });
  } catch (err) {
    console.error('Register venue error:', err);
    if (err.number === 2627 || err.number === 2601) {
      return res.status(400).json({ code: 'MS11', message: 'Tên cụm sân này đã tồn tại trong CSDL SQL Server. Vui lòng chọn tên khác.' });
    }
    res.status(500).json({ message: 'Lỗi máy chủ khi đăng ký cụm sân: ' + (err.message || '') });
  }
});

// Admin: Approve venue (UC07 Alt flow 1)
router.put('/:id/approve', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const db = await readDB();
    const venue = db.venues.find(v => v.id === req.params.id);
    if (!venue) return res.status(404).json({ message: 'Không tìm thấy cụm sân.' });

    await updateVenueStatus(req.params.id, 'ACTIVE');

    res.json({ message: `Đã phê duyệt hoạt động cụm sân "${venue.name}"!`, venue });
  } catch (err) {
    console.error('Approve venue error:', err);
    res.status(500).json({ message: 'Lỗi máy chủ khi phê duyệt sân.' });
  }
});

module.exports = router;
