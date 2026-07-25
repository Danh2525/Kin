const express = require('express');
const router = express.Router();
const { readDB, updateSystemConfig } = require('../db');
const { authenticateToken, requireRole } = require('../middleware/auth');

// Get system configs
router.get('/', async (req, res) => {
  try {
    const db = await readDB();
    res.json({ config: db.systemConfig });
  } catch (err) {
    console.error('Get config error:', err);
    res.status(500).json({ message: 'Lỗi máy chủ khi lấy cấu hình.' });
  }
});

// UC12: Update system config (Admin only)
router.put('/', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const { minDepositRate, cancelRefundHours, cancelRefundRate, holdTimeoutMinutes, complaintSlaHours } = req.body;
    const db = await readDB();

    if (minDepositRate !== undefined) {
      if (minDepositRate < 10 || minDepositRate > 100) {
        return res.status(400).json({ message: 'Tỷ lệ cọc tối thiểu phải từ 10% đến 100%.' });
      }
      db.systemConfig.minDepositRate = Number(minDepositRate);
    }

    if (cancelRefundHours !== undefined) {
      if (cancelRefundHours < 12 || cancelRefundHours > 72) {
        return res.status(400).json({ message: 'Thời gian giới hạn hủy lịch phải từ 12 đến 72 tiếng.' });
      }
      db.systemConfig.cancelRefundHours = Number(cancelRefundHours);
    }

    if (cancelRefundRate !== undefined) {
      db.systemConfig.cancelRefundRate = Number(cancelRefundRate);
    }

    if (holdTimeoutMinutes !== undefined) {
      if (holdTimeoutMinutes < 5 || holdTimeoutMinutes > 30) {
        return res.status(400).json({ message: 'Thời gian chờ hoàn tất giữ chỗ phải từ 5 đến 30 phút.' });
      }
      db.systemConfig.holdTimeoutMinutes = Number(holdTimeoutMinutes);
    }

    if (complaintSlaHours !== undefined) {
      db.systemConfig.complaintSlaHours = Number(complaintSlaHours);
    }

    await updateSystemConfig(db.systemConfig);

    res.json({
      message: 'Cập nhật cấu hình tham số hệ thống vào SQL Server thành công!',
      config: db.systemConfig
    });
  } catch (err) {
    console.error('Update config error:', err);
    res.status(500).json({ message: 'Lỗi khi cập nhật cấu hình.' });
  }
});

module.exports = router;
