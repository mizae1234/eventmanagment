import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// GET /api/returns - List return summaries
export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const eventId = searchParams.get('eventId') || searchParams.get('event_id');

    try {
        const returns = await prisma.returnSummary.findMany({
            where: eventId ? { eventId } : {},
            include: {
                event: true,
                items: {
                    include: { product: true }
                }
            },
            orderBy: { submittedAt: 'desc' }
        });

        const result = returns.map(r => ({
            id: r.id,
            eventId: r.eventId,
            eventName: r.event.name,
            eventCode: r.event.code,
            submittedAt: r.submittedAt.toISOString(),
            confirmedAt: r.confirmedAt?.toISOString(),
            confirmedBy: r.confirmedBy,
            items: r.items.map(item => ({
                productCode: item.productCode,
                productName: item.product.name,
                soldQuantity: item.soldQuantity,
                remainingQuantity: item.remainingQuantity,
                damagedQuantity: item.damagedQuantity,
                missingQuantity: item.missingQuantity,
            })),
        }));

        return NextResponse.json(result);
    } catch (error) {
        console.error('Error fetching returns:', error);
        return NextResponse.json({ error: 'Failed to fetch returns' }, { status: 500 });
    }
}

// POST /api/returns - Create return summary
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        const newReturn = await prisma.returnSummary.create({
            data: {
                eventId: body.eventId,
                items: {
                    create: body.items?.map((item: {
                        productCode: string;
                        soldQuantity?: number;
                        remainingQuantity?: number;
                        damagedQuantity?: number;
                        missingQuantity?: number;
                    }) => ({
                        productCode: item.productCode,
                        soldQuantity: item.soldQuantity || 0,
                        remainingQuantity: item.remainingQuantity || 0,
                        damagedQuantity: item.damagedQuantity || 0,
                        missingQuantity: item.missingQuantity || 0,
                    })) || []
                }
            },
            include: {
                event: true,
                items: { include: { product: true } }
            }
        });

        // Update event status to 'returned'
        await prisma.event.update({
            where: { id: body.eventId },
            data: { status: 'returned' }
        });

        return NextResponse.json({
            id: newReturn.id,
            eventId: newReturn.eventId,
            eventName: newReturn.event.name,
            submittedAt: newReturn.submittedAt.toISOString(),
            items: newReturn.items.map(item => ({
                productCode: item.productCode,
                productName: item.product.name,
                soldQuantity: item.soldQuantity,
                remainingQuantity: item.remainingQuantity,
            })),
        }, { status: 201 });
    } catch (error) {
        console.error('Error creating return:', error);
        return NextResponse.json({ error: 'Failed to create return' }, { status: 500 });
    }
}
