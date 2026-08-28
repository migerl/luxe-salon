import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// ---------- Types ----------

interface AppointmentItem {
  serviceId: string
  staffId: string
}

interface CreateAppointmentBody {
  customerName: string
  customerPhone: string
  customerEmail?: string
  date: string
  time: string
  notes?: string
  items: AppointmentItem[]
}

const VALID_STATUSES = ['confirmed', 'completed', 'cancelled', 'no-show']

// ---------- GET ----------

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl
    const status = searchParams.get('status')
    const date = searchParams.get('date')

    const where: Record<string, unknown> = {}

    if (status) {
      if (!VALID_STATUSES.includes(status)) {
        return NextResponse.json(
          { error: `Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}` },
          { status: 400 }
        )
      }
      where.status = status
    }

    if (date) {
      where.date = date
    }

    const appointments = await db.appointment.findMany({
      where,
      include: {
        customer: true,
        staffServices: {
          include: {
            service: true,
            staff: true,
          },
        },
      },
      orderBy: [{ date: 'desc' }, { time: 'asc' }],
    })

    return NextResponse.json(appointments)
  } catch (error) {
    console.error('Error fetching appointments:', error)
    return NextResponse.json(
      { error: 'Failed to fetch appointments' },
      { status: 500 }
    )
  }
}

// ---------- POST ----------

export async function POST(request: NextRequest) {
  try {
    const body: CreateAppointmentBody = await request.json()

    const { customerName, customerPhone, customerEmail, date, time, notes, items } = body

    // Validate required fields
    if (!customerName || !customerPhone || !date || !time || !items?.length) {
      return NextResponse.json(
        { error: 'Missing required fields: customerName, customerPhone, date, time, items' },
        { status: 400 }
      )
    }

    // Validate items structure
    for (const item of items) {
      if (!item.serviceId || !item.staffId) {
        return NextResponse.json(
          { error: 'Each item must have serviceId and staffId' },
          { status: 400 }
        )
      }
    }

    // Validate date format
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/
    if (!dateRegex.test(date)) {
      return NextResponse.json(
        { error: 'Invalid date format. Use YYYY-MM-DD' },
        { status: 400 }
      )
    }

    // Validate time format
    const timeRegex = /^\d{2}:\d{2}$/
    if (!timeRegex.test(time)) {
      return NextResponse.json(
        { error: 'Invalid time format. Use HH:MM' },
        { status: 400 }
      )
    }

    // Fetch all services to calculate total price
    const serviceIds = items.map((item) => item.serviceId)
    const services = await db.service.findMany({
      where: { id: { in: serviceIds } },
    })

    if (services.length !== serviceIds.length) {
      const foundIds = services.map((s) => s.id)
      const missingIds = serviceIds.filter((id) => !foundIds.includes(id))
      return NextResponse.json(
        { error: `Services not found: ${missingIds.join(', ')}` },
        { status: 400 }
      )
    }

    const totalPrice = services.reduce((sum, service) => sum + service.price, 0)

    // Create or find customer
    let customer = await db.customer.findFirst({
      where: { phone: customerPhone },
    });

    if (customer) {
      customer = await db.customer.update({
        where: { id: customer.id },
        data: {
          name: customerName,
          ...(customerEmail ? { email: customerEmail } : {}),
        },
      });
    } else {
      customer = await db.customer.create({
        data: {
          name: customerName,
          phone: customerPhone,
          email: customerEmail ?? null,
        },
      });
    }

    // Create appointment with staff-service items
    const appointment = await db.appointment.create({
      data: {
        customerId: customer.id,
        date,
        time,
        notes: notes ?? null,
        totalPrice,
        staffServices: {
          create: items.map((item) => ({
            serviceId: item.serviceId,
            staffId: item.staffId,
          })),
        },
      },
      include: {
        customer: true,
        staffServices: {
          include: {
            service: true,
            staff: true,
          },
        },
      },
    })

    return NextResponse.json(appointment, { status: 201 })
  } catch (error) {
    console.error('Error creating appointment:', error)
    return NextResponse.json(
      { error: 'Failed to create appointment' },
      { status: 500 }
    )
  }
}
