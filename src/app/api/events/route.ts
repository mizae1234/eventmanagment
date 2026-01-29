import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { Event } from '@/lib/types';

// Helper function to generate event code (e.g., EV-2401-001)
async function generateEventCode(): Promise<string> {
    const now = new Date();
    const yearMonth = `${now.getFullYear().toString().slice(-2)}${String(now.getMonth() + 1).padStart(2, '0')}`;

    // Find latest event with the same year/month prefix
    const lastEvent = await prisma.event.findFirst({
        where: {
            code: {
                startsWith: `EV-${yearMonth}`
            }
        },
        orderBy: { code: 'desc' },
        select: { code: true }
    });

    let nextNum = 1;
    if (lastEvent?.code) {
        const match = lastEvent.code.match(/EV-\d{4}-(\d+)/);
        if (match) {
            nextNum = parseInt(match[1], 10) + 1;
        }
    }

    return `EV-${yearMonth}-${String(nextNum).padStart(3, '0')}`;
}

export async function GET() {
    try {
        const events = await prisma.event.findMany({
            orderBy: { startDate: 'desc' }
        });

        const data: Event[] = events.map((e) => ({
            id: e.id,
            code: e.code,
            name: e.name,
            location: e.location,
            startDate: e.startDate.toISOString().split('T')[0],
            endDate: e.endDate.toISOString().split('T')[0],
            status: e.status as Event['status'],
            createdAt: e.createdAt.toISOString(),
            updatedAt: e.updatedAt.toISOString(),
            createdBy: e.createdBy || 'system',
            responsiblePersonId: e.responsiblePersonId || undefined,
            responsiblePersonName: e.responsiblePersonName || undefined
        }));

        return NextResponse.json(data);
    } catch (error) {
        console.error('Error fetching events:', error);
        return NextResponse.json({ error: 'Failed to fetch events' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();

        if (!body.name || !body.location || !body.startDate || !body.endDate) {
            return NextResponse.json(
                { error: 'Name, location, startDate, and endDate are required' },
                { status: 400 }
            );
        }

        // Auto-generate code if not provided
        const code = body.code || await generateEventCode();

        const newEvent = await prisma.event.create({
            data: {
                code,
                name: body.name,
                location: body.location,
                startDate: new Date(body.startDate),
                endDate: new Date(body.endDate),
                status: body.status || 'draft',
                createdBy: body.createdBy || null,
                responsiblePersonId: body.responsiblePersonId || null,
                responsiblePersonName: body.responsiblePersonName || null
            }
        });

        // If items provided, create a Stock Request automatically
        if (body.items && Array.isArray(body.items) && body.items.length > 0) {
            await prisma.stockRequest.create({
                data: {
                    eventId: newEvent.id,
                    status: 'pending',
                    items: {
                        create: body.items.map((item: { productCode: string; productName: string; size: string; quantity: number }) => ({
                            productCode: item.productCode,
                            productName: item.productName,
                            size: item.size,
                            quantity: item.quantity
                        }))
                    }
                }
            });
        }

        const response: Event = {
            id: newEvent.id,
            code: newEvent.code,
            name: newEvent.name,
            location: newEvent.location,
            startDate: newEvent.startDate.toISOString().split('T')[0],
            endDate: newEvent.endDate.toISOString().split('T')[0],
            status: newEvent.status as Event['status'],
            createdAt: newEvent.createdAt.toISOString(),
            updatedAt: newEvent.updatedAt.toISOString(),
            createdBy: newEvent.createdBy || 'system',
            responsiblePersonId: newEvent.responsiblePersonId || undefined,
            responsiblePersonName: newEvent.responsiblePersonName || undefined
        };

        return NextResponse.json(response, { status: 201 });
    } catch (error) {
        console.error('Error creating event:', error);
        return NextResponse.json({ error: 'Failed to create event' }, { status: 500 });
    }
}
