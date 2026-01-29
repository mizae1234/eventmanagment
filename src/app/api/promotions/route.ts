
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// GET /api/promotions - List all promotions
export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');

    try {
        const where: any = {};
        if (status === 'active') {
            where.isActive = true;
            // Optional: also check dates?
            // where.startDate = { lte: new Date() };
            // where.endDate = { gte: new Date() };
        }

        const promotions = await prisma.promotion.findMany({
            where,
            orderBy: { createdAt: 'desc' }
        });

        return NextResponse.json(promotions);
    } catch (error) {
        console.error('Error fetching promotions:', error);
        return NextResponse.json({ error: 'Failed to fetch promotions' }, { status: 500 });
    }
}

// POST /api/promotions - Create new promotion
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        // Basic validation
        if (!body.code || !body.name || !body.type || !body.startDate || !body.config) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        const promotion = await prisma.promotion.create({
            data: {
                code: body.code,
                name: body.name,
                description: body.description,
                type: body.type, // 'buy_x_get_y' | 'spend_x_get_y'
                startDate: new Date(body.startDate),
                endDate: body.endDate ? new Date(body.endDate) : null,
                isActive: body.isActive !== undefined ? body.isActive : true,
                config: body.config,
            }
        });

        return NextResponse.json(promotion, { status: 201 });
    } catch (error) {
        console.error('Error creating promotion:', error);
        // Check for unique constraint on code
        if ((error as any).code === 'P2002') {
            return NextResponse.json({ error: 'Promotion code already exists' }, { status: 409 });
        }
        return NextResponse.json({ error: 'Failed to create promotion' }, { status: 500 });
    }
}
