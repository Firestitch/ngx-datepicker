/**
 * The day of one date at the time of day of another, as a new Date.
 *
 * A time picker's day comes from the Date its form handed it, and the form keeps that very Date
 * as the value Discard puts back. Changing it in place moved the saved value to the picked time,
 * so Discard restored the new time instead of the old one. The day is copied, never changed.
 */
export function setTimeOfDay(day: Date, time: Date): Date {
  const date = new Date(day.getTime());

  date.setHours(time.getHours());
  date.setMinutes(time.getMinutes());
  date.setSeconds(time.getSeconds());

  return date;
}
