// Same call-slot rules as the WhatsApp agent (rexon-agent/src/prompts/callSlots.ts). Keep the two in step.
// Optional env: CALL_SLOT_HOURS, CALL_DAYS, CALL_BLOCKED_DATES, CALL_MIN_LEAD_HOURS.

const HOUR_MS = 60 * 60 * 1000;
const LAGOS_OFFSET_MS = HOUR_MS; // Lagos is UTC+1 all year, no daylight saving
const DAYS_AHEAD = 14;

function parseNumbers(raw: string | undefined, fallback: number[]): number[] {
  const nums = (raw ?? '')
    .split(',')
    .map(s => s.trim())
    .filter(s => s !== '') // empty must not become 0
    .map(Number)
    .filter(n => Number.isFinite(n));
  return nums.length ? nums : fallback;
}

const SLOT_HOURS = parseNumbers(process.env.CALL_SLOT_HOURS, [11, 16]).sort((a, b) => a - b);
const CALL_DAYS = parseNumbers(process.env.CALL_DAYS, [1, 2, 3, 4, 5, 6]);
const BLOCKED = new Set((process.env.CALL_BLOCKED_DATES ?? '').split(',').map(s => s.trim()).filter(Boolean));
const MIN_LEAD_MS = (Number(process.env.CALL_MIN_LEAD_HOURS) || 3) * HOUR_MS;

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

interface Slot {
  dayOffset: number;
  hour: number;
  label: string;
}

const hourLabel = (h: number) => `${h % 12 || 12}${h >= 12 ? 'pm' : 'am'}`;

export function getCallSlots(now: number = Date.now()): Slot[] {
  const lagosNow = new Date(now + LAGOS_OFFSET_MS);
  // UTC ms of today's midnight in Lagos
  const todayMidnight = Date.UTC(lagosNow.getUTCFullYear(), lagosNow.getUTCMonth(), lagosNow.getUTCDate()) - LAGOS_OFFSET_MS;

  const valid: Slot[] = [];
  for (let offset = 0; offset <= DAYS_AHEAD; offset++) {
    const midnight = todayMidnight + offset * 24 * HOUR_MS;
    const day = new Date(midnight + LAGOS_OFFSET_MS); // shifted so getUTC* reads Lagos date
    const key = day.toISOString().slice(0, 10);
    if (!CALL_DAYS.includes(day.getUTCDay()) || BLOCKED.has(key)) continue;

    for (const hour of SLOT_HOURS) {
      if (midnight + hour * HOUR_MS < now + MIN_LEAD_MS) continue;
      const name = offset === 0 ? 'today' : offset === 1 ? 'tomorrow'
        : offset < 7 ? WEEKDAYS[day.getUTCDay()]
        : `${WEEKDAYS[day.getUTCDay()]} ${day.getUTCDate()} ${MONTHS[day.getUTCMonth()]}`;
      valid.push({ dayOffset: offset, hour, label: `${name} ${hourLabel(hour)}` });
    }
  }

  const first = valid[0];
  if (!first) return [];
  const later = valid.filter(s => s.dayOffset !== first.dayOffset);
  // prefer a different time of day so the two options feel like a real choice
  const second = later.find(s => s.hour !== first.hour) ?? later[0];
  return second ? [first, second] : [first];
}
