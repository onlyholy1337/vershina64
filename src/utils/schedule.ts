import type { AutoBookingRecord } from '../types/auto'

export const BAY_OPEN_HOUR = 9
export const BAY_CLOSE_HOUR = 20

const SHORT_WEEKDAYS = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб']
const SHORT_MONTHS = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек']

export interface DateOption {
  iso: string
  shortLabel: string
  dayLabel: string
}

export function toIsoDate(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function getDateOptions(daysCount = 7): DateOption[] {
  const out: DateOption[] = []
  const now = new Date()
  for (let i = 0; i < daysCount; i += 1) {
    const d = new Date(now)
    d.setDate(now.getDate() + i)
    const iso = toIsoDate(d)
    const dayStr = `${d.getDate()} ${SHORT_MONTHS[d.getMonth()]}`
    const shortLabel =
      i === 0 ? 'Сегодня' : i === 1 ? 'Завтра' : `${SHORT_WEEKDAYS[d.getDay()]}, ${dayStr}`
    out.push({ iso, shortLabel, dayLabel: dayStr })
  }
  return out
}

export function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map((x) => parseInt(x, 10))
  if (Number.isNaN(h) || Number.isNaN(m)) return 0
  return h * 60 + m
}

export function minutesToTime(totalMinutes: number): string {
  const clamped = Math.max(0, Math.min(23 * 60 + 59, totalMinutes))
  const h = Math.floor(clamped / 60)
  const m = clamped % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

export function computeEndTime(startTime: string, durationMin: number): string {
  // For multi-day jobs (> 480 min) cap grid occupation to close of current day
  const effective = Math.min(Math.max(60, durationMin), (BAY_CLOSE_HOUR - BAY_OPEN_HOUR) * 60)
  return minutesToTime(timeToMinutes(startTime) + effective)
}

export function getBayTimeGrid(): string[] {
  const slots: string[] = []
  for (let h = BAY_OPEN_HOUR; h < BAY_CLOSE_HOUR; h += 1) {
    slots.push(`${String(h).padStart(2, '0')}:00`)
  }
  return slots
}

export function findSlotConflict(
  bookings: AutoBookingRecord[],
  studioId: string,
  masterName: string,
  dateIso: string,
  slotStart: string,
  durationMin: number
): AutoBookingRecord | undefined {
  const reqStart = timeToMinutes(slotStart)
  const effectiveDur = Math.min(Math.max(60, durationMin), 480)
  const reqEnd = reqStart + effectiveDur

  return bookings.find((bk) => {
    if (bk.studioId !== studioId) return false
    if (bk.dateIso !== dateIso) return false
    if (bk.status === 'cancelled') return false
    if (bk.masterName !== masterName) return false

    const bkStart = timeToMinutes(bk.timeSlot)
    const bkEnd = timeToMinutes(bk.endTime || computeEndTime(bk.timeSlot, bk.totalDurationMin))
    return reqStart < bkEnd && reqEnd > bkStart
  })
}
