import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

const VALID_STATUSES = ['confirmed', 'completed', 'cancelled', 'no-show']

interface UpdateStatusBody {
  status: string
}

// ---------- PUT: Update appointment status ----------

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body: UpdateStatusBody = await request.json()
    const { status } = body

    if (!status || !VALID_STATUSES.includes(status)) {
      return NextResponse.json(
        { error: `Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}` },
        { status: 400 }
      )
    }

    // Check appointment exists
    const existing = await db.appointment.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { error: 'Appointment not found' },
        { status: 404 }
      )
    }

    const updated = await db.appointment.update({
      where: { id },
      data: { status },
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

    return NextResponse.json(updated)
  } catch (error) {
    console.error('Error updating appointment:', error)
    return NextResponse.json(
      { error: 'Failed to update appointment' },
      { status: 500 }
    )
  }
}

// ---------- DELETE: Cancel appointment (set status to 'cancelled') ----------

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const existing = await db.appointment.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { error: 'Appointment not found' },
        { status: 404 }
      )
    }

    const updated = await db.appointment.update({
      where: { id },
      data: { status: 'cancelled' },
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

    return NextResponse.json(updated)
  } catch (error) {
    console.error('Error cancelling appointment:', error)
    return NextResponse.json(
      { error: 'Failed to cancel appointment' },
      { status: 500 }
    )
  }
}
