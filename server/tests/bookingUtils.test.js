const test = require("node:test");
const assert = require("node:assert/strict");
const {
  VIP_SEAT_PRICE,
  STANDARD_SEAT_PRICE,
  isValidSeatId,
  getSeatPrice,
  calculateSeatsAmount,
  normalizeDateRange,
  isPastBookingDate,
  escapeRegex,
} = require("../src/utils/bookingUtils");

test("isValidSeatId validates VIP rows A-B (1-9) and standard rows C-G (1-18)", () => {
  assert.equal(isValidSeatId("A1"), true);
  assert.equal(isValidSeatId("B9"), true);
  assert.equal(isValidSeatId("A10"), false);
  assert.equal(isValidSeatId("C18"), true);
  assert.equal(isValidSeatId("G1"), true);
  assert.equal(isValidSeatId("G19"), false);
  assert.equal(isValidSeatId("H1"), false);
  assert.equal(isValidSeatId("invalid"), false);
});

test("getSeatPrice and calculateSeatsAmount apply VIP vs Standard tiers", () => {
  assert.equal(getSeatPrice("A5"), VIP_SEAT_PRICE);
  assert.equal(getSeatPrice("B2"), VIP_SEAT_PRICE);
  assert.equal(getSeatPrice("C10"), STANDARD_SEAT_PRICE);
  assert.equal(calculateSeatsAmount(["A1", "C5", "D6"]), 350 + 250 + 250);
  assert.equal(calculateSeatsAmount([]), 0);
});

test("normalizeDateRange returns start and end of UTC day", () => {
  const range = normalizeDateRange("2026-12-25");
  assert.ok(range);
  assert.equal(range.start.toISOString(), "2026-12-25T00:00:00.000Z");
  assert.equal(range.end.toISOString(), "2026-12-25T23:59:59.999Z");
  assert.equal(normalizeDateRange("not-a-date"), null);
});

test("isPastBookingDate rejects dates before today and accepts today/future", () => {
  const now = new Date("2026-12-08T14:00:00.000Z");
  assert.equal(isPastBookingDate("2026-12-07", now), true);
  assert.equal(isPastBookingDate("2026-12-08", now), false);
  assert.equal(isPastBookingDate("2026-12-10", now), false);
});

test("escapeRegex escapes regex metacharacters", () => {
  assert.equal(escapeRegex("Spider-Man: (2021).*+?"), "Spider-Man: \\(2021\\)\\.\\*\\+\\?");
});
