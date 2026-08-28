import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

/**
 * Generate 30-minute time slots between start and end times.
 * Times are in "HH:MM" format.
 */
function generateSlots(startTime: string, endTime: string): string[] {
  const slots: string[] = []
  const [startH, startM] = startTime.split(':').map(Number)
  const [endH, endM] = endTime.split(':').map(Number)

  let currentMinutes = startH * 60 + startM
  const endMinutes = endH * 60 + endM

  while (currentMinutes + 30 <= endMinutes) {
    const h = Math.floor(currentMinutes / 60)
    const m = currentMinutes % 60
    slots.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`)
    currentMinutes += 30
  }

  return slots
}

/**
 * Parse "HH:MM" to total minutes since midnight.
 */
function toMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + m
}

/**
 * Check whether a 30-min slot starting at `slotStart` conflicts with
 * a booking that runs from `bookStart` to `bookEnd` (all in minutes).
 */
function isSlotAvailable(slotStart: number, bookings: { start: number; end: number }[]): boolean {
  const slotEnd = slotStart + 30
  return !bookings.some((b) => slotStart < b.end && slotEnd > b.start)
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl
    const staffId = searchParams.get('staffId')
    const date = searchParams.get('date')

    if (!staffId || !date) {
      return NextResponse.json(
        { error: 'Missing required query params: staffId, date' },
        { status: 400 }
      )
    }

    // Validate date format
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/
    if (!dateRegex.test(date)) {
      return NextResponse.json(
        { error: 'Invalid date format. Use YYYY-MM-DD' },
        { status: 400 }
      )
    }

    // Determine day of week (0 = Sunday, ..., 6 = Saturday)
    const dayOfWeek = new Date(date + 'T00:00:00').getDay()

    // Get staff availability for that day of week
    const availability = await db.staffAvailability.findMany({
      where: { staffId, dayOfWeek },
      orderBy: { startTime: 'asc' },
    })

    if (availability.length === 0) {
      return NextResponse.json([])
    }

    // Get existing appointments for this staff on this date
    // We look at AppointmentStaffService to get the exact service durations
    const existingBookings = await db.appointmentStaffService.findMany({
      where: {
        staffId,
        appointment: {
          date,
          status: { not: 'cancelled' },
        },
      },
      include: {
        appointment: { select: { time: true } },
        service: { select: { duration: true } },
      },
    })

    // Build booking intervals in minutes
    const bookings = existingBookings.map((b) => ({
      start: toMinutes(b.appointment.time),
      end: toMinutes(b.appointment.time) + b.service.duration,
    }))

    // Generate all possible 30-min slots across all availability windows
    const allSlots: string[] = []
    for (const window of availability) {
      const slots = generateSlots(window.startTime, window.endTime)
      for (const slot of slots) {
        if (isSlotAvailable(toMinutes(slot), bookings)) {
          // Avoid duplicate slots if windows overlap
          if (!allSlots.includes(slot)) {
            allSlots.push(slot)
          }
        }
      }
    }

    return NextResponse.json(allSlots)
  } catch (error) {
    console.error('Error fetching availability:', error)
    return NextResponse.json(
      { error: 'Failed to fetch availability' },
      { status: 500 }
    )
  }
}
