import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// GET /api/event-expenses/[id] - Get single expense
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;

    try {
        const expense = await prisma.eventExpense.findUnique({
            where: { id },
            include: { event: true }
        });

        if (!expense) {
            return NextResponse.json({ error: 'Expense not found' }, { status: 404 });
        }

        return NextResponse.json({
            id: expense.id,
            event_id: expense.eventId,
            event_name: expense.event.name,
            category: expense.category,
            amount: Number(expense.amount),
            description: expense.description,
            receipt_url: expense.receiptUrl,
            created_by: expense.createdBy,
            status: expense.status,
            created_at: expense.createdAt.toISOString(),
            updated_at: expense.updatedAt.toISOString(),
        });
    } catch (error) {
        console.error('Error fetching expense:', error);
        return NextResponse.json({ error: 'Failed to fetch expense' }, { status: 500 });
    }
}

// PATCH /api/event-expenses/[id] - Update expense
export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const body = await request.json();

        const updated = await prisma.eventExpense.update({
            where: { id },
            data: {
                ...(body.category !== undefined && { category: body.category }),
                ...(body.amount !== undefined && { amount: body.amount }),
                ...(body.description !== undefined && { description: body.description }),
                ...(body.receipt_url !== undefined && { receiptUrl: body.receipt_url }),
                ...(body.status !== undefined && { status: body.status }),
            },
            include: { event: true }
        });

        return NextResponse.json({
            id: updated.id,
            event_id: updated.eventId,
            event_name: updated.event.name,
            category: updated.category,
            amount: Number(updated.amount),
            description: updated.description,
            receipt_url: updated.receiptUrl,
            created_by: updated.createdBy,
            status: updated.status,
            created_at: updated.createdAt.toISOString(),
            updated_at: updated.updatedAt.toISOString(),
        });
    } catch (error) {
        console.error('Error updating expense:', error);
        return NextResponse.json({ error: 'Failed to update expense' }, { status: 400 });
    }
}

// DELETE /api/event-expenses/[id] - Soft delete (set status to rejected)
export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;

    try {
        await prisma.eventExpense.update({
            where: { id },
            data: { status: 'rejected' }
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting expense:', error);
        return NextResponse.json({ error: 'Expense not found' }, { status: 404 });
    }
}
