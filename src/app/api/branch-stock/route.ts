import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// GET /api/branch-stock - Get branch stock levels
export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const branchId = searchParams.get('branchId') || searchParams.get('branch_id');

    try {
        const stock = await prisma.branchStock.findMany({
            where: branchId ? { branchId } : {},
            include: {
                product: true,
                branch: true,
            },
            orderBy: { product: { code: 'asc' } }
        });

        const result = stock.map(s => ({
            id: s.id,
            branchId: s.branchId,
            branchName: s.branch.name,
            productCode: s.productCode,
            productName: s.product.name,
            size: s.product.size || '-',
            category: s.product.category,
            quantity: s.quantity,
            lastUpdated: s.lastUpdated.toISOString(),
        }));

        return NextResponse.json(result);
    } catch (error) {
        console.error('Error fetching branch stock:', error);
        return NextResponse.json({ error: 'Failed to fetch branch stock' }, { status: 500 });
    }
}
