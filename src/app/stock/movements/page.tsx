'use client';

import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { useRole } from '@/contexts/RoleContext';
import { Event } from '@/lib/types';
import {
    ArrowLeftRight,
    Plus,
    Warehouse,
    CalendarDays,
    Package,
    X
} from 'lucide-react';

interface EnrichedStock {
    product_code: string;
    product_name: string;
    size: string;
    category: string;
    quantity: number;
    available_quantity: number;
}

export default function StockMovementsPage() {
    const { role } = useRole();
    const [warehouseStock, setWarehouseStock] = useState<EnrichedStock[]>([]);
    const [events, setEvents] = useState<Event[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [newMovement, setNewMovement] = useState({
        movement_type: 'warehouse_to_event',
        product_code: '',
        quantity: 1,
        event_id: '',
        notes: '',
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [stockRes, eventsRes] = await Promise.all([
                fetch('/api/stock'),
                fetch('/api/events'),
            ]);
            const stockData = await stockRes.json();
            const eventsData = await eventsRes.json();
            setWarehouseStock(stockData);
            // Only show events that can receive stock (approved, packed, in_transit, delivered)
            setEvents(eventsData.filter((e: Event) =>
                ['approved', 'packed', 'in_transit', 'delivered'].includes(e.status)
            ));
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateMovement = async () => {
        try {
            const fromLocation = newMovement.movement_type === 'warehouse_to_event' ? 'คลังสินค้า' : 'อีเวนท์';
            const toLocation = newMovement.movement_type === 'warehouse_to_event' ? 'อีเวนท์' : 'คลังสินค้า';

            const res = await fetch('/api/stock/movements', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...newMovement,
                    from_location: fromLocation,
                    to_location: toLocation,
                    created_by: role,
                }),
            });

            if (res.ok) {
                setShowModal(false);
                setNewMovement({ movement_type: 'warehouse_to_event', product_code: '', quantity: 1, event_id: '', notes: '' });
                fetchData(); // Refresh stock levels
                alert('โอนย้ายสินค้าสำเร็จ');
            }
        } catch (error) {
            console.error('Error creating movement:', error);
            alert('เกิดข้อผิดพลาด');
        }
    };

    const selectedProduct = warehouseStock.find(s => s.product_code === newMovement.product_code);

    // Filter only selling products for transfer
    const sellingStock = warehouseStock.filter(s => s.category === 'สินค้าขาย');

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                        <ArrowLeftRight className="w-7 h-7 text-blue-600" />
                        โอนย้ายสินค้า
                    </h1>
                    <p className="text-slate-500 text-sm">โอนสินค้าระหว่างคลังและอีเวนท์</p>
                </div>
                {(role === 'owner' || role === 'warehouse') && (
                    <button
                        onClick={() => setShowModal(true)}
                        className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 font-medium shadow-md"
                    >
                        <Plus className="w-5 h-5" />
                        โอนย้ายใหม่
                    </button>
                )}
            </div>

            {/* Quick Transfer Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Warehouse to Event */}
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-3 bg-blue-100 rounded-lg">
                            <Warehouse className="w-6 h-6 text-blue-600" />
                        </div>
                        <div className="flex-1">
                            <h3 className="font-semibold text-slate-800">คลัง → อีเวนท์</h3>
                            <p className="text-sm text-slate-500">ส่งสินค้าไปอีเวนท์</p>
                        </div>
                        <CalendarDays className="w-6 h-6 text-slate-400" />
                    </div>
                    <button
                        onClick={() => { setNewMovement({ ...newMovement, movement_type: 'warehouse_to_event' }); setShowModal(true); }}
                        className="w-full py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 font-medium"
                    >
                        ส่งไปอีเวนท์
                    </button>
                </div>

                {/* Event to Warehouse */}
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-3 bg-green-100 rounded-lg">
                            <CalendarDays className="w-6 h-6 text-green-600" />
                        </div>
                        <div className="flex-1">
                            <h3 className="font-semibold text-slate-800">อีเวนท์ → คลัง</h3>
                            <p className="text-sm text-slate-500">คืนสินค้าเข้าคลัง</p>
                        </div>
                        <Warehouse className="w-6 h-6 text-slate-400" />
                    </div>
                    <button
                        onClick={() => { setNewMovement({ ...newMovement, movement_type: 'event_to_warehouse' }); setShowModal(true); }}
                        className="w-full py-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 font-medium"
                    >
                        คืนเข้าคลัง
                    </button>
                </div>
            </div>

            {/* Current Warehouse Stock */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-100 bg-slate-50">
                    <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                        <Package className="w-5 h-5 text-slate-600" />
                        สินค้าพร้อมโอน
                    </h3>
                </div>

                {loading ? (
                    <div className="p-8 text-center text-slate-500">กำลังโหลด...</div>
                ) : (
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 p-4">
                        {sellingStock.map((item) => (
                            <div
                                key={item.product_code}
                                className={cn(
                                    "p-3 border rounded-lg cursor-pointer transition",
                                    item.available_quantity > 0
                                        ? "hover:border-blue-300 hover:bg-blue-50"
                                        : "opacity-50 cursor-not-allowed"
                                )}
                                onClick={() => {
                                    if (item.available_quantity > 0) {
                                        setNewMovement({ ...newMovement, product_code: item.product_code });
                                        setShowModal(true);
                                    }
                                }}
                            >
                                <p className="font-medium text-slate-800 text-sm">{item.product_name}</p>
                                <p className="text-xs text-slate-500">{item.product_code}</p>
                                <p className="text-lg font-bold text-green-600 mt-1">{item.available_quantity}</p>
                                <p className="text-xs text-slate-400">พร้อมโอน</p>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Transfer Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-6 w-full max-w-md m-4">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-bold text-slate-800">
                                {newMovement.movement_type === 'warehouse_to_event' ? 'ส่งไปอีเวนท์' : 'คืนเข้าคลัง'}
                            </h3>
                            <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">เลือกอีเวนท์</label>
                                <select
                                    value={newMovement.event_id}
                                    onChange={(e) => setNewMovement({ ...newMovement, event_id: e.target.value })}
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                >
                                    <option value="">เลือกอีเวนท์</option>
                                    {events.map(event => (
                                        <option key={event.id} value={event.id}>
                                            {event.name} ({event.status})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">เลือกสินค้า</label>
                                <select
                                    value={newMovement.product_code}
                                    onChange={(e) => setNewMovement({ ...newMovement, product_code: e.target.value })}
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                >
                                    <option value="">เลือกสินค้า</option>
                                    {sellingStock.filter(s => s.available_quantity > 0).map(item => (
                                        <option key={item.product_code} value={item.product_code}>
                                            {item.product_name} ({item.size}) - {item.available_quantity} ชิ้น
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">
                                    จำนวน {selectedProduct && `(สูงสุด: ${selectedProduct.available_quantity})`}
                                </label>
                                <input
                                    type="number"
                                    value={newMovement.quantity}
                                    onChange={(e) => setNewMovement({
                                        ...newMovement,
                                        quantity: Math.min(
                                            parseInt(e.target.value) || 1,
                                            selectedProduct?.available_quantity || 999
                                        )
                                    })}
                                    min="1"
                                    max={selectedProduct?.available_quantity || 999}
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">หมายเหตุ (ถ้ามี)</label>
                                <input
                                    type="text"
                                    value={newMovement.notes}
                                    onChange={(e) => setNewMovement({ ...newMovement, notes: e.target.value })}
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                    placeholder="บันทึกเพิ่มเติม..."
                                />
                            </div>
                        </div>

                        <div className="flex gap-3 mt-6">
                            <button
                                onClick={() => setShowModal(false)}
                                className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
                            >
                                ยกเลิก
                            </button>
                            <button
                                onClick={handleCreateMovement}
                                disabled={!newMovement.event_id || !newMovement.product_code || newMovement.quantity < 1}
                                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                ยืนยันโอน
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
