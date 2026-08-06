const path = require('path');
const Database = require('better-sqlite3');

// Stored under /data so it survives on a Railway volume mount if you attach one.
const db = new Database(path.join(__dirname, 'data', 'bookings.db'));

db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    transaction_uuid TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    exam TEXT NOT NULL,
    preferred_date TEXT NOT NULL,
    preferred_slot TEXT NOT NULL,
    test_center_city TEXT,
    notes TEXT,
    amount INTEGER NOT NULL,
    payment_status TEXT NOT NULL DEFAULT 'PENDING',
    booking_status TEXT NOT NULL DEFAULT 'AWAITING_PAYMENT',
    esewa_ref_id TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

function createBooking(booking) {
  const stmt = db.prepare(`
    INSERT INTO bookings
      (transaction_uuid, full_name, email, phone, exam, preferred_date, preferred_slot, test_center_city, notes, amount)
    VALUES (@transaction_uuid, @full_name, @email, @phone, @exam, @preferred_date, @preferred_slot, @test_center_city, @notes, @amount)
  `);
  stmt.run(booking);
  return getBookingByUuid(booking.transaction_uuid);
}

function getBookingByUuid(uuid) {
  return db.prepare(`SELECT * FROM bookings WHERE transaction_uuid = ?`).get(uuid);
}

function markPaymentStatus(uuid, paymentStatus, bookingStatus, esewaRefId) {
  db.prepare(`
    UPDATE bookings
    SET payment_status = ?, booking_status = ?, esewa_ref_id = ?, updated_at = datetime('now')
    WHERE transaction_uuid = ?
  `).run(paymentStatus, bookingStatus, esewaRefId || null, uuid);
  return getBookingByUuid(uuid);
}

function listBookings() {
  return db.prepare(`SELECT * FROM bookings ORDER BY created_at DESC`).all();
}

module.exports = { db, createBooking, getBookingByUuid, markPaymentStatus, listBookings };