import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// GET /api/staff/[id] - Get single staff
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;

    try {
        const member = await prisma.staff.findUnique({
            where: { id }
        });

        if (!member) {
            return NextResponse.json({ error: 'Staff not found' }, { status: 404 });
        }

        return NextResponse.json({
            id: member.id,
            name: member.name,
            role: member.role,
            phone: member.phone,
            payment_type: member.paymentType,
            daily_rate: member.dailyRate ? Number(member.dailyRate) : undefined,
            commission_amount: member.commissionAmount ? Number(member.commissionAmount) : undefined,
            created_at: member.createdAt.toISOString(),
            status: member.status,
        });
    } catch (error) {
        console.error('Error fetching staff:', error);
        return NextResponse.json({ error: 'Failed to fetch staff' }, { status: 500 });
    }
}

// PATCH /api/staff/[id] - Update staff
export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const body = await request.json();

        const updated = await prisma.staff.update({
            where: { id },
            data: {
                ...(body.name !== undefined && { name: body.name }),
                ...(body.role !== undefined && { role: body.role }),
                ...(body.phone !== undefined && { phone: body.phone }),
                ...(body.payment_type !== undefined && { paymentType: body.payment_type }),
                ...(body.daily_rate !== undefined && { dailyRate: body.daily_rate }),
                ...(body.commission_amount !== undefined && { commissionAmount: body.commission_amount }),
                ...(body.status !== undefined && { status: body.status }),
            }
        });

        return NextResponse.json({
            id: updated.id,
            name: updated.name,
            role: updated.role,
            phone: updated.phone,
            payment_type: updated.paymentType,
            daily_rate: updated.dailyRate ? Number(updated.dailyRate) : undefined,
            commission_amount: updated.commissionAmount ? Number(updated.commissionAmount) : undefined,
            created_at: updated.createdAt.toISOString(),
            status: updated.status,
        });
    } catch (error) {
        console.error('Error updating staff:', error);
        return NextResponse.json({ error: 'Failed to update staff' }, { status: 400 });
    }
}

// DELETE /api/staff/[id] - Soft delete (set status to inactive)
export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;

    try {
        await prisma.staff.update({
            where: { id },
            data: { status: 'inactive' }
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting staff:', error);
        return NextResponse.json({ error: 'Staff not found' }, { status: 404 });
    }
}
