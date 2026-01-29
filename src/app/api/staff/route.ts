import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// GET /api/staff - List all staff
export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const roleFilter = searchParams.get('role');
    const statusFilter = searchParams.get('status');

    try {
        const staffData = await prisma.staff.findMany({
            where: {
                ...(roleFilter && { role: roleFilter }),
                ...(statusFilter && { status: statusFilter }),
            },
            orderBy: { name: 'asc' }
        });

        const result = staffData.map(s => ({
            id: s.id,
            name: s.name,
            role: s.role,
            phone: s.phone,
            payment_type: s.paymentType,
            daily_rate: s.dailyRate ? Number(s.dailyRate) : undefined,
            commission_amount: s.commissionAmount ? Number(s.commissionAmount) : undefined,
            created_at: s.createdAt.toISOString(),
            status: s.status,
        }));

        return NextResponse.json(result);
    } catch (error) {
        console.error('Error fetching staff:', error);
        return NextResponse.json({ error: 'Failed to fetch staff' }, { status: 500 });
    }
}

// POST /api/staff - Create new staff
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        const newStaff = await prisma.staff.create({
            data: {
                name: body.name,
                role: body.role || 'PC',
                phone: body.phone || null,
                paymentType: body.payment_type || 'daily',
                dailyRate: body.daily_rate || null,
                commissionAmount: body.commission_amount || null,
                status: 'active',
            }
        });

        return NextResponse.json({
            id: newStaff.id,
            name: newStaff.name,
            role: newStaff.role,
            phone: newStaff.phone,
            payment_type: newStaff.paymentType,
            daily_rate: newStaff.dailyRate ? Number(newStaff.dailyRate) : undefined,
            commission_amount: newStaff.commissionAmount ? Number(newStaff.commissionAmount) : undefined,
            created_at: newStaff.createdAt.toISOString(),
            status: newStaff.status,
        }, { status: 201 });
    } catch (error) {
        console.error('Error creating staff:', error);
        return NextResponse.json({ error: 'Failed to create staff' }, { status: 400 });
    }
}
