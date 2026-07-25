const express = require('express');
const router = express.Router();
const { readDB, createComplaint, updateComplaint } = require('../db');
const { authenticateToken, requireRole } = require('../middleware/auth');

// Get complaints list (Admin / Customer)
router.get('/', authenticateToken, async (req, res) => {
  try {
    const db = await readDB();
    let list = db.complaints;

    if (req.user.role === 'customer') {
      list = list.filter(c => c.customerId === req.user.id);
    }

    res.json({ complaints: list });
  } catch (err) {
    console.error('Get complaints error:', err);
    res.status(500).json({ message: 'Lỗi máy chủ khi lấy danh sách khiếu nại.' });
  }
});

// UC11 / BM07: Submit complaint
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { bookingCode, content, priority } = req.body;

    if (!content) {
      return res.status(400).json({ message: 'Vui lòng cung cấp nội dung khiếu nại.' });
    }

    const cmpId = 'KN' + Date.now().toString().slice(-6);

    const newComplaint = {
      id: cmpId,
      complaintCode: cmpId,
      customerId: req.user.id,
      customerName: req.user.name,
      bookingCode: bookingCode || 'BK001',
      content,
      priority: priority || 'MEDIUM',
      status: 'PENDING',
      createdAt: new Date().toISOString()
    };

    await createComplaint(newComplaint);

    res.json({
      message: 'Gửi khiếu nại thành công! Bộ phận CSKH sẽ phản hồi trong vòng 48 giờ.',
      complaint: newComplaint
    });
  } catch (err) {
    console.error('Create complaint error:', err);
    res.status(500).json({ message: 'Lỗi khi gửi khiếu nại.' });
  }
});

// Admin / CSKH UC11: Resolve complaint
router.put('/:id/resolve', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const { resolutionText, status } = req.body;

    await updateComplaint(req.params.id, status || 'RESOLVED', resolutionText);

    res.json({
      message: `Đã cập nhật phương án xử lý khiếu nại!`
    });
  } catch (err) {
    console.error('Resolve complaint error:', err);
    res.status(500).json({ message: 'Lỗi khi cập nhật khiếu nại.' });
  }
});

module.exports = router;
