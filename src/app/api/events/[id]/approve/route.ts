import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

interface RouteParams {
    params: Promise<{ id: string }>;
}

export async function POST(request: NextRequest, { params }: RouteParams) {
    const { id } = await params;

    try {
        // Parse body for items
        let body: { items?: { productCode: string; productName?: string; size?: string; quantity: number }[] } = {};
        try {
            body = await request.json();
        } catch {
            // No body provided
        }

        // Update Event Status
        const updatedEvent = await prisma.event.update({
            where: { id },
            data: { status: 'approved' }
        });

        // Update or create Stock Request
        const existingRequest = await prisma.stockRequest.findFirst({
            where: { eventId: id }
        });

        if (existingRequest) {
            // Update existing request
            if (body.items && body.items.length > 0) {
                // Delete old items and create new ones
                await prisma.stockRequestItem.deleteMany({
                    where: { requestId: existingRequest.id }
                });
                await prisma.stockRequestItem.createMany({
                    data: body.items.map(item => ({
                        requestId: existingRequest.id,
                        productCode: item.productCode,
                        productName: item.productName,
                        size: item.size,
                        quantity: item.quantity,
                    }))
                });
            }

            await prisma.stockRequest.update({
                where: { id: existingRequest.id },
                data: {
                    status: 'approved',
                    approvedAt: new Date(),
                    approvedBy: 'owner',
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
        console.error('Error approving event:', error);
        return NextResponse.json({ error: 'Failed to approve event' }, { status: 400 });
    }
}
