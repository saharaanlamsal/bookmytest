const nodemailer = require('nodemailer');

function getTransport() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 465),
    secure: Number(process.env.SMTP_PORT || 465) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

async function sendAdminNotification(booking) {
  const transport = getTransport();
  const rows = [
    ['Name', booking.full_name],
    ['Email', booking.email],
    ['Phone', booking.phone],
    ['Exam', booking.exam],
    ['Preferred Date', booking.preferred_date],
    ['Preferred Slot', booking.preferred_slot],
    ['Test Center City', booking.test_center_city || '—'],
    ['Notes', booking.notes || '—'],
    ['Reservation Fee Paid', `NPR ${booking.amount}`],
    ['eSewa Ref ID', booking.esewa_ref_id || '—'],
    ['Transaction UUID', booking.transaction_uuid],
  ];
  const html = `
    <h2>New Paid Booking — BookMyTest</h2>
    <table cellpadding="6" style="border-collapse:collapse;">
      ${rows.map(([k, v]) => `<tr><td style="font-weight:bold;border:1px solid #ddd;">${k}</td><td style="border:1px solid #ddd;">${v}</td></tr>`).join('')}
    </table>
    <p>Next step: confirm the actual test slot with the official provider and follow up with the customer.</p>
  `;
  await transport.sendMail({
    from: `"BookMyTest Website" <${process.env.SMTP_USER}>`,
    to: process.env.ADMIN_EMAIL,
    subject: `New Booking: ${booking.exam} — ${booking.full_name}`,
    html,
  });
}

async function sendCustomerConfirmation(booking) {
  const transport = getTransport();
  const html = `
    <h2>Thanks for booking with BookMyTest!</h2>
    <p>Hi ${booking.full_name}, we've received your payment and booking request.</p>
    <ul>
      <li><strong>Exam:</strong> ${booking.exam}</li>
      <li><strong>Preferred date:</strong> ${booking.preferred_date}</li>
      <li><strong>Preferred slot:</strong> ${booking.preferred_slot}</li>
      <li><strong>Reservation fee paid:</strong> NPR ${booking.amount}</li>
      <li><strong>Reference:</strong> ${booking.transaction_uuid}</li>
    </ul>
    <p>Our team will confirm your exact test date and center directly with the official provider and reach out on WhatsApp/phone at ${booking.phone} within a few hours.</p>
    <p>Questions? Message us on WhatsApp: ${process.env.ADMIN_PHONE_DISPLAY || ''}</p>
    <p>— BookMyTest, Tilottama-5, Manigram, Rupandehi</p>
  `;
  await transport.sendMail({
    from: `"BookMyTest" <${process.env.SMTP_USER}>`,
    to: booking.email,
    subject: `Your BookMyTest booking is confirmed — ${booking.exam}`,
    html,
  });
}

module.exports = { sendAdminNotification, sendCustomerConfirmation };