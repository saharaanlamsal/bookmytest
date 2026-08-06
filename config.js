// Reservation fee charged through the website to secure a booking slot.
// NOTE: This is a booking/processing fee collected up front — NOT the full official
// exam fee (which varies daily with the USD/NPR rate and is confirmed with the
// customer directly, same as the rest of the industry). Edit these freely.
const EXAM_RESERVATION_FEE = {
  'IELTS': 2000,
  'UKVI IELTS': 2000,
  'PTE Academic': 2000,
  'TOEFL iBT': 2000,
  'Duolingo English Test': 1500,
  'SAT': 2500,
  'GRE': 2500,
  'GMAT': 2500,
  'OET': 2000,
  'NCLEX': 3000,
  'Prometric': 2000,
};

const TIME_SLOTS = ['Morning (8AM–12PM)', 'Afternoon (12PM–4PM)', 'Evening (4PM–8PM)'];

module.exports = { EXAM_RESERVATION_FEE, TIME_SLOTS };