// When patients can ask for a call with "Book a Call" on the contact page.
// All times are India Standard Time (IST, UTC+5:30).
//
// A slot that someone has requested is hidden from everyone else until the
// receptionist marks that request "Cancelled" at /manage/receptionist.

export const booking = {
  // Days of the week with slots: 0 is Sunday, 1 Monday … 6 Saturday.
  days: [1, 2, 3, 4, 5, 6],
  // First slot starts at `start`; the last one ends at `end`.
  start: "10:00",
  end: "17:00",
  // Length of each slot, in minutes.
  slotMinutes: 30,
  // How far ahead patients can book, in days, counting today.
  daysAhead: 30,
  // A slot later today can be booked only if it starts at least this many
  // minutes from now.
  noticeMinutes: 60,
};
