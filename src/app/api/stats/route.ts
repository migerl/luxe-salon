import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const today = new Date().toISOString().split('T')[0] // YYYY-MM-DD

    // Run independent queries in parallel
    const [
      totalAppointments,
      todayAppointments,
      completedToday,
      completedAll,
      upcomingAppointments,
      allAppointmentsWithServices,
      recentAppointments,
    ] = await Promise.all([
      // Total appointments (non-cancelled)
      db.appointment.count({
        where: { status: { not: 'cancelled' } },
      }),

      // Today's appointments (non-cancelled)
      db.appointment.count({
        where: { date: today, status: { not: 'cancelled' } },
      }),

      // Completed today
      db.appointment.count({
        where: { date: today, status: 'completed' },
      }),

      // Completed appointments for revenue
      db.appointment.findMany({
        where: { status: 'completed' },
        select: { totalPrice: true },
      }),

      // Upcoming appointments (future dates, non-cancelled)
      db.appointment.findMany({
        where: {
          date: { gte: today },
          status: { in: ['confirmed'] },
        },
        take: 10,
        orderBy: [{ date: 'asc' }, { time: 'asc' }],
        include: {
          customer: true,
          staffServices: {
            include: { service: true, staff: true },
          },
        },
      }),

      // All appointments with services for top services calculation
      db.appointmentStaffService.findMany({
        where: { appointment: { status: { not: 'cancelled' } } },
        include: {
          service: { select: { name: true } },
        },
      }),

      // Recent appointments (last 10, any status)
      db.appointment.findMany({
        take: 10,
        orderBy: [{ date: 'desc' }, { time: 'desc' }],
        include: {
          customer: true,
          staffServices: {
            include: { service: true, staff: true },
          },
        },
      }),
    ])

    // Calculate total revenue from completed appointments
    const revenue = completedAll.reduce((sum, a) => sum + a.totalPrice, 0)

    // Calculate top services by booking count
    const serviceCountMap = new Map<string, number>()
    for (const item of allAppointmentsWithServices) {
      const name = item.service.name
      serviceCountMap.set(name, (serviceCountMap.get(name) ?? 0) + 1)
    }
    const topServices = Array.from(serviceCountMap.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5)

    return NextResponse.json({
      totalAppointments,
      todayAppointments,
      completedToday,
      revenue,
      upcomingAppointments,
      topServices,
      recentAppointments,
    })
  } catch (error) {
    console.error('Error fetching stats:', error)
    return NextResponse.json(
      { error: 'Failed to fetch stats' },
      { status: 500 }
    )
  }
}
