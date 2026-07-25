const express = require('express');
const router = express.Router();
const { readDB } = require('../db');
const { authenticateToken, requireRole } = require('../middleware/auth');

// BM03: Revenue Report
router.get('/revenue', authenticateToken, requireRole(['owner', 'admin']), async (req, res) => {
  try {
    const { venueId, startDate, endDate } = req.query;
    const db = await readDB();

    let bookings = db.bookings.filter(b => b.status === 'DEPOSITED' || b.status === 'COMPLETED');

    if (req.user.role === 'owner') {
      const ownerVenues = db.venues.filter(v => v.ownerId === req.user.id).map(v => v.id);
      bookings = bookings.filter(b => ownerVenues.includes(b.venueId));
    }

    if (venueId) {
      bookings = bookings.filter(b => b.venueId === venueId);
    }

    if (startDate) {
      bookings = bookings.filter(b => b.date >= startDate);
    }

    if (endDate) {
      bookings = bookings.filter(b => b.date <= endDate);
    }

    const totalBookings = bookings.length;
    const totalRevenue = bookings.reduce((sum, b) => sum + (b.totalPrice || 0), 0);
    const totalDepositsCollected = bookings.reduce((sum, b) => sum + (b.depositAmount || 0), 0);

    res.json({
      reportTitle: 'Báo Cáo Thống Kê Doanh Thu Sân',
      filter: { venueId: venueId || 'Tất cả cụm sân', startDate, endDate },
      totalBookings,
      totalRevenue,
      totalDepositsCollected,
      details: bookings
    });
  } catch (err) {
    console.error('Revenue report error:', err);
    res.status(500).json({ message: 'Lỗi máy chủ khi tạo báo cáo doanh thu.' });
  }
});

// BM09: Pitch Occupancy Rate Report
router.get('/occupancy', authenticateToken, requireRole(['owner', 'admin']), async (req, res) => {
  try {
    const { venueId } = req.query;
    const db = await readDB();

    let slots = db.timeslots;
    let bookings = db.bookings.filter(b => b.status === 'DEPOSITED' || b.status === 'COMPLETED');

    if (venueId) {
      slots = slots.filter(s => s.venueId === venueId);
      bookings = bookings.filter(b => b.venueId === venueId);
    }

    const timeSlotStats = {};

    slots.forEach(s => {
      if (!timeSlotStats[s.timeSlot]) {
        timeSlotStats[s.timeSlot] = { timeSlot: s.timeSlot, totalAvailable: 0, bookedCount: 0, occupancyRate: 0 };
      }
      timeSlotStats[s.timeSlot].totalAvailable += 1;
    });

    bookings.forEach(b => {
      if (timeSlotStats[b.timeSlot]) {
        timeSlotStats[b.timeSlot].bookedCount += 1;
      }
    });

    const reportList = Object.values(timeSlotStats).map(stat => {
      const rate = stat.totalAvailable > 0 ? (stat.bookedCount / stat.totalAvailable) * 100 : 0;
      return {
        timeSlot: stat.timeSlot,
        bookedCount: stat.bookedCount,
        totalAvailable: stat.totalAvailable,
        occupancyRate: Math.round(rate * 10) / 10
      };
    });

    const totalBookingsCount = bookings.length;

    res.json({
      reportTitle: 'Báo Cáo Tỷ Lệ Lấp Đầy Sân Theo Khung Giờ',
      totalMonthlyBookings: totalBookingsCount,
      details: reportList
    });
  } catch (err) {
    console.error('Occupancy report error:', err);
    res.status(500).json({ message: 'Lỗi máy chủ khi tạo báo cáo tỷ lệ lấp đầy.' });
  }
});

// BM10: Deposit & Revenue Reconciliation Report
router.get('/reconciliation', authenticateToken, requireRole(['admin', 'owner']), async (req, res) => {
  try {
    const db = await readDB();

    const venuesReport = db.venues.map(v => {
      const venueBookings = db.bookings.filter(b => b.venueId === v.id && (b.status === 'DEPOSITED' || b.status === 'COMPLETED'));
      const venueRefunds = db.refunds.filter(r => r.venueName === v.name && r.status === 'HOAN_COC_THANH_CONG');

      const totalDepositCollected = venueBookings.reduce((sum, b) => sum + (b.depositAmount || 0), 0);
      const totalRefundPaid = venueRefunds.reduce((sum, r) => sum + (r.refundAmount || 0), 0);
      const netRevenue = totalDepositCollected - totalRefundPaid;

      return {
        venueId: v.id,
        venueName: v.name,
        totalDepositCollected,
        totalRefundPaid,
        netRevenue
      };
    });

    const grandTotalDeposits = venuesReport.reduce((sum, v) => sum + v.totalDepositCollected, 0);
    const grandTotalRefunds = venuesReport.reduce((sum, v) => sum + v.totalRefundPaid, 0);
    const grandNetRevenue = grandTotalDeposits - grandTotalRefunds;

    res.json({
      reportTitle: 'Báo Cáo Đối Soát Đặt Cọc & Doanh Thu Định Kỳ',
      grandTotalDeposits,
      grandTotalRefunds,
      grandNetRevenue,
      venues: venuesReport
    });
  } catch (err) {
    console.error('Reconciliation report error:', err);
    res.status(500).json({ message: 'Lỗi máy chủ khi tạo báo cáo đối soát.' });
  }
});

module.exports = router;
