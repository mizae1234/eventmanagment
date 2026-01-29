import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { Event } from '@/lib/types';

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;

    try {
        const event = await prisma.event.findUnique({
            where: { id },
            include: {
                stock: { include: { product: true } },
                requests: { include: { items: { include: { product: true } } } },
            }
        });

        if (!event) {
            return NextResponse.json({ error: 'Event not found' }, { status: 404 });
        }

        const response: Event = {
            id: event.id,
            code: event.code,
            name: event.name,
            location: event.location,
            startDate: event.startDate.toISOString().split('T')[0],
            endDate: event.endDate.toISOString().split('T')[0],
            status: event.status as Event['status'],
            createdAt: event.createdAt.toISOString(),
            updatedAt: event.updatedAt.toISOString(),
            createdBy: event.createdBy || 'system',
            responsiblePersonId: event.responsiblePersonId || undefined,
            responsiblePersonName: event.responsiblePersonName || undefined,
        };

        return NextResponse.json(response);
    } catch (error) {
        console.error('Error fetching event:', error);
        return NextResponse.json({ error: 'Failed to fetch event' }, { status: 500 });
    }
}

export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const body = await request.json();

    try {
        const updated = await prisma.event.update({
            where: { id },
            data: {
                ...(body.name !== undefined && { name: body.name }),
                ...(body.code !== undefined && { code: body.code }),
                ...(body.location !== undefined && { location: body.location }),
                ...(body.startDate !== undefined && { startDate: new Date(body.startDate) }),
                ...(body.endDate !== undefined && { endDate: new Date(body.endDate) }),
                ...(body.status !== undefined && { status: body.status }),
                ...(body.responsiblePersonId !== undefined && { responsiblePersonId: body.responsiblePersonId }),
                ...(body.responsiblePersonName !== undefined && { responsiblePersonName: body.responsiblePersonName }),
            }
        });

        return NextResponse.json({
            id: updated.id,
            code: updated.code,
            name: updated.name,
            location: updated.location,
            startDate: updated.startDate.toISOString().split('T')[0],
            endDate: updated.endDate.toISOString().split('T')[0],
            status: updated.status,
            createdAt: updated.createdAt.toISOString(),
            updatedAt: updated.updatedAt.toISOString(),
        });
    } catch (error) {
        console.error('Error updating event:', error);
        return NextResponse.json({ error: 'Failed to update event' }, { status: 400 });
    }
}
