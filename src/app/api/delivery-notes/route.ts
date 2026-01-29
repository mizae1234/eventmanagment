import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// GET /api/delivery-notes - List delivery notes
export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const eventId = searchParams.get('eventId') || searchParams.get('event_id');

    try {
        const notes = await prisma.deliveryNote.findMany({
            where: eventId ? { eventId } : {},
            include: {
                event: true,
                stockRequest: {
                    include: {
                        items: { include: { product: true } }
                    }
                }
            },
            orderBy: { createdAt: 'desc' }
        });

        const result = notes.map(n => ({
            id: n.id,
            eventId: n.eventId,
            eventName: n.event.name,
            eventCode: n.event.code,
            stockRequestId: n.stockRequestId,
            deliveryNoteNumber: n.deliveryNoteNumber,
            preparedAt: n.preparedAt.toISOString(),
            preparedBy: n.preparedBy,
            trackingNumber: n.trackingNumber,
            transportProvider: n.transportProvider,
            vehiclePlate: n.vehiclePlate,
            driverName: n.driverName,
            driverPhone: n.driverPhone,
            status: n.status,
            dispatchedAt: n.dispatchedAt?.toISOString(),
            deliveredAt: n.deliveredAt?.toISOString(),
            notes: n.notes,
            createdAt: n.createdAt.toISOString(),
            updatedAt: n.updatedAt.toISOString(),
            items: n.stockRequest?.items.map(item => ({
                productCode: item.productCode,
                productName: item.productName || item.product.name,
                size: item.size || item.product.size || '-',
                quantity: item.quantity,
                packedQuantity: item.packedQuantity || 0,
            })) || [],
        }));

        return NextResponse.json(result);
    } catch (error) {
        console.error('Error fetching delivery notes:', error);
        return NextResponse.json({ error: 'Failed to fetch delivery notes' }, { status: 500 });
    }
}

// POST /api/delivery-notes - Create delivery note
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        // Generate delivery note number
        const count = await prisma.deliveryNote.count();
        const deliveryNoteNumber = `DN-${new Date().getFullYear()}-${String(count + 1).padStart(5, '0')}`;

        const newNote = await prisma.deliveryNote.create({
            data: {
                eventId: body.eventId,
                stockRequestId: body.stockRequestId || null,
                deliveryNoteNumber,
                preparedBy: body.preparedBy || 'system',
                trackingNumber: body.trackingNumber || null,
                transportProvider: body.transportProvider || null,
                vehiclePlate: body.vehiclePlate || null,
                driverName: body.driverName || null,
                driverPhone: body.driverPhone || null,
                status: 'pending',
                notes: body.notes || null,
            },
            include: { event: true }
        });

        return NextResponse.json({
            id: newNote.id,
            eventId: newNote.eventId,
            eventName: newNote.event.name,
            deliveryNoteNumber: newNote.deliveryNoteNumber,
            status: newNote.status,
            createdAt: newNote.createdAt.toISOString(),
        }, { status: 201 });
    } catch (error) {
        console.error('Error creating delivery note:', error);
        return NextResponse.json({ error: 'Failed to create delivery note' }, { status: 400 });
    }
}
