'use client';

import { useEvent, useStockRequests, useDeliveryNotes } from '@/lib/hooks/useEvents';
import { useRole } from '@/contexts/RoleContext';
import { useParams } from 'next/navigation';
import { ChevronLeft, Package, Truck, CheckCircle, ShoppingBag, ArrowLeftRight, User, AlertTriangle } from 'lucide-react';
import Link from 'next/link';
import { cn, formatDate } from '@/lib/utils';
import { getStatusColor, getThaiStatus } from '@/lib/api-helpers';
import EventTimeline from '@/components/EventTimeline';
import { useState, useEffect } from 'react';
import { MOCK_PRODUCTS } from '@/lib/constants';

export default function EventDetailPage() {
    const { id } = useParams<{ id: string }>();
    const { event, isLoading: eventLoading, isError, mutate: mutateEvent } = useEvent(id);
    const { requests, isLoading: reqLoading, mutate: mutateReq } = useStockRequests(id);
    const { notes, isLoading: notesLoading } = useDeliveryNotes(id);
    const { role } = useRole();
    const [isActionLoading, setIsActionLoading] = useState(false);

    // State for Owner Editing
    const [editingItems, setEditingItems] = useState<{ code: string, qty: number }[]>([]);

    // Sync editing items with request when loaded
    useEffect(() => {
        if (requests && requests.length > 0) {
            setEditingItems(requests[0].items.map(i => ({ code: i.productCode, qty: i.quantity })));
        }
    }, [requests]);

    if (eventLoading || reqLoading) return <div className="p-10 text-center text-slate-500">กำลังโหลดข้อมูลอีเวนท์...</div>;
    if (!event || isError) return (
        <div className="p-10 text-center text-red-500">
            ไม่พบอีเวนท์ อาจถูกลบหรือเซิร์ฟเวอร์ถูกรีสตาร์ท
            <br />
            <Link href="/events" className="text-blue-600 underline mt-4 inline-block">← กลับไปรายการอีเวนท์</Link>
        </div>
    );

    const handleStatusChange = async (action: string, endpointSuffix = '') => {
        setIsActionLoading(true);
        try {
            const url = `/api/events/${id}${endpointSuffix}`;
            const method = endpointSuffix ? 'POST' : 'PATCH';
            const body = (action === 'approve' && endpointSuffix)
                ? {
                    items: editingItems.map(item => {
                        const product = MOCK_PRODUCTS.find(p => p.code === item.code);
                        return {
                            productCode: item.code,
                            productName: product?.name || 'Unknown',
                            size: product?.size || 'Unknown',
                            quantity: item.qty
                        };
                    })
                }
                : { status: action };

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });

            if (!res.ok) {
                throw new Error(`HTTP ${res.status}`);
            }

            await mutateEvent();
            await mutateReq();

        } catch (err) {
            console.error('Action failed:', err);
            alert('เกิดข้อผิดพลาด: ' + (err as Error).message);
        } finally {
            setIsActionLoading(false);
        }
    };

    const approveEvent = () => handleStatusChange('approve', '/approve');
    const rejectEvent = () => handleStatusChange('reject', '/reject');

    const updateEditQty = (index: number, qty: number) => {
        const newItems = [...editingItems];
        newItems[index].qty = Math.max(0, qty);
        setEditingItems(newItems);
    };

    return (
        <div className="space-y-6 max-w-5xl mx-auto">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center space-x-4">
                    <Link href="/events" className="p-2 hover:bg-slate-100 rounded-full">
                        <ChevronLeft className="w-6 h-6 text-slate-600" />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
                            {event.name}
                            <span className={cn("px-2.5 py-0.5 rounded-full text-xs font-semibold", getStatusColor(event.status))}>
                                {getThaiStatus(event.status)}
                            </span>
                        </h1>
                        <div className="text-slate-500 text-sm flex flex-col md:flex-row md:items-center gap-2 mt-1">
                            <span className="flex items-center"><Package className="w-4 h-4 mr-1" /> {event.location}</span>
                            <span className="hidden md:inline">•</span>
                            <span>{formatDate(event.startDate)} - {formatDate(event.endDate)}</span>
                            <span className="hidden md:inline">•</span>
                            <span className="flex items-center text-blue-600 font-medium">
                                <User className="w-4 h-4 mr-1" />
                                ผู้รับผิดชอบ: {event.responsiblePersonName || 'ยังไม่ระบุ'}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap gap-2">
                    {role === 'owner' && event.status === 'pending_approval' && (
                        <>
                            <button
                                onClick={rejectEvent}
                                disabled={isActionLoading}
                                className="bg-red-50 text-red-600 border border-red-200 px-4 py-2 rounded-lg hover:bg-red-100 font-medium disabled:opacity-50"
                            >
                                ปฏิเสธ
                            </button>
                            <button
                                onClick={approveEvent}
                                disabled={isActionLoading}
                                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 font-medium disabled:opacity-50 shadow-blue-200 shadow-md"
                            >
                                อนุมัติและยืนยันสต๊อก
                            </button>
                        </>
                    )}
                    {role === 'owner' && event.status !== 'closed' && event.status !== 'draft' && event.status !== 'rejected' && (
                        <button
                            onClick={() => handleStatusChange('close', '/close')}
                            className="bg-white border border-slate-300 text-slate-700 px-4 py-2 rounded-lg hover:bg-slate-50 font-medium"
                        >
                            ปิดอีเวนท์
                        </button>
                    )}
                </div>
            </div>

            {/* Timeline */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <EventTimeline currentStatus={event.status} />
            </div>

            {/* Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Info Columns */}
                <div className="lg:col-span-2 space-y-6">

                    {/* Stock Requests */}
                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                        <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                            <h3 className="font-semibold text-slate-800 flex items-center"><Package className="w-4 h-4 mr-2" /> รายการขอสินค้า</h3>
                            {(role === 'coordinator' || role === 'owner') && (event.status === 'draft') && (
                                <Link href={`/events/${id}/request`} className="text-sm text-blue-600 font-medium hover:underline">+ แก้ไขรายการ</Link>
                            )}
                        </div>


                        {/* Owner Edit Mode for Pending Approval */}
                        {role === 'owner' && event.status === 'pending_approval' ? (
                            <div className="p-4 bg-yellow-50 border-b border-yellow-100">
                                <div className="flex items-start gap-3 mb-4">
                                    <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0" />
                                    <div className="text-sm text-yellow-800">
                                        <strong>ตรวจสอบรายการสินค้า:</strong> คุณสามารถแก้ไขจำนวนก่อนอนุมัติได้
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    {editingItems && editingItems.length > 0 ? (
                                        editingItems.map((item, idx) => {
                                            const product = MOCK_PRODUCTS.find(p => p.code === item.code);
                                            return (
                                                <div key={idx} className="flex justify-between items-center bg-white p-3 rounded border border-yellow-200">
                                                    <div>
                                                        <div className="font-medium text-slate-700">{product?.name || 'Unknown Product'}</div>
                                                        <div className="text-xs text-slate-500">
                                                            Size: {product?.size || '-'} | Code: {item.code}
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <label className="text-xs text-slate-500 uppercase font-bold">จำนวน:</label>
                                                        <input
                                                            type="number"
                                                            className="w-20 px-2 py-1 border border-slate-300 rounded text-center font-bold"
                                                            value={item.qty}
                                                            onChange={(e) => updateEditQty(idx, parseInt(e.target.value))}
                                                        />
                                                    </div>
                                                </div>
                                            );
                                        })
                                    ) : (
                                        <p className="text-slate-500 text-sm italic py-2">ไม่มีรายการในคำขอนี้</p>
                                    )}
                                </div>
                            </div>
                        ) : (

                            /* Read Only View */
                            <div className="p-0">
                                {(!requests || requests.length === 0) ? (
                                    <div className="p-8 text-center text-slate-500 text-sm">ยังไม่มีรายการขอสินค้า</div>
                                ) : (
                                    <div className="divide-y divide-slate-100">
                                        {requests.map((req) => (
                                            <div key={req.id} className="p-4 hover:bg-slate-50 transition">
                                                <div className="flex justify-between mb-2">
                                                    <span className="text-sm font-medium text-slate-700">คำขอ #{req.id.slice(-4)}</span>
                                                    <span className={cn("text-xs px-2 py-0.5 rounded-full capitalize", req.status === 'approved' ? 'bg-green-100 text-green-700' : req.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700')}>
                                                        {getThaiStatus(req.status)}
                                                    </span>
                                                </div>
                                                <div className="space-y-1">
                                                    {req.items.map((item, i) => (
                                                        <div key={i} className="flex justify-between text-sm text-slate-600">
                                                            <span>{item.productName} ({item.size})</span>
                                                            <span className="font-mono">x{item.quantity}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Delivery Notes Info */}
                    {['packed', 'in_transit', 'delivered', 'returned', 'closed'].includes(event.status) && (
                        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                            <div className="p-4 border-b border-slate-100 bg-slate-50">
                                <h3 className="font-semibold text-slate-800 flex items-center"><Truck className="w-4 h-4 mr-2" /> ข้อมูลการจัดส่ง</h3>
                            </div>
                            <div className="p-4">
                                {(notesLoading || !notes) ? 'กำลังโหลด...' : notes.length === 0 ? (
                                    <p className="text-slate-500 text-sm">ยังไม่มีใบส่งของ</p>
                                ) : (
                                    <div className="space-y-3">
                                        {notes.map(note => (
                                            <div key={note.id} className="border border-slate-200 rounded-lg p-3">
                                                <div className="flex justify-between items-start">
                                                    <div>
                                                        <p className="font-medium text-slate-800">{note.deliveryNoteNumber}</p>
                                                        <p className="text-sm text-slate-500">Tracking: {note.trackingNumber || '-'}</p>
                                                    </div>
                                                    <span className={cn("text-xs px-2 py-0.5 rounded-full capitalize", getStatusColor(note.status))}>
                                                        {getThaiStatus(note.status)}
                                                    </span>
                                                </div>
                                                {(note.driverName || note.transportProvider) && (
                                                    <div className="mt-2 text-xs text-slate-600 bg-slate-50 p-2 rounded">
                                                        <p>ขนส่งโดย: {note.transportProvider}</p>
                                                        <p>คนขับ: {note.driverName} ({note.driverPhone})</p>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* Sidebar Actions / Stats */}
                <div className="space-y-6">
                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
                        <h3 className="font-semibold text-slate-800 mb-4">การดำเนินการ</h3>
                        <div className="space-y-2">
                            {['warehouse', 'owner'].includes(role) && event.status === 'approved' && (
                                <Link href={`/warehouse/packing?eventId=${event.id}`} className="flex items-center w-full p-2 text-sm text-slate-700 bg-slate-50 hover:bg-slate-100 rounded-lg transition">
                                    <Package className="w-4 h-4 mr-2 text-purple-500" />
                                    แพ็คสินค้า
                                </Link>
                            )}
                            {['warehouse', 'owner'].includes(role) && event.status === 'packed' && (
                                <Link href={`/warehouse/delivery?eventId=${event.id}`} className="flex items-center w-full p-2 text-sm text-slate-700 bg-slate-50 hover:bg-slate-100 rounded-lg transition">
                                    <Truck className="w-4 h-4 mr-2 text-orange-500" />
                                    จัดการจัดส่ง
                                </Link>
                            )}
                            {['pc', 'owner'].includes(role) && ['in_transit', 'delivered'].includes(event.status) && (
                                <Link href={`/pos/receive?eventId=${event.id}`} className="flex items-center w-full p-2 text-sm text-slate-700 bg-slate-50 hover:bg-slate-100 rounded-lg transition">
                                    <CheckCircle className="w-4 h-4 mr-2 text-green-500" />
                                    ยืนยันรับสินค้า
                                </Link>
                            )}
                            {['pc', 'owner'].includes(role) && event.status === 'delivered' && (
                                <Link href={`/pos?eventId=${event.id}`} className="flex items-center w-full p-2 text-sm text-slate-700 bg-slate-50 hover:bg-slate-100 rounded-lg transition">
                                    <ShoppingBag className="w-4 h-4 mr-2 text-blue-500" />
                                    เปิดขายสินค้า
                                </Link>
                            )}
                            {['pc', 'owner'].includes(role) && event.status === 'delivered' && (
                                <Link href={`/pos/return?eventId=${event.id}`} className="flex items-center w-full p-2 text-sm text-slate-700 bg-slate-50 hover:bg-slate-100 rounded-lg transition">
                                    <ArrowLeftRight className="w-4 h-4 mr-2 text-indigo-500" />
                                    คืนสินค้า
                                </Link>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
