const { getPool } = require('./connection');
const bcrypt = require('bcryptjs');

async function seed() {
  const pool = await getPool();
  console.log('🌱 Seeding data into SQL Server (MatchDay)...');

  // 1. Seed TAI_KHOAN
  const usersCount = await pool.request().query('SELECT COUNT(*) as count FROM TAI_KHOAN');
  if (usersCount.recordset[0].count === 0) {
    const hash = bcrypt.hashSync('123456', 10);
    await pool.request()
      .input('h1', hash)
      .query(`
        INSERT INTO TAI_KHOAN (MaTaiKhoan, HoTen, SoDienThoai, Email, MatKhau, VaiTro, TrangThai, NgayTao) VALUES
        ('TK_ADMIN', N'Ban Quản Trị MatchDay', '0900000001', 'admin@matchday.vn', @h1, 'Admin', 'HoatDong', GETDATE()),
        ('TK_OWNER1', N'Nguyễn Văn Chủ Sân', '0901234567', 'owner@matchday.vn', @h1, 'ChuSan', 'HoatDong', GETDATE()),
        ('TK_CUST1', N'Nguyễn Văn A', '0988888888', 'customer@matchday.vn', @h1, 'KhachHang', 'HoatDong', GETDATE()),
        ('TK_CUST2', N'Trần Quốc Cường', '0977777777', 'cuong@matchday.vn', @h1, 'KhachHang', 'HoatDong', GETDATE())
      `);
    console.log('  └─ Seeded TAI_KHOAN');
  }

  // 2. Seed LOAI_SAN
  const loaiSanCount = await pool.request().query('SELECT COUNT(*) as count FROM LOAI_SAN');
  if (loaiSanCount.recordset[0].count === 0) {
    await pool.request().query(`
      INSERT INTO LOAI_SAN (MaLoaiSan, TenLoaiSan) VALUES
      ('LS05', N'Sân 5 người'),
      ('LS07', N'Sân 7 người'),
      ('LS11', N'Sân 11 người')
    `);
    console.log('  └─ Seeded LOAI_SAN');
  }

  // 3. Seed CUM_SAN
  const cumSanCount = await pool.request().query('SELECT COUNT(*) as count FROM CUM_SAN');
  if (cumSanCount.recordset[0].count === 0) {
    await pool.request().query(`
      INSERT INTO CUM_SAN (MaCumSan, TenCumSan, DiaChi, ViDo, KinhDo, SoDienThoai, MaChuSan, TrangThai) VALUES
      ('CS001', N'Cụm Sân Bóng Sài Gòn Arena', N'234 Điện Biên Phủ, Phường 15, Bình Thạnh, TP.HCM', 10.8012, 106.7112, '0901234567', 'TK_OWNER1', 'HoatDong'),
      ('CS002', N'Cụm Sân Tân Bình Sport Complex', N'45 Trương Công Định, Phường 14, Tân Bình, TP.HCM', 10.7935, 106.6492, '0909876543', 'TK_OWNER1', 'HoatDong'),
      ('CS003', N'Cụm Sân Bóng Thống Nhất Prime', N'138 Lý Thường Kiệt, Quận 10, TP.HCM', 10.7651, 106.6601, '0912345678', 'TK_OWNER1', 'ChoDuyet')
    `);
    console.log('  └─ Seeded CUM_SAN');
  }

  // 4. Seed SAN
  const sanCount = await pool.request().query('SELECT COUNT(*) as count FROM SAN');
  if (sanCount.recordset[0].count === 0) {
    await pool.request().query(`
      INSERT INTO SAN (MaSan, MaCumSan, TenSan, MaLoaiSan, TrangThai) VALUES
      ('SAN101', 'CS001', N'Sân 5A', 'LS05', 'Trong'),
      ('SAN102', 'CS001', N'Sân 7B', 'LS07', 'Trong'),
      ('SAN103', 'CS001', N'Sân 11C', 'LS11', 'Trong'),
      ('SAN201', 'CS002', N'Sân 5 Số 1', 'LS05', 'Trong'),
      ('SAN202', 'CS002', N'Sân 7 Số 2', 'LS07', 'Trong')
    `);
    console.log('  └─ Seeded SAN');
  }

  // 5. Seed LICH_TRONG & BANG_GIA
  const lichCount = await pool.request().query('SELECT COUNT(*) as count FROM LICH_TRONG');
  if (lichCount.recordset[0].count === 0) {
    const todayStr = new Date().toISOString().split('T')[0];
    await pool.request().query(`
      INSERT INTO LICH_TRONG (MaLich, MaSan, Ngay, GioBatDau, GioKetThuc, TrangThai, GhiChu) VALUES
      ('L101', 'SAN101', '${todayStr}', '17:00:00', '18:30:00', 'Trong', N'Ngày thường'),
      ('L102', 'SAN101', '${todayStr}', '18:30:00', '20:00:00', 'Trong', N'Giờ Vàng'),
      ('L103', 'SAN102', '${todayStr}', '19:00:00', '20:30:00', 'Trong', N'Giờ Vàng'),
      ('L201', 'SAN201', '${todayStr}', '18:00:00', '19:30:00', 'Trong', N'Giờ Vàng'),
      ('L202', 'SAN202', '${todayStr}', '19:30:00', '21:00:00', 'Trong', N'Cuối tuần')
    `);
    
    await pool.request().query(`
      INSERT INTO BANG_GIA (MaBangGia, MaSan, Thu, GioBatDau, GioKetThuc, GiaThue, NgayHieuLuc, TrangThai) VALUES
      ('BG101', 'SAN101', 2, '17:00:00', '18:30:00', 400000, '${todayStr}', 'HoatDong'),
      ('BG102', 'SAN101', 2, '18:30:00', '20:00:00', 550000, '${todayStr}', 'HoatDong'),
      ('BG103', 'SAN102', 2, '19:00:00', '20:30:00', 800000, '${todayStr}', 'HoatDong'),
      ('BG201', 'SAN201', 2, '18:00:00', '19:30:00', 450000, '${todayStr}', 'HoatDong'),
      ('BG202', 'SAN202', 2, '19:30:00', '21:00:00', 750000, '${todayStr}', 'HoatDong')
    `);
    console.log('  └─ Seeded LICH_TRONG & BANG_GIA');
  }

  // 6. Seed PHUONG_THUC_THANH_TOAN
  const ptttCount = await pool.request().query('SELECT COUNT(*) as count FROM PHUONG_THUC_THANH_TOAN');
  if (ptttCount.recordset[0].count === 0) {
    await pool.request().query(`
      INSERT INTO PHUONG_THUC_THANH_TOAN (MaPTTT, TenPTTT) VALUES
      ('VNPAY', N'Cổng VNPAY'),
      ('MOMO', N'Ví điện tử MoMo'),
      ('BANK', N'Chuyển khoản Ngân hàng')
    `);
    console.log('  └─ Seeded PHUONG_THUC_THANH_TOAN');
  }

  // 7. Seed THAM_SO_HE_THONG
  const tsCount = await pool.request().query('SELECT COUNT(*) as count FROM THAM_SO_HE_THONG');
  if (tsCount.recordset[0].count === 0) {
    await pool.request().query(`
      INSERT INTO THAM_SO_HE_THONG (MaThamSo, TenThamSo, GiaTri, MoTa) VALUES
      ('TS001', N'minDepositRate', '30', N'Tỷ lệ cọc tối thiểu (%)'),
      ('TS002', N'cancelRefundHours', '24', N'Khung thời gian hủy hoàn tiền (Giờ)'),
      ('TS003', N'cancelRefundRate', '80', N'Tỷ lệ hoàn tiền cọc (%)'),
      ('TS004', N'holdTimeoutMinutes', '10', N'Thời gian giữ chỗ tạm thời (Phút)'),
      ('TS005', N'complaintSlaHours', '48', N'SLA Xử lý khiếu nại (Giờ)')
    `);
    console.log('  └─ Seeded THAM_SO_HE_THONG');
  }

  console.log('✅ Seed completed successfully!');
}

if (require.main === module) {
  seed().then(() => process.exit(0)).catch(err => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = seed;
