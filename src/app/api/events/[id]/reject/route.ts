import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

interface RouteParams {
    params: Promise<{ id: string }>;
}

export async function POST(request: NextRequest, { params }: RouteParams) {
    const { id } = await params;

    try {
        // Update Event Status to rejected
        const updatedEvent = await prisma.event.update({
            where: { id },
            data: { status: 'rejected' }
        });

        // Reject Stock Request if exists
        const existingRequest = await prisma.stockRequest.findFirst({
            where: { eventId: id }
        });

        if (existingRequest) {
            await prisma.stockRequest.update({
                where: { id: existingRequest.id },
                data: {
                    status: 'rejected',
                    rejectedAt: new Date(),
                    rejectedBy: 'owner',
                }
            });
        }

        return NextResponse.json({
            id: updatedEvent.id,
            code: updatedEvent.code,
            name: updatedEvent.name,
            status: updatedEvent.status,
            updatedAt: updatedEvent.updatedAt.toISOString(),
        });
    } catch (error) {
        console.error('Error rejecting event:', error);
        return NextResponse.json({ error: 'Failed to reject event' }, { status: 400 });
    }
}
