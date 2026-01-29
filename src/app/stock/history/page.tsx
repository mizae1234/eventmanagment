'use client';

import { useState, useEffect } from 'react';
import { cn, formatDateTime } from '@/lib/utils';
import {
    History,
    ArrowRight,
    Warehouse,
    CalendarDays,
    Wrench
} from 'lucide-react';
import { MovementType } from '@/lib/types';

interface EnrichedMovement {
    id: string;
    movement_type: MovementType;
    product_code: string;
    product_name: string;
    size: string;
    quantity: number;
    from_location: string;
    to_location: string;
    event_id?: string;
    notes?: string;
    created_by: string;
    created_at: string;
}

const MOVEMENT_CONFIG: Record<MovementType, { label: string; icon: React.ElementType; color: string }> = {
    warehouse_to_event: { label: 'ส่งไปอีเวนท์', icon: ArrowRight, color: 'text-blue-600 bg-blue-100' },
    event_to_warehouse: { label: 'คืนเข้าคลัง', icon: ArrowRight, color: 'text-green-600 bg-green-100' },
    adjustment: { label: 'ปรับยอด', icon: Wrench, color: 'text-orange-600 bg-orange-100' },
    warehouse_to_branch: { label: 'ส่งไปสาขา', icon: ArrowRight, color: 'text-purple-600 bg-purple-100' },
};

export default function StockHistoryPage() {
    const [movements, setMovements] = useState<EnrichedMovement[]>([]);
    const [loading, setLoading] = useState(true);
    const [filterType, setFilterType] = useState<string>('');

    useEffect(() => {
        fetchMovements();
    }, [filterType]);

    const fetchMovements = async () => {
        setLoading(true);
        try {
            const url = filterType
                ? `/api/stock/movements?movement_type=${filterType}`
                : '/api/stock/movements';
            const res = await fetch(url);
            const data = await res.json();
            setMovements(data);
        } catch (error) {
            console.error('Error fetching movements:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                    <History className="w-7 h-7 text-blue-600" />
                    ประวัติการเคลื่อนไหวสต๊อก
                </h1>
                <p className="text-slate-500 text-sm">บันทึกการโอนย้ายสินค้าทั้งหมด</p>
            </div>

            {/* Filter */}
            <div className="bg-white p-4 rounded-xl border border-slate-200">
                <label className="text-sm font-medium text-slate-700">กรองตามประเภท</label>
                <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    className="mt-1 block w-full md:w-64 px-3 py-2 border border-slate-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                >
                    <option value="">ทั้งหมด</option>
                    <option value="warehouse_to_event">คลัง → อีเวนท์</option>
                    <option value="event_to_warehouse">อีเวนท์ → คลัง</option>
                    <option value="warehouse_to_branch">คลัง → สาขา</option>
                    <option value="adjustment">ปรับยอด</option>
                </select>
            </div>

            {/* Movements List */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-100 bg-slate-50">
                    <h3 className="font-semibold text-slate-800">รายการเคลื่อนไหว ({movements.length})</h3>
                </div>

                {loading ? (
                    <div className="p-8 text-center text-slate-500">กำลังโหลด...</div>
                ) : movements.length === 0 ? (
                    <div className="p-8 text-center text-slate-500">
                        ยังไม่มีประวัติการเคลื่อนไหว
                    </div>
                ) : (
                    <div className="divide-y divide-slate-100">
                        {movements.map((movement) => {
                            const config = MOVEMENT_CONFIG[movement.movement_type] || MOVEMENT_CONFIG.adjustment;
                            return (
                                <div key={movement.id} className="p-4 hover:bg-slate-50 transition">
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-start gap-3">
                                            <div className={cn("p-2 rounded-lg", config.color)}>
                                                {movement.movement_type === 'warehouse_to_event' ? (
                                                    <div className="flex items-center gap-1">
                                                        <Warehouse className="w-4 h-4" />
                                                        <ArrowRight className="w-3 h-3" />
                                                        <CalendarDays className="w-4 h-4" />
                                                    </div>
                                                ) : movement.movement_type === 'event_to_warehouse' ? (
                                                    <div className="flex items-center gap-1">
                                                        <CalendarDays className="w-4 h-4" />
                                                        <ArrowRight className="w-3 h-3" />
                                                        <Warehouse className="w-4 h-4" />
                                                    </div>
                                                ) : (
                                                    <Wrench className="w-5 h-5" />
                                                )}
                                            </div>
                                            <div>
                                                <p className="font-medium text-slate-800">
                                                    {movement.product_name} ({movement.size})
                                                </p>
                                                <p className="text-sm text-slate-500">
                                                    {movement.from_location} → {movement.to_location}
                                                </p>
                                                {movement.notes && (
                                                    <p className="text-xs text-slate-400 mt-1">{movement.notes}</p>
                                                )}
                                                <p className="text-xs text-slate-400 mt-1">
                                                    โดย {movement.created_by} • {formatDateTime(movement.created_at)}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <span className={cn(
                                                "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium",
                                                config.color
                                            )}>
                                                {config.label}
                                            </span>
                                            <p className="text-xl font-bold text-slate-800 mt-1">
                                                {movement.movement_type === 'event_to_warehouse' ? '+' : '-'}
                                                {movement.quantity}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
