// When patients can ask for a call with "Book a Call" on the contact page.
// All times are India Standard Time (IST, UTC+5:30).
//
// Which days and hours are open is not set here: the receptionist adds the
// doctor's shifts for each day at /manage/receptionist/timings, and patients
// can book only inside those shifts.
//
// A slot that someone has requested is hidden from everyone else until the
// receptionist marks that request "Cancelled" at /manage/receptionist.

export const booking = {
  // Length of each slot, in minutes. A shift of 10:00 to 12:00 gives 10:00,
  // 10:30, 11:00 and 11:30.
  slotMinutes: 30,
  // The doctor's usual hours, "HH:MM". Filled in for the receptionist when
  // setting timings; nothing opens for booking until they are saved.
  usualHours: { starts: "10:00", ends: "17:00" },
  // How far ahead patients can book, in days, counting today.
  daysAhead: 30,
  // How many weeks ahead the receptionist can set shifts.
  weeksAhead: 8,
  // A slot later today can be booked only if it starts at least this many
  // minutes from now.
  noticeMinutes: 60,
};
