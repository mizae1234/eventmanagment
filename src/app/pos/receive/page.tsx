'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { useDeliveryNotes, useEvent } from '@/lib/hooks/useEvents';
import { useState, Suspense } from 'react';
import { ChevronLeft, CheckCircle } from 'lucide-react';
import Link from 'next/link';
import { formatDate } from '@/lib/utils';
import { getThaiStatus } from '@/lib/api-helpers';

function ReceiveStockContent() {
    const searchParams = useSearchParams();
    const eventId = searchParams.get('eventId');
    const router = useRouter();

    const { event } = useEvent(eventId || '');
    const { notes, isLoading } = useDeliveryNotes(eventId || '');
    const [isSubmitting, setIsSubmitting] = useState(false);

    if (!eventId) return <div className="p-8 text-center text-red-500">ไม่พบรหัสอีเวนท์</div>;

    const handleReceive = async (noteId: string) => {
        if (!confirm('ยืนยันการรับสินค้า?')) return;
        setIsSubmitting(true);
        try {
            await fetch(`/api/delivery-notes/${noteId}`, {
                method: 'PATCH',
                body: JSON.stringify({
                    status: 'delivered',
                    deliveredAt: new Date().toISOString()
                })
            });

            await fetch(`/api/events/${eventId}`, {
                method: 'PATCH',
                body: JSON.stringify({ status: 'delivered' })
            });

            alert('รับสินค้าเรียบร้อย!');
            router.push('/pos');
        } catch (e) {
            alert('เกิดข้อผิดพลาด');
        } finally {
            setIsSubmitting(false);
        }
    };

    const pendingNotes = notes.filter(n => n.status === 'in_transit' || n.status === 'pending');

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div className="flex items-center space-x-4 mb-6">
                <Link href="/pos" className="p-2 hover:bg-slate-100 rounded-full">
                    <ChevronLeft className="w-6 h-6 text-slate-600" />
                </Link>
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">รับสินค้า</h1>
                    <p className="text-slate-500">{event?.name}</p>
                </div>
            </div>

            {isLoading ? <div className="p-8 text-center text-slate-500">กำลังโหลด...</div> : pendingNotes.length === 0 ? (
                <div className="p-10 text-center text-slate-500 border-2 border-dashed border-slate-200 rounded-xl">
                    ไม่มีสินค้ารอรับ
                </div>
            ) : (
                <div className="space-y-4">
                    {pendingNotes.map(note => (
                        <div key={note.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h3 className="font-bold text-slate-800">ใบส่งของ: {note.deliveryNoteNumber}</h3>
                                    <p className="text-sm text-slate-500">ส่งวันที่: {formatDate(note.createdAt)}</p>
                                </div>
                                <span className="bg-orange-100 text-orange-700 px-2 py-1 rounded text-xs font-bold">
                                    {getThaiStatus(note.status)}
                                </span>
                            </div>

                            <div className="bg-slate-50 p-3 rounded-lg text-sm text-slate-600 mb-4 space-y-1">
                                <p>🚚 <strong>บริษัทขนส่ง:</strong> {note.transportProvider || '-'}</p>
                                <p>🔢 <strong>Tracking:</strong> {note.trackingNumber || '-'}</p>
                                <p>👮 <strong>คนขับ:</strong> {note.driverName} ({note.driverPhone})</p>
                            </div>

                            <button
                                onClick={() => handleReceive(note.id)}
                                disabled={isSubmitting}
                                className="w-full bg-green-600 text-white py-3 rounded-lg font-bold hover:bg-green-700 transition shadow-lg shadow-green-100 flex items-center justify-center disabled:opacity-50"
                            >
                                <CheckCircle className="w-5 h-5 mr-2" />
                                ยืนยันรับสินค้า
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default function ReceiveStockPage() {
    return (
        <Suspense fallback={<div className="p-8 text-center text-slate-500">กำลังโหลด...</div>}>
            <ReceiveStockContent />
        </Suspense>
    );
}
