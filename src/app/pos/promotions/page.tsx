'use client';

import { useState, useEffect } from 'react';
import { useConfirmModal } from '@/components/ui/ConfirmModal';
import { cn, formatCurrency } from '@/lib/utils';
import {
    Tag,
    Plus,
    X,
    Calendar,
    Edit,
    Trash2,
    CheckCircle,
    AlertCircle,
    Search,
    Check,
    ShoppingCart,
    Gift,
    Percent
} from 'lucide-react';

interface Product {
    code: string;
    name: string;
    price: number;
    category?: string;
}

// Tier for spend-based promotions
interface SpendTier {
    minSpend: number;
    freebieCode: string;
    freebieQty: number;
}

interface PromotionConfig {
    // Type 1: buy_n_discount - ซื้อครบจำนวน ลดราคา
    qualifyingProducts?: string[];  // สินค้าที่เข้าร่วม
    minQuantity?: number;           // ซื้อขั้นต่ำกี่ชิ้น
    freeQuantity?: number;          // แถมกี่ชิ้น (ตัวถูกสุดฟรี)

    // Type 2: spend_get_freebie - ซื้อครบราคา ได้ของแถม (tiered)
    tiers?: SpendTier[];

    // Type 3: buy_get_freebie - ซื้อสินค้า แถมของ
    // Uses: qualifyingProducts, minQuantity
    freebieCode?: string;
    freebieQty?: number;

    // Legacy support
    buyItemCodes?: string[];
    buyItemCode?: string;
    buyQuantity?: number;
    getItemCode?: string;
    getQuantity?: number;
    minSpend?: number;
}

type PromotionType = 'buy_n_discount' | 'spend_get_freebie' | 'buy_get_freebie';

interface Promotion {
    id: string;
    code: string;
    name: string;
    description?: string;
    type: PromotionType;
    startDate: string;
    endDate?: string;
    isActive: boolean;
    config: PromotionConfig;
}

const PROMO_TYPES: { value: PromotionType; label: string; icon: typeof Tag; color: string; description: string }[] = [
    {
        value: 'buy_n_discount',
        label: 'ซื้อครบจำนวน ลดราคา',
        icon: Percent,
        color: 'purple',
        description: 'ซื้อ 2 จ่าย 1, ซื้อ 3 จ่าย 2 (ตัวถูกสุดฟรี)'
    },
    {
        value: 'spend_get_freebie',
        label: 'ซื้อครบราคา ได้ของแถม',
        icon: ShoppingCart,
        color: 'orange',
        description: 'ซื้อครบ 1000 รับถุงผ้า, ครบ 2000 รับพวงกุญแจ'
    },
    {
        value: 'buy_get_freebie',
        label: 'ซื้อสินค้า แถมของ',
        icon: Gift,
        color: 'green',
        description: 'ซื้อกางเกงรุ่น X แถมเข็มขัด'
    },
];

export default function PromotionPage() {
    const { showSuccess, showError, showDelete, ModalComponent } = useConfirmModal();
    const [promotions, setPromotions] = useState<Promotion[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingPromo, setEditingPromo] = useState<Promotion | null>(null);

    // Search filter for product list
    const [productSearch, setProductSearch] = useState('');

    // Form State
    const [formData, setFormData] = useState({
        code: '',
        name: '',
        description: '',
        type: 'buy_n_discount' as PromotionType,
        startDate: new Date().toISOString().split('T')[0],
        endDate: '',
        isActive: true,

        // Type 1: buy_n_discount
        qualifyingProducts: [] as string[],
        minQuantity: 2,
        freeQuantity: 1,

        // Type 2: spend_get_freebie (tiered)
        tiers: [{ minSpend: 1000, freebieCode: '', freebieQty: 1 }] as SpendTier[],

        // Type 3: buy_get_freebie
        freebieCode: '',
        freebieQty: 1,
    });

    useEffect(() => {
        fetchPromotions();
        fetchProducts();
    }, []);

    const fetchPromotions = async () => {
        try {
            const res = await fetch('/api/promotions');
            const data = await res.json();
            setPromotions(data);
        } catch (error) {
            console.error('Error fetching promotions:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchProducts = async () => {
        try {
            const res = await fetch('/api/products?status=active');
            const data = await res.json();
            setProducts(data);
        } catch (error) {
            console.error('Error fetching products:', error);
        }
    };

    const resetForm = () => {
        setFormData({
            code: '',
            name: '',
            description: '',
            type: 'buy_n_discount',
            startDate: new Date().toISOString().split('T')[0],
            endDate: '',
            isActive: true,
            qualifyingProducts: [],
            minQuantity: 2,
            freeQuantity: 1,
            tiers: [{ minSpend: 1000, freebieCode: '', freebieQty: 1 }],
            freebieCode: '',
            freebieQty: 1,
        });
        setProductSearch('');
    };

    const openCreateModal = () => {
        setEditingPromo(null);
        resetForm();
        setShowModal(true);
    };

    const handleEdit = (promo: Promotion) => {
        setEditingPromo(promo);

        // Map legacy types to new types
        let mappedType = promo.type as PromotionType;
        if (promo.type === 'buy_x_get_y' as PromotionType) mappedType = 'buy_get_freebie';
        if (promo.type === 'spend_x_get_y' as PromotionType) mappedType = 'spend_get_freebie';

        // Handle backward compatibility
        const qualifyingProducts = promo.config.qualifyingProducts ||
            promo.config.buyItemCodes ||
            (promo.config.buyItemCode ? [promo.config.buyItemCode] : []);

        const tiers = promo.config.tiers ||
            (promo.config.minSpend ? [{
                minSpend: promo.config.minSpend,
                freebieCode: promo.config.getItemCode || promo.config.freebieCode || '',
                freebieQty: promo.config.getQuantity || promo.config.freebieQty || 1
            }] : [{ minSpend: 1000, freebieCode: '', freebieQty: 1 }]);

        setFormData({
            code: promo.code,
            name: promo.name,
            description: promo.description || '',
            type: mappedType,
            startDate: promo.startDate ? new Date(promo.startDate).toISOString().split('T')[0] : '',
            endDate: promo.endDate ? new Date(promo.endDate).toISOString().split('T')[0] : '',
            isActive: promo.isActive,
            qualifyingProducts,
            minQuantity: promo.config.minQuantity || promo.config.buyQuantity || 2,
            freeQuantity: promo.config.freeQuantity || 1,
            tiers,
            freebieCode: promo.config.freebieCode || promo.config.getItemCode || '',
            freebieQty: promo.config.freebieQty || promo.config.getQuantity || 1,
        });
        setProductSearch('');
        setShowModal(true);
    };

    const handleDelete = (id: string, name: string) => {
        showDelete({
            title: 'ยืนยันการลบโปรโมชั่น',
            message: `ต้องการลบโปรโมชั่น "${name}" หรือไม่?`,
            onConfirm: async () => {
                try {
                    const res = await fetch(`/api/promotions/${id}`, { method: 'DELETE' });
                    if (res.ok) {
                        fetchPromotions();
                        showSuccess('ลบโปรโมชั่นเรียบร้อย');
                    } else {
                        showError('ไม่สามารถลบโปรโมชั่นได้');
                    }
                } catch (error) {
                    console.error('Error deleting promotion:', error);
                    showError('เกิดข้อผิดพลาด');
                }
            }
        });
    };

    const toggleProduct = (code: string) => {
        setFormData(prev => {
            const exists = prev.qualifyingProducts.includes(code);
            return {
                ...prev,
                qualifyingProducts: exists
                    ? prev.qualifyingProducts.filter(c => c !== code)
                    : [...prev.qualifyingProducts, code]
            };
        });
    };

    const selectAllFiltered = () => {
        const filteredCodes = filteredProducts.map(p => p.code);
        setFormData(prev => ({
            ...prev,
            qualifyingProducts: [...new Set([...prev.qualifyingProducts, ...filteredCodes])]
        }));
    };

    const clearAllSelected = () => {
        setFormData(prev => ({
            ...prev,
            qualifyingProducts: []
        }));
    };

    // Tier management for spend_get_freebie
    const addTier = () => {
        setFormData(prev => ({
            ...prev,
            tiers: [...prev.tiers, { minSpend: (prev.tiers[prev.tiers.length - 1]?.minSpend || 0) + 1000, freebieCode: '', freebieQty: 1 }]
        }));
    };

    const removeTier = (index: number) => {
        if (formData.tiers.length <= 1) return;
        setFormData(prev => ({
            ...prev,
            tiers: prev.tiers.filter((_, i) => i !== index)
        }));
    };

    const updateTier = (index: number, field: keyof SpendTier, value: string | number) => {
        setFormData(prev => ({
            ...prev,
            tiers: prev.tiers.map((tier, i) => i === index ? { ...tier, [field]: value } : tier)
        }));
    };

    const handleSave = async () => {
        if (!formData.code || !formData.name || !formData.startDate) {
            showError('กรุณากรอกข้อมูลที่จำเป็น (*) ให้ครบถ้วน');
            return;
        }

        // Construct config object based on type
        const config: PromotionConfig = {};

        if (formData.type === 'buy_n_discount') {
            if (formData.qualifyingProducts.length === 0) {
                showError('กรุณาเลือกสินค้าที่เข้าร่วมโปรโมชั่น (อย่างน้อย 1 รายการ)');
                return;
            }
            config.qualifyingProducts = formData.qualifyingProducts;
            config.minQuantity = Number(formData.minQuantity);
            config.freeQuantity = Number(formData.freeQuantity);
        }
        else if (formData.type === 'spend_get_freebie') {
            const validTiers = formData.tiers.filter(t => t.freebieCode);
            if (validTiers.length === 0) {
                showError('กรุณาเพิ่มขั้นบันไดของแถมอย่างน้อย 1 ระดับ');
                return;
            }
            config.tiers = validTiers;
        }
        else if (formData.type === 'buy_get_freebie') {
            if (formData.qualifyingProducts.length === 0 || !formData.freebieCode) {
                showError('กรุณาเลือกสินค้าที่เข้าร่วมและของแถม');
                return;
            }
            config.qualifyingProducts = formData.qualifyingProducts;
            config.minQuantity = Number(formData.minQuantity);
            config.freebieCode = formData.freebieCode;
            config.freebieQty = Number(formData.freebieQty);
        }

        const payload = {
            code: formData.code,
            name: formData.name,
            description: formData.description,
            type: formData.type,
            startDate: formData.startDate,
            endDate: formData.endDate || null,
            isActive: formData.isActive,
            config
        };

        try {
            const url = editingPromo ? `/api/promotions/${editingPromo.id}` : '/api/promotions';
            const method = editingPromo ? 'PUT' : 'POST';

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                setShowModal(false);
                fetchPromotions();
                showSuccess(editingPromo ? 'แก้ไขโปรโมชั่นเรียบร้อย' : 'สร้างโปรโมชั่นเรียบร้อย');
            } else {
                const err = await res.json();
                showError(err.error || 'บันทึกไม่สำเร็จ');
            }
        } catch (error) {
            console.error('Error saving promotion:', error);
            showError('เกิดข้อผิดพลาดในการบันทึก');
        }
    };

    // Filter products for selection
    const filteredProducts = products.filter(p =>
        p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
        p.code.toLowerCase().includes(productSearch.toLowerCase())
    );

    // Group products by category
    const productsByCategory = filteredProducts.reduce((acc, p) => {
        const cat = p.category || 'อื่นๆ';
        if (!acc[cat]) acc[cat] = [];
        acc[cat].push(p);
        return acc;
    }, {} as Record<string, Product[]>);

    // Get promo type info
    const getPromoTypeInfo = (type: PromotionType | string) => {
        // Map legacy types
        if (type === 'buy_x_get_y') type = 'buy_get_freebie';
        if (type === 'spend_x_get_y') type = 'spend_get_freebie';
        return PROMO_TYPES.find(t => t.value === type) || PROMO_TYPES[0];
    };

    // Get display text for qualifying products
    const getProductsText = (codes: string[]) => {
        if (codes.length === 0) return 'ยังไม่ได้เลือก';
        if (codes.length === 1) {
            const p = products.find(x => x.code === codes[0]);
            return p?.name || codes[0];
        }
        return `${codes.length} สินค้าที่เข้าร่วม`;
    };

    // Render promotion card summary
    const renderPromoSummary = (promo: Promotion) => {
        const config = promo.config;
        const typeInfo = getPromoTypeInfo(promo.type);

        // Handle legacy types
        const qualifyingProducts = config.qualifyingProducts || config.buyItemCodes ||
            (config.buyItemCode ? [config.buyItemCode] : []);

        if (promo.type === 'buy_n_discount') {
            return (
                <>
                    <div className="flex justify-between items-start">
                        <span>เงื่อนไข:</span>
                        <span className="font-medium text-slate-900 text-right">
                            ซื้อ {config.minQuantity} จ่าย {(config.minQuantity || 2) - (config.freeQuantity || 1)}
                        </span>
                    </div>
                    <div className="flex justify-between items-start">
                        <span>สินค้า:</span>
                        <span className="font-medium text-purple-600 text-right max-w-[60%]">
                            {getProductsText(qualifyingProducts)}
                        </span>
                    </div>
                </>
            );
        }

        if (promo.type === 'spend_get_freebie' || promo.type === 'spend_x_get_y' as PromotionType) {
            const tiers = config.tiers || (config.minSpend ? [{ minSpend: config.minSpend, freebieCode: config.getItemCode || config.freebieCode || '', freebieQty: config.getQuantity || 1 }] : []);
            return (
                <>
                    {tiers.slice(0, 2).map((tier, i) => (
                        <div key={i} className="flex justify-between items-start">
                            <span>ครบ {formatCurrency(tier.minSpend)}:</span>
                            <span className="font-medium text-green-600 text-right">
                                {tier.freebieQty} x {products.find(p => p.code === tier.freebieCode)?.name || tier.freebieCode}
                            </span>
                        </div>
                    ))}
                    {tiers.length > 2 && (
                        <div className="text-xs text-slate-400 text-right">
                            และอีก {tiers.length - 2} ขั้นบันได
                        </div>
                    )}
                </>
            );
        }

        if (promo.type === 'buy_get_freebie' || promo.type === 'buy_x_get_y' as PromotionType) {
            const freebieCode = config.freebieCode || config.getItemCode || '';
            const freebieQty = config.freebieQty || config.getQuantity || 1;
            return (
                <>
                    <div className="flex justify-between items-start">
                        <span>ซื้อ:</span>
                        <span className="font-medium text-slate-900 text-right max-w-[60%]">
                            {config.minQuantity || 1} x {getProductsText(qualifyingProducts)}
                        </span>
                    </div>
                    <div className="flex justify-between">
                        <span>แถมฟรี:</span>
                        <span className="font-medium text-green-600">
                            {freebieQty} x {products.find(p => p.code === freebieCode)?.name || freebieCode}
                        </span>
                    </div>
                </>
            );
        }

        return null;
    };

    return (
        <div className="space-y-6">
            {ModalComponent}

            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                        <Tag className="w-7 h-7 text-blue-600" />
                        จัดการโปรโมชั่น
                    </h1>
                    <p className="text-slate-500 text-sm">สร้างและจัดการแคมเปญส่งเสริมการขาย</p>
                </div>
                <button
                    onClick={openCreateModal}
                    className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 font-medium shadow-md"
                >
                    <Plus className="w-5 h-5" />
                    สร้างโปรโมชั่น
                </button>
            </div>

            {/* Promotion List */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {promotions.map((promo) => {
                    const typeInfo = getPromoTypeInfo(promo.type);
                    const TypeIcon = typeInfo.icon;

                    return (
                        <div key={promo.id} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                            <div className="p-5">
                                <div className="flex justify-between items-start mb-2">
                                    <span className={cn(
                                        "px-2 py-1 text-xs font-semibold rounded-full flex items-center gap-1",
                                        typeInfo.color === 'purple' && "bg-purple-100 text-purple-700",
                                        typeInfo.color === 'orange' && "bg-orange-100 text-orange-700",
                                        typeInfo.color === 'green' && "bg-green-100 text-green-700"
                                    )}>
                                        <TypeIcon className="w-3 h-3" />
                                        {typeInfo.label}
                                    </span>
                                    <div className="flex gap-1">
                                        <button
                                            onClick={() => handleEdit(promo)}
                                            className="p-1.5 text-slate-400 hover:text-blue-600 rounded-lg hover:bg-blue-50"
                                        >
                                            <Edit className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(promo.id, promo.name)}
                                            className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>

                                <h3 className="text-lg font-bold text-slate-800 mb-1">{promo.name}</h3>
                                <p className="text-sm text-slate-500 mb-4 line-clamp-2">{promo.description || '-'}</p>

                                <div className="space-y-2 text-sm text-slate-600 bg-slate-50 p-3 rounded-lg">
                                    {renderPromoSummary(promo)}
                                </div>

                                <div className="mt-4 flex items-center justify-between text-xs text-slate-500 border-t border-slate-100 pt-3">
                                    <div className="flex items-center gap-1">
                                        <Calendar className="w-3 h-3" />
                                        <span>{new Date(promo.startDate).toLocaleDateString('th-TH')}</span>
                                        {promo.endDate && <span> - {new Date(promo.endDate).toLocaleDateString('th-TH')}</span>}
                                    </div>
                                    <div className={cn("flex items-center gap-1", promo.isActive ? "text-green-600" : "text-slate-400")}>
                                        {promo.isActive ? <CheckCircle className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />}
                                        <span>{promo.isActive ? 'ใช้งาน' : 'ปิด'}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}

                {promotions.length === 0 && !loading && (
                    <div className="col-span-full py-12 text-center text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-300">
                        <Tag className="w-12 h-12 mx-auto mb-3 opacity-20" />
                        <p>ยังไม่มีโปรโมชั่น</p>
                        <button onClick={openCreateModal} className="text-blue-600 hover:underline mt-2 text-sm">
                            สร้างโปรโมชั่นแรกเลย
                        </button>
                    </div>
                )}
            </div>

            {/* Create/Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b border-slate-100 flex justify-between items-center sticky top-0 bg-white z-10">
                            <h3 className="text-xl font-bold text-slate-800">
                                {editingPromo ? 'แก้ไขโปรโมชั่น' : 'สร้างโปรโมชั่นใหม่'}
                            </h3>
                            <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <div className="p-6 space-y-6">
                            {/* Basic Info */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">รหัสโปรโมชั่น *</label>
                                        <input
                                            type="text"
                                            value={formData.code}
                                            onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                                            className="w-full border border-slate-300 rounded-lg px-3 py-2 uppercase"
                                            placeholder="Ex. BUY2PAY1"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">ชื่อโปรโมชั่น *</label>
                                        <input
                                            type="text"
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            className="w-full border border-slate-300 rounded-lg px-3 py-2"
                                            placeholder="Ex. ซื้อ 2 จ่าย 1"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">รายละเอียด</label>
                                    <textarea
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        className="w-full border border-slate-300 rounded-lg px-3 py-2 h-[108px] resize-none"
                                        placeholder="รายละเอียดเพิ่มเติม..."
                                    />
                                </div>
                            </div>

                            {/* Promo Type Selection */}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">ประเภทโปรโมชั่น</label>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                    {PROMO_TYPES.map((type) => {
                                        const TypeIcon = type.icon;
                                        const isSelected = formData.type === type.value;
                                        return (
                                            <button
                                                key={type.value}
                                                type="button"
                                                onClick={() => setFormData({ ...formData, type: type.value })}
                                                className={cn(
                                                    "p-4 rounded-lg border-2 text-left transition-all",
                                                    isSelected
                                                        ? type.color === 'purple' ? "border-purple-500 bg-purple-50"
                                                            : type.color === 'orange' ? "border-orange-500 bg-orange-50"
                                                                : "border-green-500 bg-green-50"
                                                        : "border-slate-200 hover:border-slate-300"
                                                )}
                                            >
                                                <div className={cn(
                                                    "flex items-center gap-2 font-semibold mb-1",
                                                    isSelected
                                                        ? type.color === 'purple' ? "text-purple-700"
                                                            : type.color === 'orange' ? "text-orange-700"
                                                                : "text-green-700"
                                                        : "text-slate-700"
                                                )}>
                                                    <TypeIcon className="w-4 h-4" />
                                                    {type.label}
                                                </div>
                                                <p className="text-xs text-slate-500">{type.description}</p>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Dates */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-lg">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">วันที่เริ่ม *</label>
                                    <input
                                        type="date"
                                        value={formData.startDate}
                                        onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                                        className="w-full border border-slate-300 rounded-lg px-3 py-2"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">วันที่สิ้นสุด</label>
                                    <input
                                        type="date"
                                        value={formData.endDate}
                                        onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                                        className="w-full border border-slate-300 rounded-lg px-3 py-2"
                                    />
                                </div>
                            </div>

                            {/* Type-specific Config */}
                            <div className="border border-slate-200 rounded-lg p-4">
                                <h4 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                                    <Tag className="w-4 h-4 text-blue-600" />
                                    เงื่อนไขโปรโมชั่น
                                </h4>

                                {/* Type 1: buy_n_discount */}
                                {formData.type === 'buy_n_discount' && (
                                    <div className="space-y-4">
                                        {/* Quantity config */}
                                        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                                            <p className="font-medium text-sm text-purple-700 mb-3">จำนวนที่ต้องซื้อและแถมฟรี</p>
                                            <div className="flex items-center gap-4">
                                                <div className="flex-1">
                                                    <label className="block text-xs text-slate-500 mb-1">ซื้อ (ชิ้น)</label>
                                                    <input
                                                        type="number"
                                                        min="2"
                                                        value={formData.minQuantity}
                                                        onChange={(e) => setFormData({ ...formData, minQuantity: Number(e.target.value) })}
                                                        className="w-full border border-slate-300 rounded-lg px-3 py-2"
                                                    />
                                                </div>
                                                <div className="text-2xl text-slate-300 pt-5">→</div>
                                                <div className="flex-1">
                                                    <label className="block text-xs text-slate-500 mb-1">ฟรี (ชิ้น)</label>
                                                    <input
                                                        type="number"
                                                        min="1"
                                                        max={formData.minQuantity - 1}
                                                        value={formData.freeQuantity}
                                                        onChange={(e) => setFormData({ ...formData, freeQuantity: Number(e.target.value) })}
                                                        className="w-full border border-slate-300 rounded-lg px-3 py-2"
                                                    />
                                                </div>
                                            </div>
                                            <p className="text-xs text-purple-600 mt-2">
                                                💡 ตัวอย่าง: ซื้อ {formData.minQuantity} จ่าย {formData.minQuantity - formData.freeQuantity} (ตัวถูกสุด {formData.freeQuantity} ชิ้นฟรี)
                                            </p>
                                        </div>

                                        {/* Product Selection */}
                                        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                                            <div className="flex items-center justify-between mb-3">
                                                <p className="font-medium text-sm text-slate-700">สินค้าที่เข้าร่วมโปรโมชั่น</p>
                                                <span className="text-xs bg-purple-200 text-purple-800 px-2 py-1 rounded-full">
                                                    เลือกแล้ว {formData.qualifyingProducts.length} รายการ
                                                </span>
                                            </div>

                                            <div className="flex gap-2 mb-3">
                                                <div className="flex-1 relative">
                                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                                    <input
                                                        type="text"
                                                        value={productSearch}
                                                        onChange={(e) => setProductSearch(e.target.value)}
                                                        placeholder="ค้นหาสินค้า..."
                                                        className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm"
                                                    />
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={selectAllFiltered}
                                                    className="px-3 py-2 text-xs bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                                                >
                                                    เลือกทั้งหมด
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={clearAllSelected}
                                                    className="px-3 py-2 text-xs border border-slate-300 bg-white text-slate-600 rounded-lg hover:bg-slate-50"
                                                >
                                                    ล้าง
                                                </button>
                                            </div>

                                            <div className="max-h-48 overflow-y-auto border border-slate-200 rounded-lg bg-white">
                                                {Object.entries(productsByCategory).map(([category, prods]) => (
                                                    <div key={category}>
                                                        <div className="sticky top-0 bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 border-b border-slate-200">
                                                            {category}
                                                        </div>
                                                        {prods.map(p => (
                                                            <label
                                                                key={p.code}
                                                                className={cn(
                                                                    "flex items-center gap-3 px-3 py-2 cursor-pointer hover:bg-slate-50 border-b border-slate-100 last:border-0",
                                                                    formData.qualifyingProducts.includes(p.code) && "bg-purple-50"
                                                                )}
                                                            >
                                                                <div className={cn(
                                                                    "w-5 h-5 rounded border-2 flex items-center justify-center transition-colors",
                                                                    formData.qualifyingProducts.includes(p.code)
                                                                        ? "bg-purple-600 border-purple-600"
                                                                        : "border-slate-300"
                                                                )}>
                                                                    {formData.qualifyingProducts.includes(p.code) && (
                                                                        <Check className="w-3 h-3 text-white" />
                                                                    )}
                                                                </div>
                                                                <input
                                                                    type="checkbox"
                                                                    checked={formData.qualifyingProducts.includes(p.code)}
                                                                    onChange={() => toggleProduct(p.code)}
                                                                    className="sr-only"
                                                                />
                                                                <div className="flex-1 min-w-0">
                                                                    <p className="text-sm font-medium text-slate-800 truncate">{p.name}</p>
                                                                    <p className="text-xs text-slate-500">{p.code} • {formatCurrency(p.price)}</p>
                                                                </div>
                                                            </label>
                                                        ))}
                                                    </div>
                                                ))}
                                                {filteredProducts.length === 0 && (
                                                    <div className="py-6 text-center text-slate-400 text-sm">
                                                        ไม่พบสินค้าที่ค้นหา
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Type 2: spend_get_freebie */}
                                {formData.type === 'spend_get_freebie' && (
                                    <div className="space-y-4">
                                        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                                            <div className="flex items-center justify-between mb-3">
                                                <p className="font-medium text-sm text-orange-700">ขั้นบันไดของแถม (Tiers)</p>
                                                <button
                                                    type="button"
                                                    onClick={addTier}
                                                    className="text-xs bg-orange-600 text-white px-3 py-1 rounded-lg hover:bg-orange-700"
                                                >
                                                    + เพิ่มขั้น
                                                </button>
                                            </div>

                                            <div className="space-y-3">
                                                {formData.tiers.map((tier, index) => (
                                                    <div key={index} className="flex items-center gap-3 bg-white p-3 rounded-lg border border-orange-200">
                                                        <div className="flex-1">
                                                            <label className="block text-xs text-slate-500 mb-1">ยอดซื้อขั้นต่ำ (บาท)</label>
                                                            <input
                                                                type="number"
                                                                min="0"
                                                                value={tier.minSpend}
                                                                onChange={(e) => updateTier(index, 'minSpend', Number(e.target.value))}
                                                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                                            />
                                                        </div>
                                                        <div className="text-slate-300 pt-5">→</div>
                                                        <div className="flex-1">
                                                            <label className="block text-xs text-slate-500 mb-1">ของแถม</label>
                                                            <select
                                                                value={tier.freebieCode}
                                                                onChange={(e) => updateTier(index, 'freebieCode', e.target.value)}
                                                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                                            >
                                                                <option value="">เลือกของแถม...</option>
                                                                {products.map(p => (
                                                                    <option key={p.code} value={p.code}>{p.name}</option>
                                                                ))}
                                                            </select>
                                                        </div>
                                                        <div className="w-20">
                                                            <label className="block text-xs text-slate-500 mb-1">จำนวน</label>
                                                            <input
                                                                type="number"
                                                                min="1"
                                                                value={tier.freebieQty}
                                                                onChange={(e) => updateTier(index, 'freebieQty', Number(e.target.value))}
                                                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                                            />
                                                        </div>
                                                        {formData.tiers.length > 1 && (
                                                            <button
                                                                type="button"
                                                                onClick={() => removeTier(index)}
                                                                className="text-red-500 hover:text-red-700 pt-5"
                                                            >
                                                                <X className="w-5 h-5" />
                                                            </button>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>

                                            <p className="text-xs text-orange-600 mt-3">
                                                💡 ลูกค้าสามารถเลือกรับของแถมได้ทุก tier ที่เข้าเงื่อนไข
                                            </p>
                                        </div>
                                    </div>
                                )}

                                {/* Type 3: buy_get_freebie */}
                                {formData.type === 'buy_get_freebie' && (
                                    <div className="space-y-4">
                                        {/* Product Selection */}
                                        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                                            <div className="flex items-center justify-between mb-3">
                                                <p className="font-medium text-sm text-slate-700">สินค้าที่ต้องซื้อ</p>
                                                <span className="text-xs bg-green-200 text-green-800 px-2 py-1 rounded-full">
                                                    เลือกแล้ว {formData.qualifyingProducts.length} รายการ
                                                </span>
                                            </div>

                                            <div className="flex gap-2 mb-3">
                                                <div className="flex-1 relative">
                                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                                    <input
                                                        type="text"
                                                        value={productSearch}
                                                        onChange={(e) => setProductSearch(e.target.value)}
                                                        placeholder="ค้นหาสินค้า..."
                                                        className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm"
                                                    />
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={selectAllFiltered}
                                                    className="px-3 py-2 text-xs bg-green-600 text-white rounded-lg hover:bg-green-700"
                                                >
                                                    เลือกทั้งหมด
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={clearAllSelected}
                                                    className="px-3 py-2 text-xs border border-slate-300 bg-white text-slate-600 rounded-lg hover:bg-slate-50"
                                                >
                                                    ล้าง
                                                </button>
                                            </div>

                                            <div className="max-h-40 overflow-y-auto border border-slate-200 rounded-lg bg-white">
                                                {Object.entries(productsByCategory).map(([category, prods]) => (
                                                    <div key={category}>
                                                        <div className="sticky top-0 bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 border-b border-slate-200">
                                                            {category}
                                                        </div>
                                                        {prods.map(p => (
                                                            <label
                                                                key={p.code}
                                                                className={cn(
                                                                    "flex items-center gap-3 px-3 py-2 cursor-pointer hover:bg-slate-50 border-b border-slate-100 last:border-0",
                                                                    formData.qualifyingProducts.includes(p.code) && "bg-green-50"
                                                                )}
                                                            >
                                                                <div className={cn(
                                                                    "w-5 h-5 rounded border-2 flex items-center justify-center transition-colors",
                                                                    formData.qualifyingProducts.includes(p.code)
                                                                        ? "bg-green-600 border-green-600"
                                                                        : "border-slate-300"
                                                                )}>
                                                                    {formData.qualifyingProducts.includes(p.code) && (
                                                                        <Check className="w-3 h-3 text-white" />
                                                                    )}
                                                                </div>
                                                                <input
                                                                    type="checkbox"
                                                                    checked={formData.qualifyingProducts.includes(p.code)}
                                                                    onChange={() => toggleProduct(p.code)}
                                                                    className="sr-only"
                                                                />
                                                                <div className="flex-1 min-w-0">
                                                                    <p className="text-sm font-medium text-slate-800 truncate">{p.name}</p>
                                                                    <p className="text-xs text-slate-500">{p.code} • {formatCurrency(p.price)}</p>
                                                                </div>
                                                            </label>
                                                        ))}
                                                    </div>
                                                ))}
                                                {filteredProducts.length === 0 && (
                                                    <div className="py-6 text-center text-slate-400 text-sm">
                                                        ไม่พบสินค้าที่ค้นหา
                                                    </div>
                                                )}
                                            </div>

                                            <div className="mt-3">
                                                <label className="block text-xs text-slate-500 mb-1">จำนวนขั้นต่ำที่ต้องซื้อ</label>
                                                <input
                                                    type="number"
                                                    min="1"
                                                    value={formData.minQuantity}
                                                    onChange={(e) => setFormData({ ...formData, minQuantity: Number(e.target.value) })}
                                                    className="w-24 border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                                />
                                            </div>
                                        </div>

                                        {/* Freebie Selection */}
                                        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                                            <p className="font-medium text-sm text-green-700 mb-3">ของแถมที่ได้รับ</p>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <div>
                                                    <label className="block text-xs text-slate-500 mb-1">เลือกของแถม</label>
                                                    <select
                                                        value={formData.freebieCode}
                                                        onChange={(e) => setFormData({ ...formData, freebieCode: e.target.value })}
                                                        className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                                    >
                                                        <option value="">เลือกของแถม...</option>
                                                        {products.map(p => (
                                                            <option key={p.code} value={p.code}>{p.name} ({formatCurrency(p.price)})</option>
                                                        ))}
                                                    </select>
                                                </div>
                                                <div>
                                                    <label className="block text-xs text-slate-500 mb-1">จำนวนของแถม</label>
                                                    <input
                                                        type="number"
                                                        min="1"
                                                        value={formData.freebieQty}
                                                        onChange={(e) => setFormData({ ...formData, freebieQty: Number(e.target.value) })}
                                                        className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Active Status */}
                            <div className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    id="isActive"
                                    checked={formData.isActive}
                                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                                    className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                                />
                                <label htmlFor="isActive" className="text-sm text-slate-700">เปิดใช้งานโปรโมชั่นนี้ทันที</label>
                            </div>
                        </div>

                        <div className="p-6 border-t border-slate-100 flex justify-end gap-3 bg-slate-50 sticky bottom-0 rounded-b-xl">
                            <button
                                onClick={() => setShowModal(false)}
                                className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-white font-medium"
                            >
                                ยกเลิก
                            </button>
                            <button
                                onClick={handleSave}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium shadow-sm"
                            >
                                {editingPromo ? 'บันทึกการแก้ไข' : 'สร้างโปรโมชั่น'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
