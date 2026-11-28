/** Time helpers for build-time content: greeting, local time and moon phase. */

export interface LocalTime {
  hour: number;
  minute: number;
  weekday: string;
  dateText: string;
  timeText: string;
  /** e.g. "UTC+2" */
  offsetText: string;
}

export function validTimeZone(tz: string): string {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz });
    return tz;
  } catch {
    return 'UTC';
  }
}

export function localTime(now: Date, timeZone = 'UTC'): LocalTime {
  const tz = validTimeZone(timeZone);
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', weekday: 'long', day: 'numeric', month: 'short', year: 'numeric', hourCycle: 'h23', timeZoneName: 'shortOffset' })
      .formatToParts(now)
      .map((p) => [p.type, p.value]),
  );
  const hour = Number(parts.hour) % 24;
  const minute = Number(parts.minute);
  return {
    hour,
    minute,
    weekday: parts.weekday,
    dateText: `${parts.weekday}, ${parts.day} ${parts.month} ${parts.year}`,
    timeText: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
    offsetText: (parts.timeZoneName ?? 'UTC').replace('GMT', 'UTC'),
  };
}

export function greeting(hour: number): string {
  if (hour < 5) return 'Good night';
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

const SYNODIC = 29.530588853;
const KNOWN_NEW_MOON = Date.UTC(2000, 0, 6, 18, 14);
const PHASES = ['new moon', 'waxing crescent', 'first quarter', 'waxing gibbous', 'full moon', 'waning gibbous', 'last quarter', 'waning crescent'];

/** Moon age in days (0..29.5), illuminated fraction (0..1), waxing flag and phase name. */
export function moonPhase(now: Date) {
  const days = (now.getTime() - KNOWN_NEW_MOON) / 864e5;
  const age = ((days % SYNODIC) + SYNODIC) % SYNODIC;
  const fraction = (1 - Math.cos((2 * Math.PI * age) / SYNODIC)) / 2;
  const index = Math.floor((age / SYNODIC) * 8 + 0.5) % 8;
  return { age, fraction, waxing: age < SYNODIC / 2, name: PHASES[index] };
}
