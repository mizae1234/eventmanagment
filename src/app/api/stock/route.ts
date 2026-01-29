import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// GET /api/stock - Get stock levels
// Query params: event_id (optional) - if provided, returns event stock
export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const eventId = searchParams.get('event_id');
    const category = searchParams.get('category');

    try {
        if (eventId) {
            // Return event-specific stock
            const eventStockData = await prisma.eventStock.findMany({
                where: { eventId },
                include: { product: true }
            });

            const enriched = eventStockData.map(stock => ({
                id: stock.id,
                event_id: stock.eventId,
                product_code: stock.productCode,
                product_name: stock.product.name,
                size: stock.product.size || '-',
                price: Number(stock.product.price),
                category: stock.product.category,
                quantity: stock.quantity,
                sold_quantity: stock.soldQuantity,
                returned_quantity: stock.returnedQuantity,
                available_quantity: stock.quantity - stock.soldQuantity - stock.returnedQuantity,
            }));

            return NextResponse.json(enriched);
        }

        // Return warehouse stock
        const whereClause = category ? { product: { category } } : {};
        const warehouseStockData = await prisma.warehouseStock.findMany({
            where: whereClause,
            include: { product: true },
            orderBy: { product: { code: 'asc' } }
        });

        const enriched = warehouseStockData.map(stock => ({
            product_code: stock.productCode,
            product_name: stock.product.name,
            size: stock.product.size || '-',
            price: Number(stock.product.price),
            category: stock.product.category,
            quantity: stock.quantity,
            reserved_quantity: stock.reservedQuantity,
            available_quantity: stock.quantity - stock.reservedQuantity,
        }));

        return NextResponse.json(enriched);
    } catch (error) {
        console.error('Error fetching stock:', error);
        return NextResponse.json({ error: 'Failed to fetch stock' }, { status: 500 });
    }
}

// POST /api/stock - Add or update warehouse stock
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        const stock = await prisma.warehouseStock.upsert({
            where: { productCode: body.product_code },
            update: {
                quantity: { increment: body.quantity },
            },
            create: {
                productCode: body.product_code,
                quantity: body.quantity,
                reservedQuantity: 0,
            },
            include: { product: true }
        });

        return NextResponse.json({
            product_code: stock.productCode,
            product_name: stock.product.name,
            quantity: stock.quantity,
        }, { status: 201 });
    } catch (error) {
        console.error('Error adding stock:', error);
        return NextResponse.json({ error: 'Failed to add stock' }, { status: 400 });
    }
}
