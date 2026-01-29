import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// GET /api/event-staff - List event staff assignments
export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const eventId = searchParams.get('event_id');

    try {
        const assignments = await prisma.eventStaff.findMany({
            where: eventId ? { eventId } : {},
            include: {
                staff: true,
                event: true,
            },
            orderBy: { assignedAt: 'desc' }
        });

        const result = assignments.map(a => ({
            id: a.id,
            event_id: a.eventId,
            staff_id: a.staffId,
            assigned_at: a.assignedAt.toISOString(),
            commission_override: a.commissionOverride ? Number(a.commissionOverride) : undefined,
            staff_name: a.staff.name,
            staff_role: a.staff.role,
            staff_phone: a.staff.phone || '-',
            event_name: a.event.name,
        }));

        return NextResponse.json(result);
    } catch (error) {
        console.error('Error fetching event staff:', error);
        return NextResponse.json({ error: 'Failed to fetch event staff' }, { status: 500 });
    }
}

// POST /api/event-staff - Assign staff to event
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        // Check if assignment already exists
        const existing = await prisma.eventStaff.findFirst({
            where: {
                eventId: body.event_id,
                staffId: body.staff_id,
            }
        });

        if (existing) {
            return NextResponse.json(
                { error: 'Staff already assigned to this event' },
                { status: 400 }
            );
        }

        const newAssignment = await prisma.eventStaff.create({
            data: {
                eventId: body.event_id,
                staffId: body.staff_id,
                commissionOverride: body.commission_override || null,
            },
            include: {
                staff: true,
                event: true,
            }
        });

        return NextResponse.json({
            id: newAssignment.id,
            event_id: newAssignment.eventId,
            staff_id: newAssignment.staffId,
            assigned_at: newAssignment.assignedAt.toISOString(),
            staff_name: newAssignment.staff.name,
            event_name: newAssignment.event.name,
        }, { status: 201 });
    } catch (error) {
        console.error('Error assigning staff:', error);
        return NextResponse.json({ error: 'Failed to assign staff' }, { status: 400 });
    }
}

// DELETE /api/event-staff - Remove staff assignment
export async function DELETE(request: NextRequest) {
    try {
        const body = await request.json();

        await prisma.eventStaff.deleteMany({
            where: {
                eventId: body.event_id,
                staffId: body.staff_id,
            }
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error removing assignment:', error);
        return NextResponse.json({ error: 'Failed to remove assignment' }, { status: 400 });
    }
}
