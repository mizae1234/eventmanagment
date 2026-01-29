'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { useStockRequests, useEvent } from '@/lib/hooks/useEvents';
import { useState, Suspense } from 'react';
import { ChevronLeft, Truck } from 'lucide-react';
import Link from 'next/link';

function CreateDeliveryNoteContent() {
    const searchParams = useSearchParams();
    const eventId = searchParams.get('eventId');
    const router = useRouter();

    const { event } = useEvent(eventId || '');
    const { requests } = useStockRequests(eventId || '');

    const [formData, setFormData] = useState({
        transportProvider: '',
        vehiclePlate: '',
        driverName: '',
        driverPhone: '',
        trackingNumber: ''
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    if (!eventId) return <div className="p-8 text-center text-red-500">ไม่พบ Event ID</div>;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            // Create Delivery Note
            await fetch('/api/delivery-notes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    eventId,
                    stockRequestId: requests[0]?.id || 'unknown',
                    deliveryNoteNumber: `DN-${Date.now()}`,
                    preparedBy: 'warehouse',
                    ...formData
                })
            });

            // Update Event Status to 'in_transit'
            await fetch(`/api/events/${eventId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: 'in_transit' })
            });

            alert('สร้างใบส่งของเรียบร้อย!');
            router.push('/warehouse');
        } catch (e) {
            alert('เกิดข้อผิดพลาด');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div className="flex items-center space-x-4 mb-6">
                <Link href="/warehouse" className="p-2 hover:bg-slate-100 rounded-full">
                    <ChevronLeft className="w-6 h-6 text-slate-600" />
                </Link>
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">สร้างใบส่งของ</h1>
                    <p className="text-slate-500">{event?.name} - {event?.location}</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">ผู้ให้บริการขนส่ง</label>
                        <input
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none"
                            placeholder="เช่น Kerry, Flash, รถบริษัท"
                            value={formData.transportProvider}
                            onChange={e => setFormData({ ...formData, transportProvider: e.target.value })}
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">ทะเบียนรถ</label>
                        <input
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none"
                            placeholder="เช่น 1กก-9999"
                            value={formData.vehiclePlate}
                            onChange={e => setFormData({ ...formData, vehiclePlate: e.target.value })}
                            required
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">ชื่อคนขับ</label>
                        <input
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none"
                            placeholder="ชื่อคนขับรถ"
                            value={formData.driverName}
                            onChange={e => setFormData({ ...formData, driverName: e.target.value })}
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">เบอร์โทรคนขับ</label>
                        <input
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none"
                            placeholder="08x-xxx-xxxx"
                            value={formData.driverPhone}
                            onChange={e => setFormData({ ...formData, driverPhone: e.target.value })}
                            required
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">เลข Tracking (ถ้ามี)</label>
                    <input
                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none"
                        placeholder="หมายเลข Tracking"
                        value={formData.trackingNumber}
                        onChange={e => setFormData({ ...formData, trackingNumber: e.target.value })}
                    />
                </div>

                <div className="pt-4 flex justify-end">
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition font-medium flex items-center shadow-lg shadow-orange-200"
                    >
                        <Truck className="w-5 h-5 mr-2" />
                        {isSubmitting ? 'กำลังบันทึก...' : 'สร้างใบส่งของและจัดส่ง'}
                    </button>
                </div>
            </form>
        </div>
    );
}

export default function CreateDeliveryNotePage() {
    return (
        <Suspense fallback={<div className="p-8 text-center text-slate-500">กำลังโหลด...</div>}>
            <CreateDeliveryNoteContent />
        </Suspense>
    );
}
