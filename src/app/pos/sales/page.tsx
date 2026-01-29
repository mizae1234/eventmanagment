'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { useStockRequests, useEvent } from '@/lib/hooks/useEvents';
import { useState, Suspense, useEffect } from 'react';
import { ChevronLeft, ShoppingCart, Plus, Minus, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { formatCurrency, cn } from '@/lib/utils';

interface CartItem {
    productCode: string;
    name: string;
    size: string;
    price: number;
    quantity: number;
}

interface Product {
    code: string;
    name: string;
    size: string;
    price: number;
    category: string;
}

function POSSalesContent() {
    const searchParams = useSearchParams();
    const eventId = searchParams.get('eventId');
    const router = useRouter();

    const { event } = useEvent(eventId || '');
    const { requests } = useStockRequests(eventId || '');

    const [cart, setCart] = useState<CartItem[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [isCheckingOut, setIsCheckingOut] = useState(false);
    const [showCart, setShowCart] = useState(false);

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const res = await fetch('/api/products?category=สินค้าขาย');
            if (res.ok) {
                const data = await res.json();
                setProducts(data);
            }
        } catch (error) {
            console.error('Error fetching products:', error);
        }
    };

    const addToCart = (product: Product) => {
        setCart(prev => {
            const existing = prev.find(p => p.productCode === product.code);
            if (existing) {
                return prev.map(p => p.productCode === product.code ? { ...p, quantity: p.quantity + 1 } : p);
            }
            return [...prev, {
                productCode: product.code,
                name: product.name,
                size: product.size,
                price: product.price,
                quantity: 1
            }];
        });
    };

    const removeFromCart = (code: string) => {
        setCart(prev => prev.filter(p => p.productCode !== code));
    };

    const updateQuantity = (code: string, delta: number) => {
        setCart(prev => prev.map(p => {
            if (p.productCode === code) {
                return { ...p, quantity: Math.max(1, p.quantity + delta) };
            }
            return p;
        }));
    };

    const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

    const handleCheckout = async () => {
        if (cart.length === 0) return;
        setIsCheckingOut(true);
        try {
            for (const item of cart) {
                await fetch('/api/sales', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        eventId,
                        productCode: item.productCode,
                        quantity: item.quantity,
                        unitPrice: item.price,
                        totalAmount: item.price * item.quantity
                    })
                });
            }
            alert(`บันทึกการขายสำเร็จ! ยอดรวม: ${formatCurrency(totalAmount)}`);
            setCart([]);
            setShowCart(false);
        } catch (e) {
            alert('เกิดข้อผิดพลาดในการบันทึก');
        } finally {
            setIsCheckingOut(false);
        }
    };

    return (
        <div className="h-[calc(100vh-140px)] md:h-[calc(100vh-100px)] flex flex-col md:flex-row gap-4 relative">
            {/* Product Grid */}
            <div className="flex-1 overflow-y-auto pb-20">
                <div className="flex items-center justify-between mb-4 sticky top-0 bg-slate-50 z-10 py-2">
                    <div className="flex items-center space-x-2">
                        <Link href="/pos" className="p-2 hover:bg-slate-200 rounded-full">
                            <ChevronLeft className="w-6 h-6 text-slate-600" />
                        </Link>
                        <div>
                            <h1 className="text-lg font-bold text-slate-800">ขายสินค้า</h1>
                            <p className="text-xs text-slate-500">{event?.name}</p>
                        </div>
                    </div>
                    {/* Mobile Cart Toggle */}
                    <button
                        onClick={() => setShowCart(!showCart)}
                        className="md:hidden relative p-2 bg-blue-100 rounded-full text-blue-600"
                    >
                        <ShoppingCart className="w-6 h-6" />
                        {totalItems > 0 && (
                            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full border-2 border-white">
                                {totalItems}
                            </span>
                        )}
                    </button>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 px-1">
                    {products.map(product => (
                        <button
                            key={product.code}
                            onClick={() => addToCart(product)}
                            className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm active:scale-95 transition-transform text-left flex flex-col h-full"
                        >
                            <div className="w-full aspect-square bg-slate-100 rounded-lg mb-2 flex items-center justify-center text-slate-300 text-xs">
                                ไม่มีรูป
                            </div>
                            <h3 className="font-semibold text-sm text-slate-800 line-clamp-2">{product.name}</h3>
                            <div className="mt-auto flex justify-between items-end w-full">
                                <div>
                                    <span className="text-xs text-slate-500 block">Size: {product.size}</span>
                                    <span className="font-bold text-blue-600 text-sm">{formatCurrency(product.price)}</span>
                                </div>
                                <div className="bg-blue-600 text-white p-1.5 rounded-full shadow-blue-200 shadow-md">
                                    <Plus className="w-4 h-4" />
                                </div>
                            </div>
                        </button>
                    ))}
                </div>
            </div>

            {/* Cart Sidebar / Bottom Sheet */}
            <div className={cn(
                "fixed md:relative inset-x-0 bottom-0 top-20 md:top-0 bg-white md:w-96 shadow-2xl md:shadow-sm border-l border-slate-200 rounded-t-2xl md:rounded-xl p-4 flex flex-col z-20 transition-transform duration-300 transform",
                showCart ? "translate-y-0" : "translate-y-full md:translate-y-0"
            )}>
                {/* Mobile Handle */}
                <div className="md:hidden w-12 h-1.5 bg-slate-200 rounded-full mx-auto mb-4" onClick={() => setShowCart(false)} />

                <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
                    <ShoppingCart className="w-5 h-5 mr-2" /> รายการสั่งซื้อ
                </h2>

                <div className="flex-1 overflow-y-auto space-y-3 pr-2 scrollbar-thin">
                    {cart.length === 0 ? (
                        <div className="text-center text-slate-400 py-10">ยังไม่มีสินค้าในตะกร้า</div>
                    ) : (
                        cart.map(item => (
                            <div key={item.productCode} className="flex items-center justify-between border-b border-slate-100 pb-3">
                                <div className="flex-1">
                                    <p className="font-medium text-sm text-slate-800">{item.name}</p>
                                    <p className="text-xs text-slate-500">{item.size} • {formatCurrency(item.price)}</p>
                                </div>
                                <div className="flex items-center space-x-3">
                                    <div className="flex items-center border border-slate-200 rounded-lg">
                                        <button onClick={() => updateQuantity(item.productCode, -1)} className="p-1 hover:bg-slate-100"><Minus className="w-4 h-4" /></button>
                                        <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                                        <button onClick={() => updateQuantity(item.productCode, 1)} className="p-1 hover:bg-slate-100"><Plus className="w-4 h-4" /></button>
                                    </div>
                                    <button onClick={() => removeFromCart(item.productCode)} className="text-red-400 hover:text-red-600">
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                <div className="pt-4 border-t border-slate-100 mt-auto">
                    <div className="flex justify-between items-center mb-4">
                        <span className="text-slate-600">ยอดรวม</span>
                        <span className="text-2xl font-bold text-blue-600">{formatCurrency(totalAmount)}</span>
                    </div>
                    <button
                        onClick={handleCheckout}
                        disabled={cart.length === 0 || isCheckingOut}
                        className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold text-lg shadow-lg shadow-blue-200 hover:bg-blue-700 transition disabled:opacity-50 disabled:shadow-none"
                    >
                        {isCheckingOut ? 'กำลังบันทึก...' : 'ชำระเงิน'}
                    </button>
                </div>
            </div>

            {/* Overlay for mobile cart */}
            {showCart && (
                <div className="fixed inset-0 bg-black/20 z-10 md:hidden" onClick={() => setShowCart(false)} />
            )}
        </div>
    );
}

export default function POSSalesPage() {
    return (
        <Suspense fallback={<div className="p-8 text-center text-slate-500">กำลังโหลด...</div>}>
            <POSSalesContent />
        </Suspense>
    );
}
