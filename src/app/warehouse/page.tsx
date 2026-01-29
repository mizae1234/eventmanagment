'use client';

import { useEvents } from '@/lib/hooks/useEvents';
import { useRole } from '@/contexts/RoleContext';
import Link from 'next/link';
import { Package, Truck, Warehouse } from 'lucide-react';
import { formatDate } from '@/lib/utils';

export default function WarehouseDashboard() {
    const { events, isLoading } = useEvents();
    const { role } = useRole();

    if (role !== 'warehouse' && role !== 'owner') {
        return <div className="p-8 text-center text-red-500">ไม่มีสิทธิ์เข้าถึง</div>;
    }

    // Tasks: Approved events need packing, Packed events need delivery
    const toPack = events.filter(e => e.status === 'approved');
    const toDeliver = events.filter(e => e.status === 'packed');

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                    <Warehouse className="w-7 h-7 text-blue-600" />
                    หน้าแรกคลังสินค้า
                </h1>
                <p className="text-slate-500 text-sm">จัดการการแพ็คและจัดส่งสินค้า</p>
            </div>

            {/* To Pack Section */}
            <section>
                <div className="flex items-center gap-2 mb-4">
                    <div className="bg-purple-100 p-2 rounded-lg text-purple-600">
                        <Package className="w-5 h-5" />
                    </div>
                    <h2 className="text-lg font-semibold text-slate-800">รอแพ็คสินค้า ({toPack.length})</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {toPack.map(event => (
                        <div key={event.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col">
                            <h3 className="font-bold text-slate-800 mb-1">{event.name}</h3>
                            <p className="text-sm text-slate-500 mb-3">{event.location}</p>
                            <div className="mt-auto pt-3 border-t border-slate-100 flex justify-between items-center">
                                <span className="text-xs text-slate-400">เริ่ม: {formatDate(event.startDate)}</span>
                                <Link href={`/warehouse/packing?eventId=${event.id}`} className="text-sm font-medium text-blue-600 hover:text-blue-700">
                                    เริ่มแพ็ค →
                                </Link>
                            </div>
                        </div>
                    ))}
                    {toPack.length === 0 && <p className="text-slate-400 text-sm italic">ไม่มีอีเวนท์ที่รอแพ็ค</p>}
                </div>
            </section>

            {/* To Deliver Section */}
            <section>
                <div className="flex items-center gap-2 mb-4">
                    <div className="bg-orange-100 p-2 rounded-lg text-orange-600">
                        <Truck className="w-5 h-5" />
                    </div>
                    <h2 className="text-lg font-semibold text-slate-800">รอจัดส่ง ({toDeliver.length})</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {toDeliver.map(event => (
                        <div key={event.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col">
                            <h3 className="font-bold text-slate-800 mb-1">{event.name}</h3>
                            <p className="text-sm text-slate-500 mb-3">{event.location}</p>
                            <div className="mt-auto pt-3 border-t border-slate-100 flex justify-between items-center">
                                <span className="text-xs text-slate-400">เริ่ม: {formatDate(event.startDate)}</span>
                                <Link href={`/warehouse/delivery?eventId=${event.id}`} className="text-sm font-medium text-blue-600 hover:text-blue-700">
                                    สร้างใบส่งของ →
                                </Link>
                            </div>
                        </div>
                    ))}
                    {toDeliver.length === 0 && <p className="text-slate-400 text-sm italic">ไม่มีอีเวนท์ที่รอจัดส่ง</p>}
                </div>
            </section>
        </div>
    );
}
