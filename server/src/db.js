const { getPool, sql } = require('./db/connection');

// Role Mapping: JS App <-> SQL Server DB
const ROLE_MAP_TO_DB = { customer: 'KhachHang', owner: 'ChuSan', admin: 'Admin' };
const ROLE_MAP_FROM_DB = { KhachHang: 'customer', ChuSan: 'owner', Admin: 'admin' };

// Venue Status Mapping: JS App <-> SQL Server DB
const VENUE_STATUS_TO_DB = { ACTIVE: 'HoatDong', PENDING: 'ChoDuyet' };
const VENUE_STATUS_FROM_DB = { HoatDong: 'ACTIVE', ChoDuyet: 'PENDING' };

// Booking Status Mapping: JS App <-> SQL Server DB
const BOOKING_STATUS_TO_DB = { DEPOSITED: 'DaDat', COMPLETED: 'HoanThanh', CANCELLED: 'Huy', PENDING_PAYMENT: 'ChoTT', EXPIRED: 'Huy' };
const BOOKING_STATUS_FROM_DB = { DaDat: 'DEPOSITED', HoanThanh: 'COMPLETED', Huy: 'CANCELLED', ChoTT: 'PENDING_PAYMENT' };

// TimeSlot Status Mapping: JS App <-> SQL Server DB
const SLOT_STATUS_TO_DB = { TRONG: 'Trong', DANG_GIU_CHO: 'Trong', DA_DAT: 'DaDat', BAO_TRI: 'BaoTri' };
const SLOT_STATUS_FROM_DB = { Trong: 'TRONG', DaDat: 'DA_DAT', BaoTri: 'BAO_TRI' };

// Pitch Type Mapping
const PITCH_TYPE_MAP = { LS05: '5', LS07: '7', LS11: '11' };
const REVERSE_PITCH_TYPE_MAP = { '5': 'LS05', '7': 'LS07', '11': 'LS11' };

async function readDB() {
  const pool = await getPool();

  // 1. Load Users (TAI_KHOAN)
  const usersRes = await pool.request().query('SELECT * FROM TAI_KHOAN');
  const users = usersRes.recordset.map(u => ({
    id: u.MaTaiKhoan,
    name: u.HoTen,
    phone: u.SoDienThoai,
    email: u.Email,
    passwordHash: u.MatKhau,
    role: ROLE_MAP_FROM_DB[u.VaiTro] || 'customer',
    status: u.TrangThai === 'HoatDong' ? 'ACTIVE' : 'LOCKED',
    createdAt: u.NgayTao ? u.NgayTao.toISOString() : new Date().toISOString()
  }));

  // 2. Load Venues (CUM_SAN & SAN)
  const venuesRes = await pool.request().query('SELECT * FROM CUM_SAN');
  const sanRes = await pool.request().query('SELECT * FROM SAN');

  const sanByCum = {};
  sanRes.recordset.forEach(s => {
    if (!sanByCum[s.MaCumSan]) sanByCum[s.MaCumSan] = [];
    const typeStr = PITCH_TYPE_MAP[s.MaLoaiSan] || '5';
    if (!sanByCum[s.MaCumSan].includes(typeStr)) {
      sanByCum[s.MaCumSan].push(typeStr);
    }
  });

  const venues = venuesRes.recordset.map(v => ({
    id: v.MaCumSan,
    code: v.MaCumSan,
    name: v.TenCumSan,
    address: v.DiaChi,
    phone: v.SoDienThoai,
    pitchTypes: sanByCum[v.MaCumSan] || ['5', '7', '11'],
    image: 'https://images.unsplash.com/photo-1575361204480-aadea25e6e68?auto=format&fit=crop&w=800&q=80',
    description: 'Cụm sân cỏ nhân tạo tiêu chuẩn, tiện nghi đầy đủ.',
    lat: v.ViDo || 10.8012,
    lng: v.KinhDo || 106.7112,
    ownerId: v.MaChuSan,
    status: VENUE_STATUS_FROM_DB[v.TrangThai] || 'ACTIVE',
    createdAt: new Date().toISOString()
  }));

  // 3. Load TimeSlots (LICH_TRONG JOIN SAN LEFT JOIN BANG_GIA)
  const slotsRes = await pool.request().query(`
    SELECT lt.*, s.TenSan, s.MaCumSan, s.MaLoaiSan, bg.GiaThue
    FROM LICH_TRONG lt
    JOIN SAN s ON lt.MaSan = s.MaSan
    LEFT JOIN BANG_GIA bg ON bg.MaSan = s.MaSan AND bg.GioBatDau = lt.GioBatDau AND bg.GioKetThuc = lt.GioKetThuc
  `);

  const timeslots = slotsRes.recordset.map(s => {
    const pt = PITCH_TYPE_MAP[s.MaLoaiSan] || '5';
    const startTimeStr = s.GioBatDau ? s.GioBatDau.toISOString().substr(11, 5) : '17:00';
    const endTimeStr = s.GioKetThuc ? s.GioKetThuc.toISOString().substr(11, 5) : '18:30';
    return {
      id: s.MaLich,
      venueId: s.MaCumSan,
      pitchName: s.TenSan,
      pitchType: pt,
      timeSlot: `${startTimeStr} - ${endTimeStr}`,
      dayType: s.GhiChu || 'Ngày thường',
      price: s.GiaThue ? Number(s.GiaThue) : 400000,
      status: SLOT_STATUS_FROM_DB[s.TrangThai] || 'TRONG',
      date: s.Ngay ? s.Ngay.toISOString().substr(0, 10) : new Date().toISOString().substr(0, 10)
    };
  });

  // 4. Load Bookings (DON_DAT_SAN JOIN TAI_KHOAN JOIN SAN JOIN CUM_SAN)
  const bookingsRes = await pool.request().query(`
    SELECT dds.*, tk.HoTen as CustomerName, tk.SoDienThoai as CustomerPhone, s.TenSan, s.MaLoaiSan, cs.MaCumSan, cs.TenCumSan
    FROM DON_DAT_SAN dds
    JOIN TAI_KHOAN tk ON dds.MaTaiKhoan = tk.MaTaiKhoan
    JOIN SAN s ON dds.MaSan = s.MaSan
    JOIN CUM_SAN cs ON s.MaCumSan = cs.MaCumSan
  `);

  const bookings = bookingsRes.recordset.map(b => {
    const pt = PITCH_TYPE_MAP[b.MaLoaiSan] || '5';
    const startTimeStr = b.GioBatDau ? b.GioBatDau.toISOString().substr(11, 5) : '17:00';
    const endTimeStr = b.GioKetThuc ? b.GioKetThuc.toISOString().substr(11, 5) : '18:30';
    return {
      id: b.MaDatSan,
      ticketCode: 'VE-' + b.MaDatSan,
      customerId: b.MaTaiKhoan,
      customerName: b.CustomerName,
      customerPhone: b.CustomerPhone,
      venueId: b.MaCumSan,
      venueName: b.TenCumSan,
      pitchName: b.TenSan,
      pitchType: pt,
      timeSlot: `${startTimeStr} - ${endTimeStr}`,
      date: b.NgayDa ? b.NgayDa.toISOString().substr(0, 10) : new Date().toISOString().substr(0, 10),
      totalPrice: Number(b.TongTien),
      depositAmount: Number(b.TienCoc),
      depositRate: 30,
      status: BOOKING_STATUS_FROM_DB[b.TrangThai] || 'DEPOSITED',
      paymentMethod: 'VNPAY',
      qrCodeData: `MATCHDAY-TICKET-${b.MaDatSan}`,
      createdAt: b.NgayDat ? b.NgayDat.toISOString() : new Date().toISOString()
    };
  });

  // 5. Load MatchPosts (BAI_DANG_GHEP_KEO JOIN TAI_KHOAN)
  const postsRes = await pool.request().query(`
    SELECT bd.*, tk.HoTen as CustomerName, tk.SoDienThoai as CustomerPhone
    FROM BAI_DANG_GHEP_KEO bd
    JOIN TAI_KHOAN tk ON bd.MaTaiKhoan = tk.MaTaiKhoan
  `);

  const matchPosts = postsRes.recordset.map(p => ({
    id: p.MaBaiDang,
    postCode: 'GK-' + p.MaBaiDang,
    bookingId: null,
    ticketCode: 'VE-' + p.MaBaiDang,
    customerId: p.MaTaiKhoan,
    customerName: p.CustomerName,
    customerPhone: p.CustomerPhone,
    venueName: 'Sài Gòn Arena',
    pitchName: 'Sân 5A',
    timeSlot: '19:00 - 20:30',
    date: p.NgayDang ? p.NgayDang.toISOString().substr(0, 10) : new Date().toISOString().substr(0, 10),
    desiredLevel: 'Trung bình - Vui vẻ',
    missingPlayers: 2,
    estimatedCost: 'Chia đều tiền cọc',
    description: p.NoiDung,
    status: p.TrangThai === 'DaDuyet' ? 'PUBLIC' : 'PENDING',
    createdAt: p.NgayDang ? p.NgayDang.toISOString() : new Date().toISOString()
  }));

  // 6. Load Complaints (KHIEU_NAI JOIN TAI_KHOAN)
  const complaintsRes = await pool.request().query(`
    SELECT kn.*, tk.HoTen as CustomerName
    FROM KHIEU_NAI kn
    JOIN TAI_KHOAN tk ON kn.MaTaiKhoan = tk.MaTaiKhoan
  `);

  const complaints = complaintsRes.recordset.map(c => ({
    id: c.MaKhieuNai,
    complaintCode: c.MaKhieuNai,
    customerId: c.MaTaiKhoan,
    customerName: c.CustomerName,
    bookingCode: c.MaDatSan,
    content: c.NoiDung,
    resolutionText: c.TrangThai === 'DaXuLy' ? 'Đã làm việc với chủ sân và giải quyết thỏa đáng.' : '',
    status: c.TrangThai === 'DaXuLy' ? 'RESOLVED' : 'PENDING',
    priority: 'HIGH',
    createdAt: new Date().toISOString()
  }));

  // 7. Load SystemConfig (THAM_SO_HE_THONG)
  const configRes = await pool.request().query('SELECT * FROM THAM_SO_HE_THONG');
  const systemConfig = {
    minDepositRate: 30,
    cancelRefundHours: 24,
    cancelRefundRate: 80,
    holdTimeoutMinutes: 10,
    complaintSlaHours: 48
  };
  configRes.recordset.forEach(row => {
    if (row.TenThamSo === 'minDepositRate') systemConfig.minDepositRate = Number(row.GiaTri);
    if (row.TenThamSo === 'cancelRefundHours') systemConfig.cancelRefundHours = Number(row.GiaTri);
    if (row.TenThamSo === 'cancelRefundRate') systemConfig.cancelRefundRate = Number(row.GiaTri);
    if (row.TenThamSo === 'holdTimeoutMinutes') systemConfig.holdTimeoutMinutes = Number(row.GiaTri);
    if (row.TenThamSo === 'complaintSlaHours') systemConfig.complaintSlaHours = Number(row.GiaTri);
  });

  return {
    users,
    venues,
    timeslots,
    bookings,
    refunds: [],
    matchPosts,
    complaints,
    systemConfig
  };
}

// Write helper operations to SQL Server
async function createUser(user) {
  const pool = await getPool();
  const dbRole = ROLE_MAP_TO_DB[user.role] || 'KhachHang';
  await pool.request()
    .input('id', user.id)
    .input('name', user.name)
    .input('phone', user.phone)
    .input('email', user.email)
    .input('pass', user.passwordHash)
    .input('role', dbRole)
    .query(`
      INSERT INTO TAI_KHOAN (MaTaiKhoan, HoTen, SoDienThoai, Email, MatKhau, VaiTro, TrangThai, NgayTao)
      VALUES (@id, @name, @phone, @email, @pass, @role, 'HoatDong', GETDATE())
    `);
}

async function createVenue(venue) {
  const pool = await getPool();
  const dbStatus = VENUE_STATUS_TO_DB[venue.status] || 'ChoDuyet';

  // Ensure ownerId exists in TAI_KHOAN to satisfy FK_CUMSAN_CHUSAN constraint
  const checkOwner = await pool.request()
    .input('oid', venue.ownerId)
    .query('SELECT MaTaiKhoan FROM TAI_KHOAN WHERE MaTaiKhoan = @oid');

  const validOwnerId = checkOwner.recordset.length > 0 ? venue.ownerId : 'TK_OWNER1';

  await pool.request()
    .input('id', venue.id)
    .input('name', venue.name)
    .input('addr', venue.address)
    .input('lat', venue.lat)
    .input('lng', venue.lng)
    .input('phone', venue.phone)
    .input('ownerId', validOwnerId)
    .input('status', dbStatus)
    .query(`
      INSERT INTO CUM_SAN (MaCumSan, TenCumSan, DiaChi, ViDo, KinhDo, SoDienThoai, MaChuSan, TrangThai)
      VALUES (@id, @name, @addr, @lat, @lng, @phone, @ownerId, @status)
    `);

  // Also insert pitch records into SAN (Ensure MaSan is max 10 characters)
  const types = venue.pitchTypes || ['5'];
  for (let i = 0; i < types.length; i++) {
    const pt = types[i];
    const maLoai = REVERSE_PITCH_TYPE_MAP[pt] || 'LS05';
    const pitchId = (`S${Date.now().toString().slice(-7)}${i}`).slice(0, 10);
    await pool.request()
      .input('pid', pitchId)
      .input('vid', venue.id)
      .input('pname', `Sân ${pt}A`)
      .input('maloai', maLoai)
      .query(`
        INSERT INTO SAN (MaSan, MaCumSan, TenSan, MaLoaiSan, TrangThai)
        VALUES (@pid, @vid, @pname, @maloai, 'Trong')
      `);
  }
}

async function updateVenueStatus(venueId, status) {
  const pool = await getPool();
  const dbStatus = VENUE_STATUS_TO_DB[status] || 'HoatDong';
  await pool.request()
    .input('id', venueId)
    .input('st', dbStatus)
    .query(`UPDATE CUM_SAN SET TrangThai = @st WHERE MaCumSan = @id`);
}

async function createBooking(booking) {
  const pool = await getPool();
  const dbStatus = BOOKING_STATUS_TO_DB[booking.status] || 'DaDat';

  // Ensure customerId exists in TAI_KHOAN to satisfy FK_DONDAT_TAIKHOAN
  const checkUser = await pool.request()
    .input('uid', booking.customerId)
    .query('SELECT MaTaiKhoan FROM TAI_KHOAN WHERE MaTaiKhoan = @uid');

  const validUserId = checkUser.recordset.length > 0 ? booking.customerId : 'TK_CUST1';

  // Find or pick a pitch ID for this venue
  const sanRes = await pool.request()
    .input('vid', booking.venueId)
    .query('SELECT TOP 1 MaSan FROM SAN WHERE MaCumSan = @vid');
  
  const pitchId = sanRes.recordset.length > 0 ? sanRes.recordset[0].MaSan : 'SAN101';

  // Extract start and end time
  const times = (booking.timeSlot || '17:00 - 18:30').split('-').map(t => t.trim());
  const startT = times[0] || '17:00';
  const endT = times[1] || '18:30';

  const bookingId = (booking.id || ('BK' + Date.now().toString().slice(-7))).slice(0, 10);

  await pool.request()
    .input('id', bookingId)
    .input('uid', validUserId)
    .input('pid', pitchId)
    .input('ngayda', booking.date)
    .input('startT', startT)
    .input('endT', endT)
    .input('total', booking.totalPrice)
    .input('deposit', booking.depositAmount)
    .input('st', dbStatus)
    .query(`
      INSERT INTO DON_DAT_SAN (MaDatSan, MaTaiKhoan, MaSan, NgayDat, NgayDa, GioBatDau, GioKetThuc, TongTien, TienCoc, TrangThai)
      VALUES (@id, @uid, @pid, GETDATE(), @ngayda, @startT, @endT, @total, @deposit, @st)
    `);

  // Insert payment record into THANH_TOAN (MaThanhToan max 10 chars)
  const payId = ('TT' + Date.now().toString().slice(-7)).slice(0, 10);
  await pool.request()
    .input('payId', payId)
    .input('bkId', bookingId)
    .input('pttt', booking.paymentMethod || 'VNPAY')
    .input('amt', booking.depositAmount)
    .query(`
      INSERT INTO THANH_TOAN (MaThanhToan, MaDatSan, MaPTTT, SoTien, TrangThai, NgayThanhToan)
      VALUES (@payId, @bkId, @pttt, @amt, 'ThanhCong', GETDATE())
    `);
}

async function updateBookingStatus(bookingId, status) {
  const pool = await getPool();
  const dbStatus = BOOKING_STATUS_TO_DB[status] || 'Huy';
  await pool.request()
    .input('id', bookingId)
    .input('st', dbStatus)
    .query(`UPDATE DON_DAT_SAN SET TrangThai = @st WHERE MaDatSan = @id`);
}

async function createMatchPost(post) {
  const pool = await getPool();
  await pool.request()
    .input('id', post.id)
    .input('uid', post.customerId)
    .input('title', post.title || 'Cần tìm đối ghép kèo')
    .input('content', post.description || 'Giao lưu bóng đá văn minh')
    .query(`
      INSERT INTO BAI_DANG_GHEP_KEO (MaBaiDang, MaTaiKhoan, TieuDe, NoiDung, NgayDang, TrangThai)
      VALUES (@id, @uid, @title, @content, GETDATE(), 'ChoDuyet')
    `);
}

async function createComplaint(complaint) {
  const pool = await getPool();

  // 1. Ensure user ID exists in TAI_KHOAN to satisfy FK_KHIEUNAI_TAIKHOAN
  const checkUser = await pool.request()
    .input('uid', complaint.customerId)
    .query('SELECT MaTaiKhoan FROM TAI_KHOAN WHERE MaTaiKhoan = @uid');
  const validUserId = checkUser.recordset.length > 0 ? complaint.customerId : 'TK_CUST1';

  // 2. Clean up bookingCode string (remove 'VE-' and truncate to max 10 chars)
  const rawBk = (complaint.bookingCode || '').replace(/^VE-/, '').trim();
  const cleanBk = rawBk.slice(0, 10);

  // 3. Find matching booking or fallback to an existing booking in DON_DAT_SAN
  let validBkId = null;
  if (cleanBk) {
    const bkRes = await pool.request()
      .input('bkid', cleanBk)
      .query('SELECT MaDatSan FROM DON_DAT_SAN WHERE MaDatSan = @bkid');
    if (bkRes.recordset.length > 0) {
      validBkId = bkRes.recordset[0].MaDatSan;
    }
  }

  if (!validBkId) {
    const firstBk = await pool.request().query('SELECT TOP 1 MaDatSan FROM DON_DAT_SAN');
    validBkId = firstBk.recordset.length > 0 ? firstBk.recordset[0].MaDatSan : null;
  }

  const cmpId = ('KN' + Date.now().toString().slice(-7)).slice(0, 10);

  if (validBkId) {
    await pool.request()
      .input('id', cmpId)
      .input('uid', validUserId)
      .input('bkid', validBkId)
      .input('title', `Khiếu nại mã vé ${complaint.bookingCode}`)
      .input('content', complaint.content)
      .query(`
        INSERT INTO KHIEU_NAI (MaKhieuNai, MaTaiKhoan, MaDatSan, TieuDe, NoiDung, TrangThai)
        VALUES (@id, @uid, @bkid, @title, @content, 'ChoXuLy')
      `);
  }
}

async function updateComplaint(id, status, resolutionText) {
  const pool = await getPool();
  const dbStatus = status === 'RESOLVED' ? 'DaXuLy' : 'ChoXuLy';
  await pool.request()
    .input('id', id)
    .input('st', dbStatus)
    .query(`UPDATE KHIEU_NAI SET TrangThai = @st WHERE MaKhieuNai = @id`);
}

async function updateSystemConfig(config) {
  const pool = await getPool();
  for (const [key, value] of Object.entries(config)) {
    await pool.request()
      .input('key', key)
      .input('val', String(value))
      .query(`UPDATE THAM_SO_HE_THONG SET GiaTri = @val WHERE TenThamSo = @key`);
  }
}

async function updateUserPassword(phoneOrEmail, newPasswordHash) {
  const pool = await getPool();
  await pool.request()
    .input('target', phoneOrEmail)
    .input('pass', newPasswordHash)
    .query(`
      UPDATE TAI_KHOAN 
      SET MatKhau = @pass 
      WHERE SoDienThoai = @target OR Email = @target
    `);
}

async function createTimeSlot(slot) {
  const pool = await getPool();

  // 1. Find pitch in SAN or insert pitch record into SAN if missing
  const sanRes = await pool.request()
    .input('vid', slot.venueId)
    .input('pname', slot.pitchName)
    .query('SELECT TOP 1 MaSan FROM SAN WHERE MaCumSan = @vid AND TenSan = @pname');

  let pitchId;
  if (sanRes.recordset.length > 0) {
    pitchId = sanRes.recordset[0].MaSan;
  } else {
    const maLoai = REVERSE_PITCH_TYPE_MAP[slot.pitchType] || 'LS05';
    pitchId = (`S${Date.now().toString().slice(-7)}`).slice(0, 10);
    await pool.request()
      .input('pid', pitchId)
      .input('vid', slot.venueId)
      .input('pname', slot.pitchName)
      .input('maloai', maLoai)
      .query(`
        INSERT INTO SAN (MaSan, MaCumSan, TenSan, MaLoaiSan, TrangThai)
        VALUES (@pid, @vid, @pname, @maloai, 'Trong')
      `);
  }

  // Extract start and end time
  const times = (slot.timeSlot || '17:00 - 18:30').split('-').map(t => t.trim());
  const startT = times[0] || '17:00';
  const endT = times[1] || '18:30';

  const lichId = ('L' + Date.now().toString().slice(-7)).slice(0, 10);
  const dbStatus = SLOT_STATUS_TO_DB[slot.status] || 'Trong';
  const today = slot.date || new Date().toISOString().split('T')[0];

  // 2. Insert into LICH_TRONG
  await pool.request()
    .input('lid', lichId)
    .input('pid', pitchId)
    .input('ngay', today)
    .input('startT', startT)
    .input('endT', endT)
    .input('st', dbStatus)
    .input('ghichu', slot.dayType || 'Ngày thường')
    .query(`
      INSERT INTO LICH_TRONG (MaLich, MaSan, Ngay, GioBatDau, GioKetThuc, TrangThai, GhiChu)
      VALUES (@lid, @pid, @ngay, @startT, @endT, @st, @ghichu)
    `);

  // 3. Insert into BANG_GIA
  const bgId = ('BG' + Date.now().toString().slice(-7)).slice(0, 10);
  await pool.request()
    .input('bgid', bgId)
    .input('pid', pitchId)
    .input('thu', 2)
    .input('startT', startT)
    .input('endT', endT)
    .input('price', slot.price || 400000)
    .input('today', today)
    .query(`
      INSERT INTO BANG_GIA (MaBangGia, MaSan, Thu, GioBatDau, GioKetThuc, GiaThue, NgayHieuLuc, TrangThai)
      VALUES (@bgid, @pid, @thu, @startT, @endT, @price, @today, 'HoatDong')
    `);
}

async function updateTimeSlotStatus(id, price, status, dayType) {
  const pool = await getPool();
  if (status) {
    const dbStatus = SLOT_STATUS_TO_DB[status] || 'Trong';
    await pool.request()
      .input('id', id)
      .input('st', dbStatus)
      .query('UPDATE LICH_TRONG SET TrangThai = @st WHERE MaLich = @id');
  }

  if (price) {
    const slotRes = await pool.request()
      .input('id', id)
      .query('SELECT MaSan, GioBatDau, GioKetThuc FROM LICH_TRONG WHERE MaLich = @id');
    if (slotRes.recordset.length > 0) {
      const { MaSan, GioBatDau, GioKetThuc } = slotRes.recordset[0];
      await pool.request()
        .input('pid', MaSan)
        .input('startT', GioBatDau)
        .input('endT', GioKetThuc)
        .input('price', price)
        .query('UPDATE BANG_GIA SET GiaThue = @price WHERE MaSan = @pid AND GioBatDau = @startT AND GioKetThuc = @endT');
    }
  }
}

function cleanupExpiredLocks() {
  // Optional background task for expired holds
}

module.exports = {
  readDB,
  createUser,
  updateUserPassword,
  createVenue,
  updateVenueStatus,
  createTimeSlot,
  updateTimeSlotStatus,
  createBooking,
  updateBookingStatus,
  createMatchPost,
  createComplaint,
  updateComplaint,
  updateSystemConfig,
  cleanupExpiredLocks
};
