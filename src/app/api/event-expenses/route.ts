import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// GET /api/event-expenses - List expenses with optional event_id filter
export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const eventId = searchParams.get('event_id');
    const status = searchParams.get('status');

    try {
        const expenses = await prisma.eventExpense.findMany({
            where: {
                ...(eventId && { eventId }),
                ...(status && { status }),
            },
            include: { event: true },
            orderBy: { createdAt: 'desc' }
        });

        const result = expenses.map(e => ({
            id: e.id,
            event_id: e.eventId,
            event_name: e.event.name,
            category: e.category,
            amount: Number(e.amount),
            description: e.description,
            receipt_url: e.receiptUrl,
            created_by: e.createdBy,
            status: e.status,
            created_at: e.createdAt.toISOString(),
            updated_at: e.updatedAt.toISOString(),
        }));

        return NextResponse.json(result);
    } catch (error) {
        console.error('Error fetching expenses:', error);
        return NextResponse.json({ error: 'Failed to fetch expenses' }, { status: 500 });
    }
}

// POST /api/event-expenses - Create new expense
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        const newExpense = await prisma.eventExpense.create({
            data: {
                eventId: body.event_id,
                category: body.category || 'other',
                amount: body.amount || 0,
                description: body.description || null,
                receiptUrl: body.receipt_url || null,
                createdBy: body.created_by || 'system',
                status: 'draft',
            },
            include: { event: true }
        });

        return NextResponse.json({
            id: newExpense.id,
            event_id: newExpense.eventId,
            event_name: newExpense.event.name,
            category: newExpense.category,
            amount: Number(newExpense.amount),
            description: newExpense.description,
            receipt_url: newExpense.receiptUrl,
            created_by: newExpense.createdBy,
            status: newExpense.status,
            created_at: newExpense.createdAt.toISOString(),
            updated_at: newExpense.updatedAt.toISOString(),
        }, { status: 201 });
    } catch (error) {
        console.error('Error creating expense:', error);
        return NextResponse.json({ error: 'Failed to create expense' }, { status: 400 });
    }
}
