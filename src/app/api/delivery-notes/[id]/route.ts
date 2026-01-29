import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;

    try {
        const note = await prisma.deliveryNote.findUnique({
            where: { id },
            include: {
                event: true,
                stockRequest: {
                    include: {
                        items: { include: { product: true } }
                    }
                }
            }
        });

        if (!note) {
            return NextResponse.json({ error: 'Delivery Note not found' }, { status: 404 });
        }

        return NextResponse.json({
            id: note.id,
            eventId: note.eventId,
            eventName: note.event.name,
            deliveryNoteNumber: note.deliveryNoteNumber,
            status: note.status,
            preparedAt: note.preparedAt.toISOString(),
            preparedBy: note.preparedBy,
            dispatchedAt: note.dispatchedAt?.toISOString(),
            deliveredAt: note.deliveredAt?.toISOString(),
            trackingNumber: note.trackingNumber,
            transportProvider: note.transportProvider,
            vehiclePlate: note.vehiclePlate,
            driverName: note.driverName,
            driverPhone: note.driverPhone,
            notes: note.notes,
            items: note.stockRequest?.items.map(item => ({
                productCode: item.productCode,
                productName: item.productName || item.product.name,
                size: item.size || item.product.size || '-',
                quantity: item.quantity,
                packedQuantity: item.packedQuantity || 0,
            })) || [],
        });
    } catch (error) {
        console.error('Error fetching delivery note:', error);
        return NextResponse.json({ error: 'Failed to fetch delivery note' }, { status: 500 });
    }
}

export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const body = await request.json();

    try {
        const updated = await prisma.deliveryNote.update({
            where: { id },
            data: {
                ...(body.status !== undefined && { status: body.status }),
                ...(body.trackingNumber !== undefined && { trackingNumber: body.trackingNumber }),
                ...(body.transportProvider !== undefined && { transportProvider: body.transportProvider }),
                ...(body.vehiclePlate !== undefined && { vehiclePlate: body.vehiclePlate }),
                ...(body.driverName !== undefined && { driverName: body.driverName }),
                ...(body.driverPhone !== undefined && { driverPhone: body.driverPhone }),
                ...(body.notes !== undefined && { notes: body.notes }),
                ...(body.status === 'in_transit' && { dispatchedAt: new Date() }),
                ...(body.status === 'delivered' && { deliveredAt: new Date() }),
            },
            include: { event: true }
        });

        return NextResponse.json({
            id: updated.id,
            eventId: updated.eventId,
            eventName: updated.event.name,
            deliveryNoteNumber: updated.deliveryNoteNumber,
            status: updated.status,
            updatedAt: updated.updatedAt.toISOString(),
        });
    } catch (error) {
        console.error('Error updating delivery note:', error);
        return NextResponse.json({ error: 'Failed to update delivery note' }, { status: 400 });
    }
}
