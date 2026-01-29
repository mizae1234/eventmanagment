import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// GET /api/branch-stock-requests - List branch stock requests
export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const branchId = searchParams.get('branchId') || searchParams.get('branch_id');

    try {
        const requests = await prisma.branchStockRequest.findMany({
            where: branchId ? { branchId } : {},
            include: {
                branch: true,
                items: {
                    include: { product: true }
                }
            },
            orderBy: { createdAt: 'desc' }
        });

        const result = requests.map(r => ({
            id: r.id,
            branchId: r.branchId,
            branchName: r.branch.name,
            branchCode: r.branch.code,
            status: r.status,
            notes: r.notes,
            createdAt: r.createdAt.toISOString(),
            requestDate: r.requestDate.toISOString(),
            approvedAt: r.approvedAt?.toISOString(),
            approvedBy: r.approvedBy,
            rejectedAt: r.rejectedAt?.toISOString(),
            rejectedBy: r.rejectedBy,
            items: r.items.map(item => ({
                productCode: item.productCode,
                productName: item.productName || item.product.name,
                size: item.size || item.product.size || '-',
                quantity: item.quantity,
            })),
        }));

        return NextResponse.json(result);
    } catch (error) {
        console.error('Error fetching branch stock requests:', error);
        return NextResponse.json({ error: 'Failed to fetch branch stock requests' }, { status: 500 });
    }
}

// POST /api/branch-stock-requests - Create branch stock request
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        const newRequest = await prisma.branchStockRequest.create({
            data: {
                branchId: body.branchId,
                status: 'pending',
                notes: body.notes || null,
                items: {
                    create: body.items?.map((item: { productCode: string; productName?: string; size?: string; quantity: number }) => ({
                        productCode: item.productCode,
                        productName: item.productName,
                        size: item.size,
                        quantity: item.quantity,
                    })) || []
                }
            },
            include: {
                branch: true,
                items: { include: { product: true } }
            }
        });

        return NextResponse.json({
            id: newRequest.id,
            branchId: newRequest.branchId,
            branchName: newRequest.branch.name,
            status: newRequest.status,
            createdAt: newRequest.createdAt.toISOString(),
            items: newRequest.items.map(item => ({
                productCode: item.productCode,
                productName: item.productName || item.product.name,
                quantity: item.quantity,
            })),
        }, { status: 201 });
    } catch (error) {
        console.error('Error creating branch stock request:', error);
        return NextResponse.json({ error: 'Failed to create branch stock request' }, { status: 500 });
    }
}
