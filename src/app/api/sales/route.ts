import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// GET /api/sales - List sales
export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const eventId = searchParams.get('eventId') || searchParams.get('event_id');

    try {
        const salesData = await prisma.sale.findMany({
            where: eventId ? { eventId } : {},
            include: { product: true, event: true },
            orderBy: { soldAt: 'desc' }
        });

        const result = salesData.map(s => ({
            id: s.id,
            eventId: s.eventId,
            eventName: s.event.name,
            productCode: s.productCode,
            productName: s.product.name,
            quantity: s.quantity,
            unitPrice: Number(s.unitPrice),
            totalAmount: Number(s.totalAmount),
            soldAt: s.soldAt.toISOString(),
        }));

        return NextResponse.json(result);
    } catch (error) {
        console.error('Error fetching sales:', error);
        return NextResponse.json({ error: 'Failed to fetch sales' }, { status: 500 });
    }
}

// POST /api/sales - Create new sale
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        // Get product price if not provided
        let unitPrice = body.unitPrice;
        if (!unitPrice) {
            const product = await prisma.product.findUnique({
                where: { code: body.productCode }
            });
            unitPrice = product?.price ? Number(product.price) : 0;
        }

        const totalAmount = unitPrice * body.quantity;

        const newSale = await prisma.sale.create({
            data: {
                eventId: body.eventId,
                productCode: body.productCode,
                quantity: body.quantity,
                unitPrice,
                totalAmount,
            },
            include: { product: true }
        });

        // Update event stock (decrease quantity, increase sold)
        await prisma.eventStock.updateMany({
            where: {
                eventId: body.eventId,
                productCode: body.productCode,
            },
            data: {
                soldQuantity: { increment: body.quantity }
            }
        });

        return NextResponse.json({
            id: newSale.id,
            eventId: newSale.eventId,
            productCode: newSale.productCode,
            productName: newSale.product.name,
            quantity: newSale.quantity,
            unitPrice: Number(newSale.unitPrice),
            totalAmount: Number(newSale.totalAmount),
            soldAt: newSale.soldAt.toISOString(),
        }, { status: 201 });
    } catch (error) {
        console.error('Error creating sale:', error);
        return NextResponse.json({ error: 'Failed to create sale' }, { status: 400 });
    }
}
