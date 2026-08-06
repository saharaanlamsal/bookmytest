const express = require('express');
const { getBookingByUuid, markPaymentStatus } = require('../db');
const { decodeCallbackData, verifyCallbackSignature, checkTransactionStatus } = require('../esewa');
const { sendAdminNotification, sendCustomerConfirmation } = require('../mailer');

const router = express.Router();

router.get('/success', async (req, res) => {
  const siteBase = process.env.SITE_BASE_URL;
  try {
    const raw = req.query.data;
    if (!raw) throw new Error('Missing eSewa callback data.');

    const payload = decodeCallbackData(raw);

    if (!verifyCallbackSignature(payload)) {
      throw new Error('Signature verification failed — possible tampering.');
    }

    const booking = getBookingByUuid(payload.transaction_uuid);
    if (!booking) throw new Error('Booking not found for this transaction.');

    // Double-check directly against eSewa's own status API before trusting the redirect.
    const status = await checkTransactionStatus({
      totalAmount: booking.amount,
      transactionUuid: booking.transaction_uuid,
    });

    if (status.status !== 'COMPLETE') {
      markPaymentStatus(booking.transaction_uuid, status.status || 'FAILED', 'PAYMENT_FAILED');
      return res.redirect(`${siteBase}/booking-failed.html?ref=${booking.transaction_uuid}`);
    }

    const updated = markPaymentStatus(
      booking.transaction_uuid,
      'COMPLETE',
      'AWAITING_PROVIDER_CONFIRMATION',
      status.ref_id
    );

    // Fire-and-forget emails — don't block the redirect on SMTP latency/failures.
    sendAdminNotification(updated).catch(e => console.error('Admin email failed:', e.message));
    sendCustomerConfirmation(updated).catch(e => console.error('Customer email failed:', e.message));

    res.redirect(`${siteBase}/booking-success.html?ref=${updated.transaction_uuid}`);
  } catch (err) {
    console.error('eSewa success handler error:', err.message);
    res.redirect(`${siteBase}/booking-failed.html`);
  }
});

router.get('/failure', (req, res) => {
  const siteBase = process.env.SITE_BASE_URL;
  const ref = req.query.ref;
  if (ref) {
    markPaymentStatus(ref, 'FAILED', 'PAYMENT_FAILED');
  }
  res.redirect(`${siteBase}/booking-failed.html${ref ? `?ref=${ref}` : ''}`);
});

module.exports = router;