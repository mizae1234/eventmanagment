'use client';

import { useEvent } from '@/lib/hooks/useEvents';
import { useRouter, useParams } from 'next/navigation';
import { useState } from 'react';
import { ChevronLeft, Plus, Trash2, Save } from 'lucide-react';
import Link from 'next/link';
import { MOCK_PRODUCTS } from '@/lib/constants';

export default function RequestStockPage() {
    const { id } = useParams<{ id: string }>();
    const eventId = id;
    const router = useRouter();

    const { event } = useEvent(eventId);
    const [items, setItems] = useState<{ code: string; qty: number }[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const addItem = (code: string) => {
        setItems([...items, { code, qty: 10 }]);
    };

    const updateQty = (index: number, qty: number) => {
        const newItems = [...items];
        newItems[index].qty = qty;
        setItems(newItems);
    };

    const removeItem = (index: number) => {
        setItems(items.filter((_, i) => i !== index));
    };

    const handleSubmit = async () => {
        if (items.length === 0) return;
        if (!confirm('ยืนยันส่งคำขอสินค้า?')) return;
        setIsSubmitting(true);
        try {
            const payload = {
                eventId,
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

            await fetch('/api/stock-requests', {
                method: 'POST',
                body: JSON.stringify(payload)
            });

            // Update event status to pending_approval if currently draft
            if (event?.status === 'draft') {
                await fetch(`/api/events/${eventId}`, {
                    method: 'PATCH',
                    body: JSON.stringify({ status: 'pending_approval' })
                });
            }

            alert('ส่งคำขอสินค้าเรียบร้อย');
            router.push(`/events/${eventId}`);
        } catch {
            alert('เกิดข้อผิดพลาด');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!event) return <div className="p-8 text-center text-slate-500">กำลังโหลด...</div>;

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            <div className="flex items-center space-x-4 mb-6">
                <Link href={`/events/${eventId}`} className="p-2 hover:bg-slate-100 rounded-full">
                    <ChevronLeft className="w-6 h-6 text-slate-600" />
                </Link>
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">ขอเบิกสินค้า</h1>
                    <p className="text-slate-500">{event.name}</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Product Selector */}
                <div className="bg-white p-4 rounded-xl border border-slate-200 h-[500px] overflow-y-auto">
                    <h3 className="font-bold text-slate-800 mb-4 sticky top-0 bg-white">สินค้าที่มี</h3>
                    <div className="space-y-2">
                        {MOCK_PRODUCTS.map(product => (
                            <button
                                key={product.code}
                                onClick={() => addItem(product.code)}
                                disabled={items.some(i => i.code === product.code)}
                                className="flex justify-between items-center w-full p-3 border border-slate-100 rounded-lg hover:bg-slate-50 disabled:opacity-50 text-left"
                            >
                                <div>
                                    <div className="font-medium text-sm">{product.name} ({product.size})</div>
                                    <div className="text-xs text-slate-400">{product.code}</div>
                                </div>
                                <Plus className="w-4 h-4 text-blue-500" />
                            </button>
                        ))}
                    </div>
                </div>

                {/* Selected Items */}
                <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col h-[500px]">
                    <h3 className="font-bold text-slate-800 mb-4">รายการที่เลือก</h3>
                    <div className="flex-1 overflow-y-auto space-y-3">
                        {items.length === 0 ? (
                            <div className="text-center text-slate-400 py-10">เลือกสินค้าที่ต้องการ</div>
                        ) : (
                            items.map((item, idx) => {
                                const product = MOCK_PRODUCTS.find(p => p.code === item.code);
                                return (
                                    <div key={idx} className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                                        <div>
                                            <div className="font-medium text-sm">{product?.name}</div>
                                            <div className="text-xs text-slate-500">Size: {product?.size}</div>
                                        </div>
                                        <div className="flex items-center space-x-3">
                                            <input
                                                type="number"
                                                className="w-16 px-2 py-1 rounded border border-slate-300 text-center"
                                                value={item.qty}
                                                min="1"
                                                onChange={(e) => updateQty(idx, parseInt(e.target.value))}
                                            />
                                            <button onClick={() => removeItem(idx)} className="text-red-400 hover:text-red-600">
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>

                    <div className="mt-4 pt-4 border-t border-slate-100">
                        <button
                            onClick={handleSubmit}
                            disabled={items.length === 0 || isSubmitting}
                            className="w-full bg-blue-600 text-white py-2 rounded-lg font-bold hover:bg-blue-700 transition disabled:opacity-50 flex items-center justify-center"
                        >
                            <Save className="w-4 h-4 mr-2" />
                            {isSubmitting ? 'กำลังส่ง...' : 'ส่งคำขอสินค้า'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
