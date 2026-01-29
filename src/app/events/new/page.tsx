'use client';

import { useRole } from '@/contexts/RoleContext';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { LOCATIONS, MOCK_PRODUCTS, MOCK_USERS } from '@/lib/constants';
import { ChevronLeft, MapPin, Trash2, User } from 'lucide-react';
import Link from 'next/link';

export default function NewEventPage() {
    const { role } = useRole();
    const router = useRouter();
    const [formData, setFormData] = useState({
        name: '',
        location: LOCATIONS[0],
        startDate: '',
        endDate: '',
        responsiblePersonId: ''
    });

    // Stock Request State
    const [items, setItems] = useState<{ code: string; qty: number }[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Guard: Only Owner or Coordinator
    if (!['owner', 'coordinator'].includes(role)) {
        return <div className="p-8 text-center">คุณไม่มีสิทธิ์สร้างอีเวนท์</div>;
    }

    const addItem = (code: string) => {
        setItems([...items, { code, qty: 10 }]);
    };

    const updateQty = (index: number, newQty: number) => {
        const newItems = [...items];
        newItems[index].qty = Math.max(1, newQty);
        setItems(newItems);
    };

    const removeItem = (index: number) => {
        setItems(items.filter((_, i) => i !== index));
    };

    const handleSubmit = async (action: 'draft' | 'pending_approval') => {
        if (!formData.name || !formData.startDate || !formData.endDate) {
            alert('กรุณากรอกข้อมูลให้ครบถ้วน');
            return;
        }

        if (!formData.responsiblePersonId) {
            alert('กรุณาเลือกผู้รับผิดชอบ (PC)');
            return;
        }

        setIsSubmitting(true);

        try {
            const selectedPC = MOCK_USERS.find(u => u.id === formData.responsiblePersonId);

            const payload = {
                ...formData,
                status: action,
                responsiblePersonName: selectedPC?.name,
                items: items.map(item => {
                    const product = MOCK_PRODUCTS.find(p => p.code === item.code);
                    return {
                        productCode: item.code,
                        productName: product?.name || 'Unknown',
                        size: product?.size || 'Unknown',
                        quantity: item.qty
                    };
                })
            };

            await fetch('/api/events', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            router.push('/events');
            router.refresh();
        } catch (error) {
            console.error('Failed to create event', error);
            alert('เกิดข้อผิดพลาด');
        } finally {
            setIsSubmitting(false);
        }
    };

    // Filter only PCs from MOCK_USERS
    const pcUsers = MOCK_USERS.filter(u => u.role === 'pc');

    return (
        <div className="max-w-4xl mx-auto space-y-6 pb-10">
            <div className="flex items-center space-x-4 mb-6">
                <Link href="/events" className="p-2 hover:bg-slate-100 rounded-full">
                    <ChevronLeft className="w-6 h-6 text-slate-600" />
                </Link>
                <h1 className="text-2xl font-bold text-slate-800">สร้างอีเวนท์ใหม่</h1>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Left Column: Event Details */}
                <div className="space-y-6">
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 space-y-6">
                        <h2 className="font-semibold text-lg text-slate-800 border-b pb-2">ข้อมูลอีเวนท์</h2>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">ชื่ออีเวนท์</label>
                            <input
                                type="text"
                                required
                                className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                                placeholder="เช่น งาน Summer Sale 2026"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">สถานที่</label>
                            <div className="relative">
                                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                                <select
                                    className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                                    value={formData.location}
                                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                >
                                    {LOCATIONS.map(loc => (
                                        <option key={loc} value={loc}>{loc}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Responsible PC Selection */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">ผู้รับผิดชอบ (PC)</label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                                <select
                                    className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                                    value={formData.responsiblePersonId}
                                    onChange={(e) => setFormData({ ...formData, responsiblePersonId: e.target.value })}
                                >
                                    <option value="">-- เลือกผู้รับผิดชอบ --</option>
                                    {pcUsers.map(user => (
                                        <option key={user.id} value={user.id}>{user.name}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">วันเริ่มต้น</label>
                                <input
                                    type="date"
                                    required
                                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={formData.startDate}
                                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">วันสิ้นสุด</label>
                                <input
                                    type="date"
                                    required
                                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={formData.endDate}
                                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column: Stock Request */}
                <div className="space-y-6">
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 h-full flex flex-col">
                        <h2 className="font-semibold text-lg text-slate-800 border-b pb-2 mb-4 flex justify-between items-center">
                            <span>รายการขอสินค้าเบื้องต้น</span>
                            <span className="text-xs font-normal text-slate-500 bg-slate-100 px-2 py-1 rounded-full">{items.length} รายการ</span>
                        </h2>

                        {/* Available Products Selector (Mini) */}
                        <div className="mb-4">
                            <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">เพิ่มสินค้า</label>
                            <div className="flex gap-2 overflow-x-auto pb-2">
                                {MOCK_PRODUCTS.map(product => (
                                    <button
                                        key={product.code}
                                        type="button"
                                        onClick={() => addItem(product.code)}
                                        disabled={items.some(i => i.code === product.code)}
                                        className="flex-shrink-0 px-3 py-1.5 border border-slate-200 rounded-lg text-sm hover:bg-slate-50 disabled:opacity-50 disabled:bg-slate-100 whitespace-nowrap"
                                    >
                                        + {product.name} ({product.size})
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Selected Items List */}
                        <div className="flex-1 overflow-y-auto space-y-3 min-h-[200px] border rounded-lg p-2 bg-slate-50 mb-4">
                            {items.length === 0 ? (
                                <div className="h-full flex items-center justify-center text-slate-400 text-sm italic">
                                    ยังไม่มีรายการสินค้า
                                </div>
                            ) : (
                                items.map((item, idx) => {
                                    const product = MOCK_PRODUCTS.find(p => p.code === item.code);
                                    return (
                                        <div key={idx} className="flex items-center justify-between bg-white p-2 rounded shadow-sm">
                                            <div className="flex-1">
                                                <div className="text-sm font-medium">{product?.name}</div>
                                                <div className="text-xs text-slate-500">Size: {product?.size}</div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <input
                                                    type="number"
                                                    className="w-16 px-2 py-1 border rounded text-center text-sm"
                                                    value={item.qty}
                                                    onChange={(e) => updateQty(idx, parseInt(e.target.value))}
                                                />
                                                <button onClick={() => removeItem(idx)} className="text-red-400 hover:text-red-500 p-1">
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>

                        <div className="text-xs text-secondary-500 mb-4">
                            * คุณสามารถแก้ไขรายการนี้ได้ถ้าบันทึกเป็นฉบับร่าง
                        </div>
                    </div>
                </div>
            </div>

            <div className="pt-4 flex items-center justify-end space-x-4 border-t border-slate-200 mt-6 box-border">
                <button
                    onClick={() => handleSubmit('draft')}
                    disabled={isSubmitting}
                    className="px-6 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition font-medium disabled:opacity-50"
                >
                    บันทึกฉบับร่าง
                </button>
                <button
                    onClick={() => handleSubmit('pending_approval')}
                    disabled={isSubmitting}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium disabled:opacity-50 shadow-md shadow-blue-200"
                >
                    {isSubmitting ? 'กำลังส่ง...' : 'ส่งขออนุมัติ'}
                </button>
            </div>
        </div>
    );
}
