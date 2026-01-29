import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// GET /api/stock-requests - List stock requests
export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const eventId = searchParams.get('eventId') || searchParams.get('event_id');

    try {
        const requests = await prisma.stockRequest.findMany({
            where: eventId ? { eventId } : {},
            include: {
                event: true,
                items: {
                    include: { product: true }
                }
            },
            orderBy: { createdAt: 'desc' }
        });

        const result = requests.map(req => ({
            id: req.id,
            eventId: req.eventId,
            eventName: req.event.name,
            eventCode: req.event.code,
            status: req.status,
            createdAt: req.createdAt.toISOString(),
            approvedAt: req.approvedAt?.toISOString(),
            approvedBy: req.approvedBy,
            rejectedAt: req.rejectedAt?.toISOString(),
            rejectedBy: req.rejectedBy,
            items: req.items.map(item => ({
                productCode: item.productCode,
                productName: item.productName || item.product.name,
                size: item.size || item.product.size || '-',
                quantity: item.quantity,
                packedQuantity: item.packedQuantity || 0,
            })),
        }));

        return NextResponse.json(result);
    } catch (error) {
        console.error('Error fetching stock requests:', error);
        return NextResponse.json({ error: 'Failed to fetch stock requests' }, { status: 500 });
    }
}

// POST /api/stock-requests - Create new stock request
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        const newRequest = await prisma.stockRequest.create({
            data: {
                eventId: body.eventId,
                status: 'pending',
                items: {
                    create: body.items.map((item: { productCode: string; productName?: string; size?: string; quantity: number }) => ({
                        productCode: item.productCode,
                        productName: item.productName,
                        size: item.size,
                        quantity: item.quantity,
                    }))
                }
            },
            include: {
                event: true,
                items: {
                    include: { product: true }
                }
            }
        });

        return NextResponse.json({
            id: newRequest.id,
            eventId: newRequest.eventId,
            eventName: newRequest.event.name,
            status: newRequest.status,
            createdAt: newRequest.createdAt.toISOString(),
            items: newRequest.items.map(item => ({
                productCode: item.productCode,
                productName: item.productName || item.product.name,
                size: item.size || item.product.size || '-',
                quantity: item.quantity,
            })),
        }, { status: 201 });
    } catch (error) {
        console.error('Error creating stock request:', error);
        return NextResponse.json({ error: 'Failed to create stock request' }, { status: 400 });
    }
}
