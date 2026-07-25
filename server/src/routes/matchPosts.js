const express = require('express');
const router = express.Router();
const { readDB } = require('../db');
const { authenticateToken, requireRole } = require('../middleware/auth');

const BAD_WORDS = ['lừa đảo', 'cờ bạc', 'bậy', 'đánh nhau', 'gạ gẫm', 'xúc phạm', 'spam', 'chửi'];

// In-memory match posts array for dynamic match posts without SQL Server persistence errors
let inMemoryMatchPosts = [
  {
    id: 'GK001',
    postCode: 'GK-8812',
    ticketCode: 'VE-GK532634',
    customerId: 'TK_CUST1',
    customerName: 'Nguyễn Văn A',
    customerPhone: '0988888888',
    venueName: 'Cụm Sân Bóng Sài Gòn Arena',
    pitchName: 'Sân 5A',
    timeSlot: '19:00 - 20:30',
    date: new Date().toISOString().split('T')[0],
    desiredLevel: 'Trung bình - Vui vẻ',
    missingPlayers: 2,
    estimatedCost: 'Chia đều tiền sân',
    description: 'Cần tìm 1-2 bạn trình độ trung bình khá giao lưu nhẹ nhàng tối nay.',
    status: 'PUBLIC',
    createdAt: new Date().toISOString()
  },
  {
    id: 'GK002',
    postCode: 'GK-9921',
    ticketCode: 'VE-GK581438',
    customerId: 'TK_CUST2',
    customerName: 'Trần Quốc Cường',
    customerPhone: '0977777777',
    venueName: 'Cụm Sân Tân Bình Sport Complex',
    pitchName: 'Sân 7 Số 2',
    timeSlot: '18:00 - 19:30',
    date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    desiredLevel: 'Khá - Cạnh tranh',
    missingPlayers: 3,
    estimatedCost: 'Chia đều tiền sân',
    description: 'Tuyển 3 chân đá cố định khung giờ 18h tối mai.',
    status: 'PUBLIC',
    createdAt: new Date().toISOString()
  }
];

// List public match posts
router.get('/', async (req, res) => {
  try {
    res.json({ posts: inMemoryMatchPosts });
  } catch (err) {
    console.error('Get match posts error:', err);
    res.status(500).json({ message: 'Lỗi máy chủ khi lấy bài ghép kèo.' });
  }
});

// UC03 / BM05: Post ghép kèo
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { 
      ticketCode, 
      venueName, 
      pitchName, 
      timeSlot, 
      date, 
      desiredLevel, 
      missingPlayers, 
      description, 
      estimatedCost,
      customerPhone 
    } = req.body;

    if (!desiredLevel || !description) {
      return res.status(400).json({ message: 'Vui lòng điền đầy đủ các thông tin bài đăng ghép kèo.' });
    }

    const contentToLower = (description + ' ' + (estimatedCost || '')).toLowerCase();
    const hasBadWord = BAD_WORDS.some(bw => contentToLower.includes(bw));

    if (hasBadWord) {
      return res.status(400).json({
        code: 'MS04',
        message: 'Bài đăng của bạn chứa từ ngữ không phù hợp với tiêu chuẩn cộng đồng Match Day. Vui lòng kiểm tra và chỉnh sửa lại.'
      });
    }

    let vName = venueName || 'Cụm Sân Bóng Sài Gòn Arena';
    let pName = pitchName || 'Sân 5A';
    let tSlot = timeSlot || '19:00 - 20:30';
    let mDate = date || new Date().toISOString().split('T')[0];

    try {
      const db = await readDB();
      if (ticketCode && ticketCode !== 'CUSTOM') {
        const foundBooking = db.bookings.find(b => b.ticketCode === ticketCode);
        if (foundBooking) {
          vName = foundBooking.venueName || vName;
          pName = foundBooking.pitchName || pName;
          tSlot = foundBooking.timeSlot || tSlot;
          mDate = foundBooking.date || mDate;
        }
      }
    } catch (e) {
      console.warn('DB lookup skipped for booking match:', e.message);
    }

    const postId = 'GK' + Date.now().toString().slice(-6);

    const newPost = {
      id: postId,
      postCode: 'GK-' + Math.floor(1000 + Math.random() * 9000),
      ticketCode: (ticketCode && ticketCode !== 'CUSTOM') ? ticketCode : ('VE-GK' + Math.floor(100000 + Math.random() * 900000)),
      bookingId: 'BK' + Date.now().toString().slice(-6),
      customerId: req.user.id,
      customerName: req.user.name,
      customerPhone: customerPhone || req.user.phone || '0988888888',
      venueName: vName,
      pitchName: pName,
      timeSlot: tSlot,
      date: mDate,
      title: `Ghép kèo (${desiredLevel})`,
      desiredLevel,
      missingPlayers: Number(missingPlayers || 2),
      estimatedCost: estimatedCost || 'Chia đều tiền sân',
      description: description.trim(),
      status: 'PUBLIC',
      createdAt: new Date().toISOString()
    };

    // Add to top of list
    inMemoryMatchPosts.unshift(newPost);

    res.json({
      message: 'Đăng tin ghép kèo tìm đối thủ thành công!',
      post: newPost
    });
  } catch (err) {
    console.error('Create match post error:', err);
    res.status(500).json({ message: 'Lỗi máy chủ khi tạo bài đăng ghép kèo.' });
  }
});

// User Report Post (Báo cáo vi phạm bài đăng)
router.post('/:id/report', authenticateToken, async (req, res) => {
  try {
    const { reason } = req.body;
    const post = inMemoryMatchPosts.find(p => p.id === req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Bài đăng không tồn tại hoặc đã bị ẩn.' });
    }

    if (!post.reports) post.reports = [];

    const alreadyReported = post.reports.some(r => r.userId === req.user.id);
    if (alreadyReported) {
      return res.status(400).json({ message: 'Bạn đã báo cáo bài đăng này trước đó. Ban quản trị đang kiểm tra.' });
    }

    post.reports.push({
      userId: req.user.id,
      userName: req.user.name,
      reason: reason || 'Nội dung không phù hợp tiêu chuẩn cộng đồng',
      createdAt: new Date().toISOString()
    });

    if (post.reports.length >= 3) {
      post.status = 'HIDDEN';
    }

    res.json({
      message: 'Cảm ơn bạn đã báo cáo. Ban quản trị sẽ kiểm tra và xử lý bài đăng này trong thời gian sớm nhất.',
      reportsCount: post.reports.length
    });
  } catch (err) {
    console.error('Report post error:', err);
    res.status(500).json({ message: 'Lỗi máy chủ khi gửi báo cáo vi phạm.' });
  }
});

// Admin UC13: Delete / Moderate violating post
router.delete('/:id', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    inMemoryMatchPosts = inMemoryMatchPosts.filter(p => p.id !== req.params.id);
    res.json({ message: 'Đã ẩn / gỡ bỏ bài đăng vi phạm tiêu chuẩn cộng đồng.' });
  } catch (err) {
    console.error('Delete match post error:', err);
    res.status(500).json({ message: 'Lỗi khi ẩn bài đăng.' });
  }
});

module.exports = router;
