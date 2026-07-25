const express = require('express');
const router = express.Router();
const { readDB, createTimeSlot, updateTimeSlotStatus } = require('../db');
const { authenticateToken, requireRole } = require('../middleware/auth');

// Get timeslots for a venue or filter by parameters (BM08)
router.get('/', async (req, res) => {
  try {
    const { venueId, date, pitchType, status } = req.query;
    const db = await readDB();

    let slots = db.timeslots;

    if (venueId) {
      slots = slots.filter(s => s.venueId === venueId);
    }
    if (pitchType) {
      slots = slots.filter(s => s.pitchType === pitchType);
    }
    if (status) {
      slots = slots.filter(s => s.status === status);
    }

    res.json({ timeslots: slots });
  } catch (err) {
    console.error('Get timeslots error:', err);
    res.status(500).json({ message: 'Lỗi máy chủ khi lấy danh sách khung giờ.' });
  }
});

// UC08 / BM06: Config Timeslot & Price
router.post('/', authenticateToken, requireRole(['owner', 'admin']), async (req, res) => {
  try {
    const { venueId, pitchName, pitchType, timeSlot, dayType, price, status } = req.body;

    if (!venueId || !pitchName || !timeSlot || !price) {
      return res.status(400).json({ message: 'Vui lòng cung cấp đầy đủ thông tin khung giờ và đơn giá.' });
    }

    const db = await readDB();
    const venue = db.venues.find(v => v.id === venueId);
    if (!venue) return res.status(404).json({ message: 'Không tìm thấy cụm sân.' });

    const newSlot = {
      id: 'L' + Date.now().toString().slice(-7),
      venueId,
      pitchName,
      pitchType: pitchType || '5',
      timeSlot,
      dayType: dayType || 'Ngày thường',
      price: Number(price),
      status: status || 'TRONG',
      date: new Date().toISOString().split('T')[0]
    };

    await createTimeSlot(newSlot);

    res.json({ message: 'Cấu hình khung giờ và bảng giá thành công!', timeslot: newSlot });
  } catch (err) {
    console.error('Config timeslot error:', err);
    res.status(500).json({ message: 'Lỗi máy chủ khi tạo khung giờ: ' + (err.message || '') });
  }
});

// Update slot status / price
router.put('/:id', authenticateToken, requireRole(['owner', 'admin']), async (req, res) => {
  try {
    const { price, status, dayType } = req.body;
    
    await updateTimeSlotStatus(req.params.id, price, status, dayType);

    res.json({ message: 'Cập nhật khung giờ thành công!' });
  } catch (err) {
    console.error('Update timeslot error:', err);
    res.status(500).json({ message: 'Lỗi khi cập nhật khung giờ.' });
  }
});

module.exports = router;
