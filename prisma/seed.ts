import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Starting seed...');

    // ========================
    // 1. Products (Master Stock)
    // ========================
    console.log('📦 Seeding products...');

    const products = [
        // === สินค้าขาย (Jeans) ===
        // รุ่น Classic Blue
        { code: 'JN-CB-S-28', name: 'กางเกงยีนส์ Classic Blue ขาสั้น', size: '28', price: 890, category: 'สินค้าขาย' },
        { code: 'JN-CB-S-30', name: 'กางเกงยีนส์ Classic Blue ขาสั้น', size: '30', price: 890, category: 'สินค้าขาย' },
        { code: 'JN-CB-S-32', name: 'กางเกงยีนส์ Classic Blue ขาสั้น', size: '32', price: 890, category: 'สินค้าขาย' },
        { code: 'JN-CB-S-34', name: 'กางเกงยีนส์ Classic Blue ขาสั้น', size: '34', price: 890, category: 'สินค้าขาย' },
        { code: 'JN-CB-L-28', name: 'กางเกงยีนส์ Classic Blue ขายาว', size: '28', price: 1190, category: 'สินค้าขาย' },
        { code: 'JN-CB-L-30', name: 'กางเกงยีนส์ Classic Blue ขายาว', size: '30', price: 1190, category: 'สินค้าขาย' },
        { code: 'JN-CB-L-32', name: 'กางเกงยีนส์ Classic Blue ขายาว', size: '32', price: 1190, category: 'สินค้าขาย' },
        { code: 'JN-CB-L-34', name: 'กางเกงยีนส์ Classic Blue ขายาว', size: '34', price: 1190, category: 'สินค้าขาย' },

        // รุ่น Dark Indigo
        { code: 'JN-DI-S-28', name: 'กางเกงยีนส์ Dark Indigo ขาสั้น', size: '28', price: 990, category: 'สินค้าขาย' },
        { code: 'JN-DI-S-30', name: 'กางเกงยีนส์ Dark Indigo ขาสั้น', size: '30', price: 990, category: 'สินค้าขาย' },
        { code: 'JN-DI-S-32', name: 'กางเกงยีนส์ Dark Indigo ขาสั้น', size: '32', price: 990, category: 'สินค้าขาย' },
        { code: 'JN-DI-L-28', name: 'กางเกงยีนส์ Dark Indigo ขายาว', size: '28', price: 1290, category: 'สินค้าขาย' },
        { code: 'JN-DI-L-30', name: 'กางเกงยีนส์ Dark Indigo ขายาว', size: '30', price: 1290, category: 'สินค้าขาย' },
        { code: 'JN-DI-L-32', name: 'กางเกงยีนส์ Dark Indigo ขายาว', size: '32', price: 1290, category: 'สินค้าขาย' },
        { code: 'JN-DI-L-34', name: 'กางเกงยีนส์ Dark Indigo ขายาว', size: '34', price: 1290, category: 'สินค้าขาย' },

        // รุ่น Slim Fit
        { code: 'JN-SF-L-28', name: 'กางเกงยีนส์ Slim Fit ขายาว', size: '28', price: 1490, category: 'สินค้าขาย' },
        { code: 'JN-SF-L-30', name: 'กางเกงยีนส์ Slim Fit ขายาว', size: '30', price: 1490, category: 'สินค้าขาย' },
        { code: 'JN-SF-L-32', name: 'กางเกงยีนส์ Slim Fit ขายาว', size: '32', price: 1490, category: 'สินค้าขาย' },
        { code: 'JN-SF-L-34', name: 'กางเกงยีนส์ Slim Fit ขายาว', size: '34', price: 1490, category: 'สินค้าขาย' },

        // รุ่น Vintage Wash
        { code: 'JN-VW-L-28', name: 'กางเกงยีนส์ Vintage Wash ขายาว', size: '28', price: 1590, category: 'สินค้าขาย' },
        { code: 'JN-VW-L-30', name: 'กางเกงยีนส์ Vintage Wash ขายาว', size: '30', price: 1590, category: 'สินค้าขาย' },
        { code: 'JN-VW-L-32', name: 'กางเกงยีนส์ Vintage Wash ขายาว', size: '32', price: 1590, category: 'สินค้าขาย' },
        { code: 'JN-VW-L-34', name: 'กางเกงยีนส์ Vintage Wash ขายาว', size: '34', price: 1590, category: 'สินค้าขาย' },

        // === อุปกรณ์ (Equipment) ===
        { code: 'EQ-RACK-01', name: 'ราวแขวนเสื้อพับได้', size: '-', price: 0, category: 'อุปกรณ์' },
        { code: 'EQ-RACK-02', name: 'ราวแขวนเสื้อแบบล้อเลื่อน', size: '-', price: 0, category: 'อุปกรณ์' },
        { code: 'EQ-TABLE-01', name: 'โต๊ะพับ 4x2 ฟุต', size: '-', price: 0, category: 'อุปกรณ์' },
        { code: 'EQ-TABLE-02', name: 'โต๊ะพับ 6x2 ฟุต', size: '-', price: 0, category: 'อุปกรณ์' },
        { code: 'EQ-MIRROR-01', name: 'กระจกเต็มตัว', size: '-', price: 0, category: 'อุปกรณ์' },
        { code: 'EQ-HANGER-50', name: 'ไม้แขวนเสื้อ (แพ็ค 50 ชิ้น)', size: '-', price: 0, category: 'อุปกรณ์' },
        { code: 'EQ-TAG-GUN', name: 'ปืนยิงแท็กราคา', size: '-', price: 0, category: 'อุปกรณ์' },
        { code: 'EQ-CASHBOX', name: 'กล่องเงินสด', size: '-', price: 0, category: 'อุปกรณ์' },
        { code: 'EQ-BANNER-01', name: 'แบนเนอร์ X-Stand', size: '-', price: 0, category: 'อุปกรณ์' },
        { code: 'EQ-LIGHT-LED', name: 'ไฟ LED ตั้งโต๊ะ', size: '-', price: 0, category: 'อุปกรณ์' },
        { code: 'EQ-BAG-S', name: 'ถุง Shopping Bag Size S (แพ็ค 100)', size: 'S', price: 0, category: 'อุปกรณ์' },
        { code: 'EQ-BAG-M', name: 'ถุง Shopping Bag Size M (แพ็ค 100)', size: 'M', price: 0, category: 'อุปกรณ์' },
        { code: 'EQ-BAG-L', name: 'ถุง Shopping Bag Size L (แพ็ค 100)', size: 'L', price: 0, category: 'อุปกรณ์' },
    ];

    for (const product of products) {
        await prisma.product.upsert({
            where: { code: product.code },
            update: product,
            create: product,
        });
    }
    console.log(`  ✅ ${products.length} products seeded`);

    // ========================
    // 2. Warehouse Stock
    // ========================
    console.log('🏭 Seeding warehouse stock...');

    const warehouseStock = [
        // สินค้าขาย - Classic Blue
        { productCode: 'JN-CB-S-28', quantity: 50, reservedQuantity: 0 },
        { productCode: 'JN-CB-S-30', quantity: 80, reservedQuantity: 0 },
        { productCode: 'JN-CB-S-32', quantity: 100, reservedQuantity: 0 },
        { productCode: 'JN-CB-S-34', quantity: 60, reservedQuantity: 0 },
        { productCode: 'JN-CB-L-28', quantity: 45, reservedQuantity: 0 },
        { productCode: 'JN-CB-L-30', quantity: 90, reservedQuantity: 0 },
        { productCode: 'JN-CB-L-32', quantity: 120, reservedQuantity: 0 },
        { productCode: 'JN-CB-L-34', quantity: 70, reservedQuantity: 0 },

        // สินค้าขาย - Dark Indigo
        { productCode: 'JN-DI-S-28', quantity: 40, reservedQuantity: 0 },
        { productCode: 'JN-DI-S-30', quantity: 60, reservedQuantity: 0 },
        { productCode: 'JN-DI-S-32', quantity: 75, reservedQuantity: 0 },
        { productCode: 'JN-DI-L-28', quantity: 35, reservedQuantity: 0 },
        { productCode: 'JN-DI-L-30', quantity: 70, reservedQuantity: 0 },
        { productCode: 'JN-DI-L-32', quantity: 85, reservedQuantity: 0 },
        { productCode: 'JN-DI-L-34', quantity: 50, reservedQuantity: 0 },

        // สินค้าขาย - Slim Fit
        { productCode: 'JN-SF-L-28', quantity: 30, reservedQuantity: 0 },
        { productCode: 'JN-SF-L-30', quantity: 55, reservedQuantity: 0 },
        { productCode: 'JN-SF-L-32', quantity: 65, reservedQuantity: 0 },
        { productCode: 'JN-SF-L-34', quantity: 40, reservedQuantity: 0 },

        // สินค้าขาย - Vintage Wash
        { productCode: 'JN-VW-L-28', quantity: 25, reservedQuantity: 0 },
        { productCode: 'JN-VW-L-30', quantity: 45, reservedQuantity: 0 },
        { productCode: 'JN-VW-L-32', quantity: 55, reservedQuantity: 0 },
        { productCode: 'JN-VW-L-34', quantity: 35, reservedQuantity: 0 },

        // อุปกรณ์
        { productCode: 'EQ-RACK-01', quantity: 10, reservedQuantity: 0 },
        { productCode: 'EQ-RACK-02', quantity: 8, reservedQuantity: 0 },
        { productCode: 'EQ-TABLE-01', quantity: 15, reservedQuantity: 0 },
        { productCode: 'EQ-TABLE-02', quantity: 12, reservedQuantity: 0 },
        { productCode: 'EQ-MIRROR-01', quantity: 20, reservedQuantity: 0 },
        { productCode: 'EQ-HANGER-50', quantity: 30, reservedQuantity: 0 },
        { productCode: 'EQ-TAG-GUN', quantity: 10, reservedQuantity: 0 },
        { productCode: 'EQ-CASHBOX', quantity: 15, reservedQuantity: 0 },
        { productCode: 'EQ-BANNER-01', quantity: 25, reservedQuantity: 0 },
        { productCode: 'EQ-LIGHT-LED', quantity: 40, reservedQuantity: 0 },
        { productCode: 'EQ-BAG-S', quantity: 50, reservedQuantity: 0 },
        { productCode: 'EQ-BAG-M', quantity: 60, reservedQuantity: 0 },
        { productCode: 'EQ-BAG-L', quantity: 40, reservedQuantity: 0 },
    ];

    for (const stock of warehouseStock) {
        await prisma.warehouseStock.upsert({
            where: { productCode: stock.productCode },
            update: stock,
            create: stock,
        });
    }
    console.log(`  ✅ ${warehouseStock.length} warehouse stock records seeded`);

    // ========================
    // 3. Sample Branches
    // ========================
    console.log('🏪 Seeding branches...');

    const branches = [
        { code: 'BR-001', name: 'สาขา เซ็นทรัลลาดพร้าว', location: 'ชั้น 3, เซ็นทรัลลาดพร้าว', phone: '02-123-4567', status: 'active' },
        { code: 'BR-002', name: 'สาขา เมกาบางนา', location: 'ชั้น 2, เมกาบางนา', phone: '02-234-5678', status: 'active' },
        { code: 'BR-003', name: 'สาขา เทอร์มินอล 21', location: 'ชั้น 4, เทอร์มินอล 21 อโศก', phone: '02-345-6789', status: 'active' },
    ];

    for (const branch of branches) {
        await prisma.branch.upsert({
            where: { code: branch.code },
            update: branch,
            create: branch,
        });
    }
    console.log(`  ✅ ${branches.length} branches seeded`);

    // ========================
    // 4. Sample Events
    // ========================
    console.log('📅 Seeding events...');

    const events = [
        {
            code: 'EV-2601-001',
            name: 'งานเซลล์กลางปี @Central Ladprao',
            location: 'ลานหน้า Central Ladprao',
            startDate: new Date('2026-02-01'),
            endDate: new Date('2026-02-07'),
            status: 'approved'
        },
        {
            code: 'EV-2601-002',
            name: 'Pop-up สยามพารากอน',
            location: 'Siam Paragon Zone A',
            startDate: new Date('2026-02-15'),
            endDate: new Date('2026-02-28'),
            status: 'draft'
        },
        {
            code: 'EV-2601-003',
            name: 'งาน Back to School',
            location: 'The Mall บางแค',
            startDate: new Date('2026-03-01'),
            endDate: new Date('2026-03-10'),
            status: 'pending_approval'
        },
    ];

    for (const event of events) {
        await prisma.event.upsert({
            where: { code: event.code },
            update: event,
            create: event,
        });
    }
    console.log(`  ✅ ${events.length} events seeded`);

    // ========================
    // 5. Sample Staff
    // ========================
    console.log('👥 Seeding staff...');

    // Delete existing staff first to allow re-seeding
    await prisma.staff.deleteMany({});

    const staff = [
        { name: 'สมชาย ใจดี', role: 'Supervisor', phone: '081-111-1111', paymentType: 'daily', dailyRate: 800 },
        { name: 'สมหญิง รักงาน', role: 'PC', phone: '082-222-2222', paymentType: 'daily', dailyRate: 500 },
        { name: 'สมศักดิ์ ขยัน', role: 'PC', phone: '083-333-3333', paymentType: 'commission', commissionAmount: 50 },
        { name: 'สมศรี อารมณ์ดี', role: 'PC', phone: '084-444-4444', paymentType: 'daily', dailyRate: 500 },
        { name: 'สมปอง รอบคอบ', role: 'Temp', phone: '085-555-5555', paymentType: 'daily', dailyRate: 400 },
    ];

    await prisma.staff.createMany({
        data: staff,
        skipDuplicates: true,
    });
    console.log(`  ✅ ${staff.length} staff seeded`);

    // ========================
    // 6. Event Stock (for approved event)
    // ========================
    console.log('📦 Seeding event stock...');

    const approvedEvent = await prisma.event.findFirst({
        where: { code: 'EV-2601-001' }
    });

    if (approvedEvent) {
        // Delete existing event stock for this event
        await prisma.eventStock.deleteMany({ where: { eventId: approvedEvent.id } });

        const eventStockData = [
            { eventId: approvedEvent.id, productCode: 'JN-CB-L-30', quantity: 20, soldQuantity: 5 },
            { eventId: approvedEvent.id, productCode: 'JN-CB-L-32', quantity: 25, soldQuantity: 8 },
            { eventId: approvedEvent.id, productCode: 'JN-DI-L-30', quantity: 15, soldQuantity: 3 },
            { eventId: approvedEvent.id, productCode: 'JN-SF-L-30', quantity: 10, soldQuantity: 2 },
            { eventId: approvedEvent.id, productCode: 'EQ-RACK-01', quantity: 2, soldQuantity: 0 },
            { eventId: approvedEvent.id, productCode: 'EQ-TABLE-01', quantity: 3, soldQuantity: 0 },
            { eventId: approvedEvent.id, productCode: 'EQ-MIRROR-01', quantity: 2, soldQuantity: 0 },
        ];

        await prisma.eventStock.createMany({
            data: eventStockData,
            skipDuplicates: true,
        });
        console.log(`  ✅ ${eventStockData.length} event stock records seeded`);
    }

    // ========================
    // 7. Branch Stock (for branches)
    // ========================
    console.log('🏪 Seeding branch stock...');

    const branch1 = await prisma.branch.findFirst({ where: { code: 'BR-001' } });
    const branch2 = await prisma.branch.findFirst({ where: { code: 'BR-002' } });

    if (branch1 && branch2) {
        await prisma.branchStock.deleteMany({ where: { branchId: { in: [branch1.id, branch2.id] } } });

        const branchStockData = [
            // Branch 1 stock
            { branchId: branch1.id, productCode: 'JN-CB-L-28', quantity: 10 },
            { branchId: branch1.id, productCode: 'JN-CB-L-30', quantity: 15 },
            { branchId: branch1.id, productCode: 'JN-CB-L-32', quantity: 12 },
            { branchId: branch1.id, productCode: 'JN-DI-L-30', quantity: 8 },
            // Branch 2 stock
            { branchId: branch2.id, productCode: 'JN-SF-L-30', quantity: 10 },
            { branchId: branch2.id, productCode: 'JN-SF-L-32', quantity: 8 },
            { branchId: branch2.id, productCode: 'JN-VW-L-30', quantity: 6 },
        ];

        await prisma.branchStock.createMany({
            data: branchStockData,
            skipDuplicates: true,
        });
        console.log(`  ✅ ${branchStockData.length} branch stock records seeded`);
    }

    console.log('\n✨ Seed completed successfully!');
}

main()
    .catch((e) => {
        console.error('❌ Seed failed:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
