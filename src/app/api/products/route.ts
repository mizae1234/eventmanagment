import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// GET /api/products - List all products
export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');

    try {
        const products = await prisma.product.findMany({
            where: category ? { category } : {},
            orderBy: { code: 'asc' }
        });

        const result = products.map(p => ({
            code: p.code,
            name: p.name,
            category: p.category,
            size: p.size,
            price: Number(p.price),
            status: p.status,
            createdAt: p.createdAt.toISOString(),
        }));

        return NextResponse.json(result);
    } catch (error) {
        console.error('Error fetching products:', error);
        return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 });
    }
}

// POST /api/products - Create new product
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        const newProduct = await prisma.product.create({
            data: {
                code: body.code,
                name: body.name,
                category: body.category || 'สินค้าขาย',
                size: body.size || null,
                price: body.price || 0,
            }
        });

        return NextResponse.json({
            code: newProduct.code,
            name: newProduct.name,
            category: newProduct.category,
            price: Number(newProduct.price),
        }, { status: 201 });
    } catch (error) {
        console.error('Error creating product:', error);
        return NextResponse.json({ error: 'Failed to create product' }, { status: 400 });
    }
}
