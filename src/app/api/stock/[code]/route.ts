import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// GET /api/stock/[code] - Get single stock item
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ code: string }> }
) {
    const { code } = await params;

    try {
        const stock = await prisma.warehouseStock.findUnique({
            where: { productCode: code },
            include: { product: true }
        });

        if (!stock) {
            return NextResponse.json({ error: 'Stock not found' }, { status: 404 });
        }

        return NextResponse.json({
            product_code: stock.productCode,
            product_name: stock.product.name,
            quantity: stock.quantity,
            reserved_quantity: stock.reservedQuantity,
            available_quantity: stock.quantity - stock.reservedQuantity,
        });
    } catch (error) {
        console.error('Error fetching stock:', error);
        return NextResponse.json({ error: 'Failed to fetch stock' }, { status: 500 });
    }
}

// PATCH /api/stock/[code] - Update stock quantity
export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ code: string }> }
) {
    const { code } = await params;
    const body = await request.json();

    try {
        const stock = await prisma.warehouseStock.update({
            where: { productCode: code },
            data: {
                quantity: body.quantity,
            },
            include: { product: true }
        });

        return NextResponse.json({
            product_code: stock.productCode,
            product_name: stock.product.name,
            quantity: stock.quantity,
        });
    } catch (error) {
        console.error('Error updating stock:', error);
        return NextResponse.json({ error: 'Failed to update stock' }, { status: 400 });
    }
}

// DELETE /api/stock/[code] - Delete stock entry (set quantity to 0)
export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ code: string }> }
) {
    const { code } = await params;

    try {
        await prisma.warehouseStock.delete({
            where: { productCode: code }
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting stock:', error);
        return NextResponse.json({ error: 'Stock not found' }, { status: 404 });
    }
}
