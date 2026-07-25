const express = require('express');
const router = express.Router();
const { readDB, createBooking, updateBookingStatus } = require('../db');
const { authenticateToken, requireRole } = require('../middleware/auth');

// Get current user's bookings or owner/admin bookings
router.get('/', authenticateToken, async (req, res) => {
  try {
    const db = await readDB();
    let list = db.bookings;

    if (req.user.role === 'customer') {
      list = list.filter(b => b.customerId === req.user.id);
    } else if (req.user.role === 'owner') {
      const ownerVenues = db.venues.filter(v => v.ownerId === req.user.id).map(v => v.id);
      list = list.filter(b => ownerVenues.includes(b.venueId));
    }

    res.json({ bookings: list });
  } catch (err) {
    console.error('Get bookings error:', err);
    res.status(500).json({ message: 'Lỗi máy chủ khi lấy danh sách đặt sân.' });
  }
});

// UC04: Hold pitch for 10 minutes (QD03)
router.post('/hold', authenticateToken, async (req, res) => {
  try {
    const { slotId } = req.body;
    if (!slotId) return res.status(400).json({ message: 'Vui lòng chọn khung giờ sân.' });

    const db = await readDB();
    const slot = db.timeslots.find(s => s.id === slotId);

    if (!slot) return res.status(404).json({ message: 'Khung giờ không tồn tại.' });

    if (slot.status !== 'TRONG') {
      return res.status(400).json({
        code: 'MS05',
        message: 'Khung giờ bạn chọn vừa có người đặt trước. Vui lòng chọn một khung giờ hoặc sân khác.'
      });
    }

    const venue = db.venues.find(v => v.id === slot.venueId);

    const holdMinutes = db.systemConfig.holdTimeoutMinutes || 10;
    const minDepositRate = db.systemConfig.minDepositRate || 30;

    const now = Date.now();
    const autoUnlockAt = new Date(now + holdMinutes * 60000).toISOString();

    const depositAmount = Math.round((slot.price * minDepositRate) / 100);
    const ticketCode = 'VE-' + Math.floor(100000 + Math.random() * 900000);
    const bookingId = 'BK' + Date.now().toString().slice(-6);

    const booking = {
      id: bookingId,
      ticketCode,
      customerId: req.user.id,
      customerName: req.user.name,
      customerPhone: req.user.phone,
      venueId: venue ? venue.id : 'CS001',
      venueName: venue ? venue.name : 'Cụm Sân Bóng',
      pitchName: slot.pitchName,
      pitchType: slot.pitchType,
      timeSlot: slot.timeSlot,
      slotId: slot.id,
      date: slot.date || new Date().toISOString().split('T')[0],
      totalPrice: slot.price,
      depositRate: minDepositRate,
      depositAmount,
      status: 'DEPOSITED',
      paymentMethod: 'VNPAY',
      qrCodeData: `MATCHDAY-${ticketCode}-${bookingId}`,
      autoUnlockAt,
      createdAt: new Date().toISOString()
    };

    await createBooking(booking);

    res.json({
      message: `Đặt sân và giữ chỗ thành công!`,
      booking,
      holdMinutes
    });
  } catch (err) {
    console.error('Hold pitch error:', err);
    res.status(500).json({ message: 'Lỗi máy chủ khi giữ chỗ đặt sân.' });
  }
});

// UC05 / BM02: Pay deposit
router.post('/:id/pay', authenticateToken, async (req, res) => {
  try {
    const { paymentMethod } = req.body;
    const db = await readDB();

    const booking = db.bookings.find(b => b.id === req.params.id);
    if (!booking) return res.status(404).json({ message: 'Không tìm thấy đơn đặt sân.' });

    booking.status = 'DEPOSITED';
    booking.paymentMethod = paymentMethod || 'VNPAY';

    await updateBookingStatus(booking.id, 'DEPOSITED');

    res.json({
      message: 'Thanh toán đặt cọc thành công! Vé đặt sân đã được cấp phát.',
      booking,
      ticket: {
        ticketCode: booking.ticketCode,
        customerName: booking.customerName,
        venueName: booking.venueName,
        pitchName: booking.pitchName,
        timeSlot: booking.timeSlot,
        date: booking.date,
        depositAmount: booking.depositAmount,
        qrCodeData: booking.qrCodeData,
        status: 'Đã đặt cọc'
      }
    });
  } catch (err) {
    console.error('Pay error:', err);
    res.status(500).json({ message: 'Lỗi khi thanh toán đặt cọc.' });
  }
});

// UC06 / BM04: Cancel booking & Refund calculation
router.post('/:id/cancel', authenticateToken, async (req, res) => {
  try {
    const { reason } = req.body;
    const db = await readDB();

    const booking = db.bookings.find(b => b.id === req.params.id);
    if (!booking) return res.status(404).json({ message: 'Không tìm thấy đơn đặt sân.' });

    if (booking.customerId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Bạn không có quyền hủy đơn đặt này.' });
    }

    if (booking.status === 'CANCELLED') {
      return res.status(400).json({ message: 'Đơn đặt sân này đã được hủy trước đó.' });
    }

    const config = db.systemConfig;
    const refundHours = config.cancelRefundHours || 24;
    const defaultRefundRate = config.cancelRefundRate || 80;

    let refundRate = defaultRefundRate;
    const refundAmount = Math.round((booking.depositAmount * refundRate) / 100);

    await updateBookingStatus(booking.id, 'CANCELLED');

    const refundRecord = {
      id: 'ref_' + Date.now(),
      bookingId: booking.id,
      ticketCode: booking.ticketCode,
      customerName: booking.customerName,
      venueName: booking.venueName,
      pitchAndTime: `${booking.pitchName} | ${booking.timeSlot} (${booking.date})`,
      requestDate: new Date().toISOString(),
      reason: reason || 'Bận việc đột xuất',
      depositPaid: booking.depositAmount,
      refundRate: `${refundRate}%`,
      refundAmount,
      method: booking.paymentMethod || 'VNPAY',
      status: 'HOAN_COC_THANH_CONG'
    };

    return res.json({
      code: 'MS08',
      message: `Hủy lịch thành công! Bạn được hoàn ${refundRate}% tiền cọc (${refundAmount.toLocaleString('vi-VN')} VND).`,
      refundRecord
    });
  } catch (err) {
    console.error('Cancel booking error:', err);
    res.status(500).json({ message: 'Lỗi máy chủ khi hủy lịch.' });
  }
});

// QD05: Checkin scan ticket
router.post('/checkin', authenticateToken, requireRole(['owner', 'admin']), async (req, res) => {
  try {
    const { ticketCode } = req.body;
    const db = await readDB();

    const booking = db.bookings.find(b => b.ticketCode === ticketCode || b.qrCodeData === ticketCode);

    if (!booking) {
      return res.status(404).json({ message: 'Vé đặt sân không tồn tại trên hệ thống.' });
    }

    await updateBookingStatus(booking.id, 'COMPLETED');

    res.json({
      message: `Xác nhận nhận sân thành công! Trạng thái đơn đặt đã chuyển sang "Đã hoàn thành".`,
      booking
    });
  } catch (err) {
    console.error('Checkin error:', err);
    res.status(500).json({ message: 'Lỗi khi checkin.' });
  }
});

// Update booking status (Duyệt / Từ chối đơn đặt sân)
router.put('/:id/status', authenticateToken, requireRole(['owner', 'admin']), async (req, res) => {
  try {
    const { status } = req.body; // 'COMPLETED', 'DEPOSITED', 'CANCELLED'
    const db = await readDB();

    const booking = db.bookings.find(b => b.id === req.params.id);
    if (!booking) return res.status(404).json({ message: 'Không tìm thấy đơn đặt sân.' });

    await updateBookingStatus(booking.id, status || 'COMPLETED');

    const statusLabel = status === 'COMPLETED' ? 'Đã duyệt / Hoàn thành' : status === 'CANCELLED' ? 'Đã từ chối / Hủy đơn' : 'Đã xác nhận cọc';

    res.json({
      message: `Cập nhật đơn đặt sân thành công! Trạng thái: "${statusLabel}".`,
      booking: { ...booking, status: status || 'COMPLETED' }
    });
  } catch (err) {
    console.error('Update status error:', err);
    res.status(500).json({ message: 'Lỗi máy chủ khi cập nhật trạng thái đơn đặt.' });
  }
});

module.exports = router;
