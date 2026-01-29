import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { Branch } from '@/lib/types';

// Helper function to generate branch code (e.g., BR-001, BR-002)
async function generateBranchCode(): Promise<string> {
    const lastBranch = await prisma.branch.findFirst({
        orderBy: { createdAt: 'desc' },
        select: { code: true }
    });

    let nextNum = 1;
    if (lastBranch?.code) {
        const match = lastBranch.code.match(/BR-(\d+)/);
        if (match) {
            nextNum = parseInt(match[1], 10) + 1;
        }
    }

    return `BR-${String(nextNum).padStart(3, '0')}`;
}

export async function GET() {
    try {
        const branches = await prisma.branch.findMany({
            orderBy: { createdAt: 'desc' }
        });

        const data: Branch[] = branches.map((b) => ({
            id: b.id,
            code: b.code,
            name: b.name,
            location: b.location,
            managerName: b.managerName || undefined,
            managerId: b.managerId || undefined,
            phone: b.phone || undefined,
            status: b.status as Branch['status'],
            createdAt: b.createdAt.toISOString(),
            updatedAt: b.updatedAt.toISOString()
        }));

        return NextResponse.json(data);
    } catch (error) {
        console.error('Error fetching branches:', error);
        return NextResponse.json({ error: 'Failed to fetch branches' }, { status: 500 });
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        if (!body.name || !body.location) {
            return NextResponse.json(
                { error: 'Name and location are required' },
                { status: 400 }
            );
        }

        // Auto-generate code if not provided
        const code = body.code || await generateBranchCode();

        const newBranch = await prisma.branch.create({
            data: {
                code,
                name: body.name,
                location: body.location,
                managerName: body.managerName,
                phone: body.phone,
                status: body.status || 'active',
            }
        });

        const response: Branch = {
            id: newBranch.id,
            code: newBranch.code,
            name: newBranch.name,
            location: newBranch.location,
            managerName: newBranch.managerName || undefined,
            phone: newBranch.phone || undefined,
            status: newBranch.status as Branch['status'],
            createdAt: newBranch.createdAt.toISOString(),
            updatedAt: newBranch.updatedAt.toISOString()
        };

        return NextResponse.json(response, { status: 201 });
    } catch (error) {
        console.error('Error creating branch:', error);
        return NextResponse.json({ error: 'Failed to create branch' }, { status: 500 });
    }
}
