'use client';

import { useEvents } from '@/lib/hooks/useEvents';
import { useRole } from '@/contexts/RoleContext';
import Link from 'next/link';
import { ShoppingBag, ChevronRight, MapPin } from 'lucide-react';

export default function POSDashboard() {
    const { events, isLoading } = useEvents();
    const { role } = useRole();

    // PC/Owner only
    if (!['pc', 'owner', 'coordinator'].includes(role)) {
        return <div className="p-8 text-center text-red-500">ไม่มีสิทธิ์เข้าถึง</div>;
    }

    // Active events only for POS
    const activeEvents = events.filter(e => ['in_transit', 'delivered', 'returned'].includes(e.status));

    return (
        <div className="space-y-4">
            <h1 className="text-xl font-bold text-slate-800 px-1">เลือกอีเวนท์เพื่อขาย</h1>

            {isLoading ? (
                <div className="text-center py-8 text-slate-400">กำลังโหลด...</div>
            ) : activeEvents.length === 0 ? (
                <div className="p-8 text-center text-slate-500 bg-white rounded-xl border border-dashed border-slate-300">
                    ไม่มีอีเวนท์ที่พร้อมขาย
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-3">
                    {activeEvents.map(event => (
                        <Link
                            key={event.id}
                            href={`/pos/sales?eventId=${event.id}`}
                            className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex items-center justify-between active:scale-95 transition-transform touch-manipulation"
                        >
                            <div className="flex items-center space-x-4">
                                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                                    <ShoppingBag className="w-6 h-6" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-800">{event.name}</h3>
                                    <p className="text-xs text-slate-500 flex items-center mt-1">
                                        <MapPin className="w-3 h-3 mr-1" /> {event.location}
                                    </p>
                                </div>
                            </div>
                            <ChevronRight className="w-5 h-5 text-slate-400" />
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}
