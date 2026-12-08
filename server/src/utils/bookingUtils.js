const VIP_ROWS = new Set(["A", "B"]);
const VIP_SEAT_PRICE = 350;
const STANDARD_SEAT_PRICE = 250;
const VALID_SLOTS = ["Morning", "Afternoon", "Evening", "Night"];

function isValidSeatId(seatId) {
  if (typeof seatId !== "string") return false;
  const trimmed = seatId.trim().toUpperCase();
  const match = /^([A-G])(\d{1,2})$/.exec(trimmed);
  if (!match) return false;

  const row = match[1];
  const num = Number(match[2]);
  const maxCols = VIP_ROWS.has(row) ? 9 : 18;
  return num >= 1 && num <= maxCols;
}

function getSeatPrice(seatId) {
  if (typeof seatId !== "string" || seatId.length === 0) {
    return STANDARD_SEAT_PRICE;
  }
  const row = seatId.trim().toUpperCase()[0];
  return VIP_ROWS.has(row) ? VIP_SEAT_PRICE : STANDARD_SEAT_PRICE;
}

function calculateSeatsAmount(seats) {
  if (!Array.isArray(seats) || seats.length === 0) return 0;
  return seats.reduce((total, seat) => total + getSeatPrice(seat), 0);
}

function normalizeDateRange(dateInput) {
  if (!dateInput) return null;
  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) return null;

  const start = new Date(parsed);
  start.setUTCHours(0, 0, 0, 0);

  const end = new Date(parsed);
  end.setUTCHours(23, 59, 59, 999);

  return { start, end };
}

function isPastBookingDate(dateInput, now = new Date()) {
  const range = normalizeDateRange(dateInput);
  if (!range) return true;

  const todayStart = new Date(now);
  todayStart.setUTCHours(0, 0, 0, 0);

  return range.end < todayStart;
}

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

module.exports = {
  VIP_ROWS,
  VIP_SEAT_PRICE,
  STANDARD_SEAT_PRICE,
  VALID_SLOTS,
  isValidSeatId,
  getSeatPrice,
  calculateSeatsAmount,
  normalizeDateRange,
  isPastBookingDate,
  escapeRegex,
};
