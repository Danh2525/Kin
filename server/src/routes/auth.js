const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { readDB, createUser } = require('../db');
const { JWT_SECRET, authenticateToken } = require('../middleware/auth');

// UC01: Register
router.post('/register', async (req, res) => {
  try {
    const { name, phone, email, password, role } = req.body;

    if (!name || !phone || !password) {
      return res.status(400).json({ message: 'Vui lòng nhập đầy đủ Họ tên, Số điện thoại và Mật khẩu.' });
    }

    const db = await readDB();

    // Check phone duplicate (MS02)
    const existingUser = db.users.find(u => u.phone === phone);
    if (existingUser) {
      return res.status(400).json({ code: 'MS02', message: 'Số điện thoại này đã được đăng ký trên hệ thống. Vui lòng sử dụng số khác.' });
    }

    const newUser = {
      id: 'TK_' + Date.now().toString().slice(-6),
      name,
      phone,
      email: email || `${phone}@matchday.vn`,
      passwordHash: bcrypt.hashSync(password, 10),
      role: 'customer',
      createdAt: new Date().toISOString()
    };

    await createUser(newUser);

    const token = jwt.sign(
      { id: newUser.id, name: newUser.name, phone: newUser.phone, role: newUser.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    return res.json({
      message: 'Đăng ký tài khoản thành công!',
      token,
      user: {
        id: newUser.id,
        name: newUser.name,
        phone: newUser.phone,
        email: newUser.email,
        role: newUser.role
      }
    });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ message: 'Lỗi máy chủ khi đăng ký.' });
  }
});

// UC01: Login
router.post('/login', async (req, res) => {
  try {
    const { phone, password } = req.body;

    if (!phone || !password) {
      return res.status(400).json({ code: 'MS01', message: 'Số điện thoại hoặc Mật khẩu của bạn không chính xác. Vui lòng kiểm tra và thử lại.' });
    }

    const db = await readDB();
    const user = db.users.find(u => u.phone === phone || u.email === phone);

    if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
      return res.status(400).json({ code: 'MS01', message: 'Số điện thoại hoặc Mật khẩu của bạn không chính xác. Vui lòng kiểm tra và thử lại.' });
    }

    const token = jwt.sign(
      { id: user.id, name: user.name, phone: user.phone, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    return res.json({
      message: 'Đăng nhập thành công!',
      token,
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        email: user.email,
        role: user.role
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ message: 'Lỗi máy chủ khi đăng nhập.' });
  }
});

// Get current profile
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const db = await readDB();
    const user = db.users.find(u => u.id === req.user.id);
    if (!user) return res.status(404).json({ message: 'Không tìm thấy người dùng' });

    res.json({
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        email: user.email,
        role: user.role
      }
    });
  } catch (err) {
    console.error('Profile error:', err);
    res.status(500).json({ message: 'Lỗi lấy thông tin người dùng.' });
  }
});

// Reset Password (Quên mật khẩu)
router.post('/reset-password', async (req, res) => {
  try {
    const { target, newPassword } = req.body;

    if (!target || !newPassword) {
      return res.status(400).json({ message: 'Vui lòng cung cấp Số điện thoại/Email và Mật khẩu mới.' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'Mật khẩu mới phải có ít nhất 6 ký tự.' });
    }

    const db = await readDB();
    const user = db.users.find(u => u.phone === target || u.email === target);

    if (!user) {
      return res.status(404).json({ message: 'Không tìm thấy tài khoản với Số điện thoại hoặc Email này trên hệ thống.' });
    }

    const passwordHash = bcrypt.hashSync(newPassword, 10);
    const { updateUserPassword } = require('../db');
    await updateUserPassword(target, passwordHash);

    res.json({ message: 'Đặt lại mật khẩu thành công! Vui lòng sử dụng mật khẩu mới để đăng nhập.' });
  } catch (err) {
    console.error('Reset password error:', err);
    res.status(500).json({ message: 'Lỗi máy chủ khi đặt lại mật khẩu.' });
  }
});

module.exports = router;
