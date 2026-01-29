'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { useStockRequests, useEvent, useSales } from '@/lib/hooks/useEvents';
import { useState, Suspense, useMemo } from 'react';
import { ChevronLeft, RotateCcw, Plus, Minus, Check, PackageOpen } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface ReturnItem {
    productCode: string;
    name: string;
    size: string;
    soldQty: number;
    remainingQty: number;
    returnQty: number;
}

function ReturnStockContent() {
    const searchParams = useSearchParams();
    const eventId = searchParams.get('eventId');
    const router = useRouter();

    const { event } = useEvent(eventId || '');
    const { requests } = useStockRequests(eventId || '');
    const { sales } = useSales(eventId || '');

    const [isSubmitting, setIsSubmitting] = useState(false);

    // Calculate remaining stock (requested - sold)
    const stockItems = useMemo(() => {
        if (!requests || requests.length === 0) return [];

        const requestedItems: { [key: string]: { name: string; size: string; qty: number } } = {};
        requests.forEach(req => {
            req.items.forEach(item => {
                if (requestedItems[item.productCode]) {
                    requestedItems[item.productCode].qty += item.quantity;
                } else {
                    requestedItems[item.productCode] = {
                        name: item.productName,
                        size: item.size,
                        qty: item.quantity
                    };
                }
            });
        });

        // Subtract sold quantities
        const soldQtys: { [key: string]: number } = {};
        (sales || []).forEach(sale => {
            soldQtys[sale.productCode] = (soldQtys[sale.productCode] || 0) + sale.quantity;
        });

        return Object.entries(requestedItems).map(([code, item]) => ({
            productCode: code,
            name: item.name,
            size: item.size,
            requestedQty: item.qty,
            soldQty: soldQtys[code] || 0,
            remainingQty: item.qty - (soldQtys[code] || 0)
        }));
    }, [requests, sales]);

    const [returnItems, setReturnItems] = useState<ReturnItem[]>([]);

    // Initialize return items when stock items load
    useMemo(() => {
        if (stockItems.length > 0 && returnItems.length === 0) {
            setReturnItems(stockItems.map(item => ({
                productCode: item.productCode,
                name: item.name,
                size: item.size,
                soldQty: item.soldQty,
                remainingQty: item.remainingQty,
                returnQty: item.remainingQty // Default to return all remaining
            })));
        }
    }, [stockItems]);

    const updateReturnQty = (code: string, delta: number) => {
        setReturnItems(prev => prev.map(item => {
            if (item.productCode === code) {
                const newQty = Math.max(0, Math.min(item.remainingQty, item.returnQty + delta));
                return { ...item, returnQty: newQty };
            }
            return item;
        }));
    };

    const setReturnQty = (code: string, qty: number) => {
        setReturnItems(prev => prev.map(item => {
            if (item.productCode === code) {
                const newQty = Math.max(0, Math.min(item.remainingQty, qty));
                return { ...item, returnQty: newQty };
            }
            return item;
        }));
    };

    const totalReturnItems = returnItems.reduce((sum, item) => sum + item.returnQty, 0);

    const handleSubmitReturn = async () => {
        if (totalReturnItems === 0) {
            alert('ไม่มีสินค้าที่จะคืน');
            return;
        }
        setIsSubmitting(true);
        try {
            const returnData = {
                eventId,
                items: returnItems.filter(item => item.returnQty > 0).map(item => ({
                    productCode: item.productCode,
                    productName: item.name,
                    size: item.size,
                    quantity: item.returnQty
                })),
                returnedAt: new Date().toISOString()
            };

            const res = await fetch('/api/returns', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(returnData)
            });

            if (!res.ok) throw new Error('Failed to submit return');

            alert(`บันทึกการคืนสินค้าสำเร็จ! จำนวน ${totalReturnItems} ชิ้น`);
            router.push(`/events/${eventId}`);
        } catch (e) {
            alert('เกิดข้อผิดพลาดในการบันทึก');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                    <Link href={`/events/${eventId}`} className="p-2 hover:bg-slate-200 rounded-full">
                        <ChevronLeft className="w-6 h-6 text-slate-600" />
                    </Link>
                    <div>
                        <h1 className="text-xl font-bold text-slate-800">คืนสินค้า</h1>
                        <p className="text-sm text-slate-500">{event?.name}</p>
                    </div>
                </div>
                <div className="flex items-center space-x-2">
                    <PackageOpen className="w-5 h-5 text-orange-500" />
                    <span className="text-sm font-medium text-slate-600">
                        {totalReturnItems} ชิ้นที่จะคืน
                    </span>
                </div>
            </div>

            {/* Stock Summary */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-6">
                <div className="bg-gradient-to-r from-orange-50 to-amber-50 px-5 py-4 border-b border-slate-100">
                    <h2 className="font-semibold text-slate-800 flex items-center">
                        <RotateCcw className="w-5 h-5 mr-2 text-orange-500" />
                        สินค้าค้างส่งคืน
                    </h2>
                    <p className="text-sm text-slate-500 mt-1">
                        ปรับจำนวนสินค้าที่จะส่งคืนคลัง
                    </p>
                </div>

                <div className="divide-y divide-slate-100">
                    {returnItems.length === 0 ? (
                        <div className="p-8 text-center text-slate-500">
                            ไม่มีสินค้าที่ต้องคืน
                        </div>
                    ) : (
                        returnItems.map(item => (
                            <div key={item.productCode} className="p-4 flex items-center justify-between">
                                <div className="flex-1">
                                    <h3 className="font-medium text-slate-800">{item.name}</h3>
                                    <p className="text-sm text-slate-500">
                                        Size: {item.size} | รหัส: {item.productCode}
                                    </p>
                                    <div className="text-xs text-slate-400 mt-1">
                                        ขายไป: {item.soldQty} | เหลือ: {item.remainingQty}
                                    </div>
                                </div>
                                <div className="flex items-center space-x-3">
                                    <div className="flex items-center border border-slate-200 rounded-lg bg-slate-50">
                                        <button
                                            onClick={() => updateReturnQty(item.productCode, -1)}
                                            className="p-2 hover:bg-slate-100 rounded-l-lg"
                                            disabled={item.returnQty <= 0}
                                        >
                                            <Minus className="w-4 h-4" />
                                        </button>
                                        <input
                                            type="number"
                                            value={item.returnQty}
                                            onChange={(e) => setReturnQty(item.productCode, parseInt(e.target.value) || 0)}
                                            className="w-14 text-center text-sm font-medium bg-transparent border-none focus:outline-none"
                                        />
                                        <button
                                            onClick={() => updateReturnQty(item.productCode, 1)}
                                            className="p-2 hover:bg-slate-100 rounded-r-lg"
                                            disabled={item.returnQty >= item.remainingQty}
                                        >
                                            <Plus className="w-4 h-4" />
                                        </button>
                                    </div>
                                    <button
                                        onClick={() => setReturnQty(item.productCode, item.remainingQty)}
                                        className={cn(
                                            "px-3 py-1.5 text-xs font-medium rounded-lg transition",
                                            item.returnQty === item.remainingQty
                                                ? "bg-green-100 text-green-700"
                                                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                        )}
                                    >
                                        ทั้งหมด
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Submit Button */}
            <div className="sticky bottom-4">
                <button
                    onClick={handleSubmitReturn}
                    disabled={totalReturnItems === 0 || isSubmitting}
                    className="w-full bg-orange-500 text-white py-4 rounded-xl font-bold text-lg shadow-lg shadow-orange-200 hover:bg-orange-600 transition disabled:opacity-50 disabled:shadow-none flex items-center justify-center space-x-2"
                >
                    <Check className="w-5 h-5" />
                    <span>{isSubmitting ? 'กำลังบันทึก...' : `ยืนยันคืนสินค้า (${totalReturnItems} ชิ้น)`}</span>
                </button>
            </div>
        </div>
    );
}

export default function ReturnStockPage() {
    return (
        <Suspense fallback={<div className="p-10 text-center text-slate-500">กำลังโหลด...</div>}>
            <ReturnStockContent />
        </Suspense>
    );
}
