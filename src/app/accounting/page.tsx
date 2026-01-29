'use client';

import { useEvents } from '@/lib/hooks/useEvents';
import { useRole } from '@/contexts/RoleContext';
import { cn, formatCurrency } from '@/lib/utils';
import { Download, FileText, Calculator } from 'lucide-react';
import { getThaiStatus } from '@/lib/api-helpers';

export default function AccountingPage() {
    const { events, isLoading } = useEvents();
    const { role } = useRole();

    if (!['accounting', 'owner'].includes(role)) {
        return <div className="p-8 text-center text-red-500">ไม่มีสิทธิ์เข้าถึง</div>;
    }

    // Mock calculation of sales totals (in real app, fetch from /sales/summary)
    // Here we just mock random sales figures for demo purposes if 0
    const getMockTotalSales = (eventId: string) => {
        // Deterministic mock based on event ID char codes
        const seed = eventId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
        return (seed * 1000) % 50000;
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                        <Calculator className="w-7 h-7 text-blue-600" />
                        บัญชีและรายงาน
                    </h1>
                    <p className="text-slate-500 text-sm">สรุปยอดขายและรายได้จากอีเวนท์</p>
                </div>
                <button className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 font-medium">
                    <Download className="w-5 h-5" />
                    ส่งออกทั้งหมด
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                    {isLoading ? (
                        <div className="p-8 text-center text-slate-500">กำลังโหลด...</div>
                    ) : (
                        <table className="w-full text-left">
                            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 text-sm">
                                <tr>
                                    <th className="px-6 py-3 font-medium">ชื่ออีเวนท์</th>
                                    <th className="px-6 py-3 font-medium">สถานที่</th>
                                    <th className="px-6 py-3 font-medium">สถานะ</th>
                                    <th className="px-6 py-3 font-medium text-right">ยอดขายรวม</th>
                                    <th className="px-6 py-3 font-medium text-center">รายละเอียด</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {events.map(event => {
                                    const total = getMockTotalSales(event.id);
                                    return (
                                        <tr key={event.id} className="hover:bg-slate-50">
                                            <td className="px-6 py-3 font-medium text-slate-800">{event.name}</td>
                                            <td className="px-6 py-3 text-slate-600">{event.location}</td>
                                            <td className="px-6 py-3">
                                                <span className={cn("px-2 py-1 rounded-full text-xs font-semibold capitalize bg-slate-100 text-slate-600")}>
                                                    {getThaiStatus(event.status)}
                                                </span>
                                            </td>
                                            <td className="px-6 py-3 text-right font-bold text-slate-800">
                                                {formatCurrency(total)}
                                            </td>
                                            <td className="px-6 py-3 text-center">
                                                <button className="text-slate-400 hover:text-blue-600">
                                                    <FileText className="w-5 h-5 mx-auto" />
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
}
