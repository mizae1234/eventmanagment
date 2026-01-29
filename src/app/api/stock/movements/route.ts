import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// GET /api/stock/movements - List stock movements
export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const eventId = searchParams.get('event_id');
    const branchId = searchParams.get('branch_id');
    const movementType = searchParams.get('movement_type');

    try {
        const movements = await prisma.stockMovement.findMany({
            where: {
                ...(eventId && { eventId }),
                ...(branchId && { branchId }),
                ...(movementType && { movementType }),
            },
            include: {
                product: true,
                event: true,
                branch: true,
            },
            orderBy: { createdAt: 'desc' }
        });

        const result = movements.map(m => ({
            id: m.id,
            movement_type: m.movementType,
            product_code: m.productCode,
            product_name: m.product.name,
            size: m.product.size || '-',
            quantity: m.quantity,
            from_location: m.fromLocation,
            to_location: m.toLocation,
            channel_type: m.channelType,
            event_id: m.eventId,
            event_name: m.event?.name,
            branch_id: m.branchId,
            branch_name: m.branch?.name,
            notes: m.notes,
            created_by: m.createdBy,
            created_at: m.createdAt.toISOString(),
        }));

        return NextResponse.json(result);
    } catch (error) {
        console.error('Error fetching movements:', error);
        return NextResponse.json({ error: 'Failed to fetch movements' }, { status: 500 });
    }
}

// POST /api/stock/movements - Create stock movement (transfer/adjustment)
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        // Create the movement record
        const newMovement = await prisma.stockMovement.create({
            data: {
                movementType: body.movement_type,
                productCode: body.product_code,
                quantity: body.quantity,
                fromLocation: body.from_location || 'warehouse',
                toLocation: body.to_location || 'event',
                channelType: body.channel_type || 'event',
                eventId: body.event_id || null,
                branchId: body.branch_id || null,
                notes: body.notes || null,
                createdBy: body.created_by || 'system',
            },
            include: { product: true }
        });

        // Update stock levels based on movement type
        if (body.movement_type === 'warehouse_to_event') {
            // Decrease warehouse stock
            await prisma.warehouseStock.update({
                where: { productCode: body.product_code },
                data: { quantity: { decrement: body.quantity } }
            });

            // Upsert event stock
            await prisma.eventStock.upsert({
                where: {
                    eventId_productCode: {
                        eventId: body.event_id,
                        productCode: body.product_code,
                    }
                },
                update: { quantity: { increment: body.quantity } },
                create: {
                    eventId: body.event_id,
                    productCode: body.product_code,
                    quantity: body.quantity,
                    soldQuantity: 0,
                    returnedQuantity: 0,
                }
            });
        } else if (body.movement_type === 'event_to_warehouse') {
            // Increase warehouse stock
            await prisma.warehouseStock.update({
                where: { productCode: body.product_code },
                data: { quantity: { increment: body.quantity } }
            });

            // Update event stock returned quantity
            await prisma.eventStock.updateMany({
                where: {
                    eventId: body.event_id,
                    productCode: body.product_code,
                },
                data: { returnedQuantity: { increment: body.quantity } }
            });
        } else if (body.movement_type === 'warehouse_to_branch') {
            // Decrease warehouse stock
            await prisma.warehouseStock.update({
                where: { productCode: body.product_code },
                data: { quantity: { decrement: body.quantity } }
            });

            // Upsert branch stock
            await prisma.branchStock.upsert({
                where: {
                    branchId_productCode: {
                        branchId: body.branch_id,
                        productCode: body.product_code,
                    }
                },
                update: { quantity: { increment: body.quantity } },
                create: {
                    branchId: body.branch_id,
                    productCode: body.product_code,
                    quantity: body.quantity,
                }
            });
        }

        return NextResponse.json({
            id: newMovement.id,
            movement_type: newMovement.movementType,
            product_code: newMovement.productCode,
            product_name: newMovement.product.name,
            quantity: newMovement.quantity,
            created_at: newMovement.createdAt.toISOString(),
        }, { status: 201 });
    } catch (error) {
        console.error('Error creating stock movement:', error);
        return NextResponse.json({ error: 'Failed to create stock movement' }, { status: 400 });
    }
}
