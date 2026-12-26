import { toZonedTime } from 'date-fns-tz';


/**
 * Now, as the clock in `timezone` reads it: a Date whose local fields hold that
 * zone's day and time, so "today" is its day. The reader's own clock when no
 * zone is given.
 */
export function getNow(timezone?: string | null): Date {
  const now = new Date();

  return timezone ? toZonedTime(now, timezone) : now;
}
