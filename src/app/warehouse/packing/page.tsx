'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { useStockRequests, useEvent } from '@/lib/hooks/useEvents';
import { useState, Suspense } from 'react';
import { ChevronLeft, Package } from 'lucide-react';
import Link from 'next/link';

function PackingContent() {
    const searchParams = useSearchParams();
    const eventId = searchParams.get('eventId');
    const router = useRouter();

    const { event } = useEvent(eventId || '');
    const { requests, isLoading } = useStockRequests(eventId || '');
    const [isSubmitting, setIsSubmitting] = useState(false);

    if (!eventId) return <div className="p-8 text-center text-red-500">ไม่พบ Event ID</div>;
    if (isLoading) return <div className="p-8 text-center text-slate-500">กำลังโหลด...</div>;

    const handleCompletePacking = async () => {
        if (!confirm('ยืนยันการแพ็คสินค้าเสร็จสิ้น?')) return;
        setIsSubmitting(true);
        try {
            await fetch(`/api/events/${eventId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: 'packed' })
            });
            alert('บันทึกเรียบร้อย!');
            router.push('/warehouse');
        } catch (e) {
            alert('เกิดข้อผิดพลาด');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            <div className="flex items-center space-x-4 mb-6">
                <Link href="/warehouse" className="p-2 hover:bg-slate-100 rounded-full">
                    <ChevronLeft className="w-6 h-6 text-slate-600" />
                </Link>
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">รายการแพ็คสินค้า</h1>
                    <p className="text-slate-500">{event?.name} - {event?.location}</p>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                            <th className="px-6 py-3 font-medium text-slate-600">สินค้า</th>
                            <th className="px-6 py-3 font-medium text-slate-600">Size</th>
                            <th className="px-6 py-3 font-medium text-slate-600 text-right">จำนวน</th>
                            <th className="px-6 py-3 font-medium text-slate-600 text-center">ตรวจสอบ</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {requests.flatMap(req => req.items).map((item, idx) => (
                            <tr key={`${item.productCode}-${idx}`} className="hover:bg-slate-50">
                                <td className="px-6 py-3 font-medium text-slate-800">
                                    {item.productName}
                                    <div className="text-xs text-slate-400">{item.productCode}</div>
                                </td>
                                <td className="px-6 py-3 text-slate-600">{item.size}</td>
                                <td className="px-6 py-3 text-slate-800 font-bold text-right">{item.quantity}</td>
                                <td className="px-6 py-3 text-center">
                                    <input type="checkbox" className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500" />
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="flex justify-end">
                <button
                    onClick={handleCompletePacking}
                    disabled={isSubmitting}
                    className="flex items-center bg-purple-600 text-white px-6 py-3 rounded-xl hover:bg-purple-700 font-bold shadow-lg shadow-purple-200 transition-all disabled:opacity-50"
                >
                    <Package className="w-5 h-5 mr-2" />
                    {isSubmitting ? 'กำลังบันทึก...' : 'ยืนยันแพ็คเสร็จ'}
                </button>
            </div>
        </div>
    );
}

export default function PackingPage() {
    return (
        <Suspense fallback={<div className="p-8 text-center text-slate-500">กำลังโหลด...</div>}>
            <PackingContent />
        </Suspense>
    );
}
