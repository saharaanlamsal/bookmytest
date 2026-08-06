require('dotenv').config();
const express = require('express');
const cors = require('cors');

const { getBookingByUuid } = require('./db');
const bookingsRouter = require('./routes/bookings');
const esewaRouter = require('./routes/esewa');
const { EXAM_RESERVATION_FEE, TIME_SLOTS } = require('./config');

const app = express();

app.use(cors({ origin: process.env.SITE_BASE_URL || '*' }));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ ok: true }));

// Lets the frontend render exam names/prices/slots without hardcoding them twice.
app.get('/api/config', (req, res) => {
  res.json({ examFees: EXAM_RESERVATION_FEE, timeSlots: TIME_SLOTS });
});

// Used by booking-success.html to display the booking details after payment.
app.get('/api/bookings/:uuid', (req, res) => {
  const booking = getBookingByUuid(req.params.uuid);
  if (!booking) return res.status(404).json({ error: 'Not found' });
  res.json(booking);
});

app.use('/api/bookings', bookingsRouter);
app.use('/api/esewa', esewaRouter);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`BookMyTest backend running on port ${PORT} (eSewa mode: ${process.env.ESEWA_MODE || 'test'})`);
});