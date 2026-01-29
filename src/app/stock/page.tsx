'use client';

import { useState, useEffect, useRef } from 'react';
import { cn, formatCurrency } from '@/lib/utils';
import { useRole } from '@/contexts/RoleContext';
import { useConfirmModal } from '@/components/ui/ConfirmModal';
import * as XLSX from 'xlsx';
import {
    Boxes,
    Package,
    AlertTriangle,
    CheckCircle,
    TrendingUp,
    Plus,
    Pencil,
    Trash2,
    X,
    Filter,
    Search,
    Upload,
    Download,
    FileSpreadsheet,
    Gift,
    ChevronLeft,
    ChevronRight
} from 'lucide-react';

interface EnrichedStock {
    product_code: string;
    product_name: string;
    size: string;
    price: number;
    category: string;
    quantity: number;
    reserved_quantity: number;
    available_quantity: number;
}

interface Product {
    code: string;
    name: string;
    category: string;
    size: string;
    price: number;
    status?: string;
}

const ITEMS_PER_PAGE = 20;

const CATEGORIES = [
    { value: 'สินค้าขาย', label: 'สินค้าขาย', icon: Package, color: 'text-blue-600' },
    { value: 'อุปกรณ์', label: 'อุปกรณ์', icon: Boxes, color: 'text-orange-600' },
    { value: 'ของแถม', label: 'ของแถม', icon: Gift, color: 'text-pink-600' },
];

export default function StockOverviewPage() {
    const { role } = useRole();
    const { showConfirm, showSuccess, showError, showDelete, ModalComponent } = useConfirmModal();
    const [stock, setStock] = useState<EnrichedStock[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [categoryFilter, setCategoryFilter] = useState<string>('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Modal states
    const [showAddStockModal, setShowAddStockModal] = useState(false);
    const [showAddProductModal, setShowAddProductModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [editingItem, setEditingItem] = useState<EnrichedStock | null>(null);
    const [isImporting, setIsImporting] = useState(false);

    // Form data
    const [stockFormData, setStockFormData] = useState({
        product_code: '',
        quantity: 0,
    });

    const [productFormData, setProductFormData] = useState({
        code: '',
        name: '',
        category: 'สินค้าขาย',
        size: '',
        price: 0,
        quantity: 0,
    });

    useEffect(() => {
        fetchStock();
        fetchProducts();
    }, []);

    // Reset to page 1 when filters change
    useEffect(() => {
        setCurrentPage(1);
    }, [categoryFilter, searchTerm]);

    const fetchStock = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/stock');
            const data = await res.json();
            setStock(data);
        } catch (error) {
            console.error('Error fetching stock:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchProducts = async () => {
        try {
            const res = await fetch('/api/products');
            if (res.ok) {
                const data = await res.json();
                setProducts(data);
            }
        } catch (error) {
            console.error('Error fetching products:', error);
        }
    };

    const handleAddStock = async () => {
        try {
            const res = await fetch('/api/stock', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    product_code: stockFormData.product_code,
                    quantity: stockFormData.quantity,
                }),
            });
            if (res.ok) {
                fetchStock();
                setShowAddStockModal(false);
                setStockFormData({ product_code: '', quantity: 0 });
                showSuccess('เพิ่มสินค้าเข้าคลังเรียบร้อย');
            } else {
                const error = await res.json();
                showError(error.error || 'ไม่สามารถเพิ่มได้');
            }
        } catch (error) {
            console.error('Error adding stock:', error);
            showError('เกิดข้อผิดพลาดในการเพิ่มสินค้า');
        }
    };

    const handleAddProduct = async () => {
        if (!productFormData.code || !productFormData.name) {
            showError('กรุณากรอกรหัสสินค้าและชื่อสินค้า', 'ข้อมูลไม่ครบ');
            return;
        }
        try {
            // Create product first
            const productRes = await fetch('/api/products', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    code: productFormData.code,
                    name: productFormData.name,
                    category: productFormData.category,
                    size: productFormData.size,
                    price: productFormData.price,
                }),
            });

            if (!productRes.ok) {
                const error = await productRes.json();
                showError(error.error || 'ไม่สามารถสร้างสินค้าได้');
                return;
            }

            // If quantity > 0, add stock too
            if (productFormData.quantity > 0) {
                await fetch('/api/stock', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        product_code: productFormData.code,
                        quantity: productFormData.quantity,
                    }),
                });
            }

            fetchStock();
            fetchProducts();
            setShowAddProductModal(false);
            setProductFormData({ code: '', name: '', category: 'สินค้าขาย', size: '', price: 0, quantity: 0 });
            showSuccess('สร้างสินค้าใหม่เรียบร้อย');
        } catch (error) {
            console.error('Error adding product:', error);
            showError('เกิดข้อผิดพลาดในการสร้างสินค้า');
        }
    };

    const handleEditStock = async () => {
        if (!editingItem) return;
        try {
            const res = await fetch(`/api/stock/${editingItem.product_code}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ quantity: stockFormData.quantity }),
            });
            if (res.ok) {
                fetchStock();
                setShowEditModal(false);
                setEditingItem(null);
                showSuccess('บันทึกเรียบร้อย');
            } else {
                showError('ไม่สามารถบันทึกได้');
            }
        } catch (error) {
            console.error('Error updating stock:', error);
            showError('เกิดข้อผิดพลาดในการบันทึก');
        }
    };

    const handleDeleteStock = (productCode: string, productName: string) => {
        showDelete({
            message: `ต้องการลบ "${productName}" ออกจากคลังหรือไม่?`,
            onConfirm: async () => {
                try {
                    const res = await fetch(`/api/stock/${productCode}`, {
                        method: 'DELETE',
                    });
                    if (res.ok) {
                        fetchStock();
                        showSuccess('ลบสินค้าเรียบร้อย');
                    } else {
                        showError('ไม่สามารถลบได้');
                    }
                } catch (error) {
                    console.error('Error deleting stock:', error);
                    showError('เกิดข้อผิดพลาดในการลบ');
                }
            },
        });
    };

    const openEditModal = (item: EnrichedStock) => {
        setEditingItem(item);
        setStockFormData({ product_code: item.product_code, quantity: item.quantity });
        setShowEditModal(true);
    };

    // Excel Export
    const handleExport = () => {
        const exportData = stock.map(item => ({
            'รหัสสินค้า': item.product_code,
            'ชื่อสินค้า': item.product_name,
            'หมวดหมู่': item.category,
            'Size': item.size,
            'ราคา': item.price,
            'จำนวนทั้งหมด': item.quantity,
            'จำนวนจอง': item.reserved_quantity,
            'พร้อมขาย': item.available_quantity,
        }));

        const ws = XLSX.utils.json_to_sheet(exportData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Stock');

        // Set column widths
        ws['!cols'] = [
            { wch: 15 }, { wch: 30 }, { wch: 15 }, { wch: 10 },
            { wch: 12 }, { wch: 12 }, { wch: 12 }, { wch: 12 }
        ];

        const fileName = `stock_${new Date().toISOString().split('T')[0]}.xlsx`;
        XLSX.writeFile(wb, fileName);
        showSuccess(`ส่งออกไฟล์ ${fileName} เรียบร้อย`);
    };

    // Excel Import
    const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        showConfirm({
            title: 'นำเข้าข้อมูล',
            message: `ต้องการนำเข้าไฟล์ "${file.name}" หรือไม่?`,
            type: 'confirm',
            confirmText: 'นำเข้า',
            onConfirm: async () => {
                setIsImporting(true);

                try {
                    const data = await file.arrayBuffer();
                    const workbook = XLSX.read(data);
                    const worksheet = workbook.Sheets[workbook.SheetNames[0]];
                    const jsonData = XLSX.utils.sheet_to_json(worksheet);

                    let successCount = 0;
                    let errorCount = 0;

                    for (const row of jsonData as Record<string, unknown>[]) {
                        const code = String(row['รหัสสินค้า'] || row['code'] || '').trim();
                        const name = String(row['ชื่อสินค้า'] || row['name'] || '').trim();
                        const category = String(row['หมวดหมู่'] || row['category'] || 'สินค้าขาย').trim();
                        const size = String(row['Size'] || row['size'] || '').trim();
                        const price = Number(row['ราคา'] || row['price'] || 0);
                        const quantity = Number(row['จำนวน'] || row['จำนวนทั้งหมด'] || row['quantity'] || 0);

                        if (!code || !name) {
                            errorCount++;
                            continue;
                        }

                        try {
                            // Try to create product
                            const productRes = await fetch('/api/products', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ code, name, category, size, price }),
                            });

                            // If product created or already exists, add stock
                            if (productRes.ok || productRes.status === 400) {
                                if (quantity > 0) {
                                    await fetch('/api/stock', {
                                        method: 'POST',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify({ product_code: code, quantity }),
                                    });
                                }
                                successCount++;
                            } else {
                                errorCount++;
                            }
                        } catch {
                            errorCount++;
                        }
                    }

                    fetchStock();
                    fetchProducts();
                    showSuccess(`สำเร็จ: ${successCount} รายการ\nผิดพลาด: ${errorCount} รายการ`, 'นำเข้าเสร็จสิ้น');
                } catch (error) {
                    console.error('Import error:', error);
                    showError('เกิดข้อผิดพลาดในการนำเข้า');
                } finally {
                    setIsImporting(false);
                    if (fileInputRef.current) {
                        fileInputRef.current.value = '';
                    }
                }
            },
        });
    };

    // Download template
    const handleDownloadTemplate = () => {
        const templateData = [
            { 'รหัสสินค้า': 'JN-CB-L-28', 'ชื่อสินค้า': 'กางเกงยีนส์ Classic Blue', 'หมวดหมู่': 'สินค้าขาย', 'Size': '28', 'ราคา': 1190, 'จำนวน': 50 },
            { 'รหัสสินค้า': 'JN-CB-L-30', 'ชื่อสินค้า': 'กางเกงยีนส์ Classic Blue', 'หมวดหมู่': 'สินค้าขาย', 'Size': '30', 'ราคา': 1190, 'จำนวน': 50 },
            { 'รหัสสินค้า': 'EQ-HANGER-01', 'ชื่อสินค้า': 'ไม้แขวนเสื้อ', 'หมวดหมู่': 'อุปกรณ์', 'Size': '', 'ราคา': 35, 'จำนวน': 100 },
            { 'รหัสสินค้า': 'GF-KEYCHAIN-01', 'ชื่อสินค้า': 'พวงกุญแจ Jeans', 'หมวดหมู่': 'ของแถม', 'Size': '', 'ราคา': 0, 'จำนวน': 200 },
        ];

        const ws = XLSX.utils.json_to_sheet(templateData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Template');

        ws['!cols'] = [
            { wch: 15 }, { wch: 30 }, { wch: 15 }, { wch: 10 }, { wch: 12 }, { wch: 12 }
        ];

        XLSX.writeFile(wb, 'stock_import_template.xlsx');
    };

    // Filter stock by category and search
    const filteredStock = stock.filter(item => {
        const matchCategory = categoryFilter === 'all' || item.category === categoryFilter;
        const matchSearch = searchTerm === '' ||
            item.product_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.product_code.toLowerCase().includes(searchTerm.toLowerCase());
        return matchCategory && matchSearch;
    });

    // Pagination
    const totalPages = Math.ceil(filteredStock.length / ITEMS_PER_PAGE);
    const paginatedStock = filteredStock.slice(
        (currentPage - 1) * ITEMS_PER_PAGE,
        currentPage * ITEMS_PER_PAGE
    );

    // Separate by category (for display)
    const sellingProducts = paginatedStock.filter(s => s.category === 'สินค้าขาย');
    const equipment = paginatedStock.filter(s => s.category === 'อุปกรณ์');
    const freebies = paginatedStock.filter(s => s.category === 'ของแถม');

    const totalItems = stock.reduce((sum, s) => sum + s.quantity, 0);
    const totalReserved = stock.reduce((sum, s) => sum + s.reserved_quantity, 0);
    const totalAvailable = stock.reduce((sum, s) => sum + s.available_quantity, 0);
    const totalValue = stock.reduce((sum, s) => sum + (s.quantity * s.price), 0);

    const getStockStatus = (item: EnrichedStock) => {
        if (item.available_quantity <= 0) return { label: 'หมด', color: 'text-red-600 bg-red-100' };
        if (item.available_quantity < 20) return { label: 'เหลือน้อย', color: 'text-yellow-600 bg-yellow-100' };
        return { label: 'พร้อมขาย', color: 'text-green-600 bg-green-100' };
    };

    const canEdit = role === 'owner' || role === 'warehouse';

    const renderStockTable = (items: EnrichedStock[], title: string, icon: React.ReactNode) => {
        if (items.length === 0) return null;

        return (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center gap-2">
                    {icon}
                    <h3 className="font-semibold text-slate-800">{title} ({items.length} รายการ)</h3>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-slate-50 text-sm text-slate-600">
                            <tr>
                                <th className="text-left px-4 py-3 font-medium">ชื่อสินค้า</th>
                                <th className="text-left px-4 py-3 font-medium">รหัส</th>
                                <th className="text-left px-4 py-3 font-medium">Size</th>
                                <th className="text-right px-4 py-3 font-medium">ทั้งหมด</th>
                                <th className="text-right px-4 py-3 font-medium">จอง</th>
                                <th className="text-right px-4 py-3 font-medium">พร้อมขาย</th>
                                <th className="text-right px-4 py-3 font-medium">ราคา/ชิ้น</th>
                                <th className="text-center px-4 py-3 font-medium">สถานะ</th>
                                {canEdit && <th className="text-center px-4 py-3 font-medium">จัดการ</th>}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {items.map((item) => {
                                const status = getStockStatus(item);
                                return (
                                    <tr key={item.product_code} className="hover:bg-slate-50">
                                        <td className="px-4 py-3 font-medium text-slate-800">{item.product_name}</td>
                                        <td className="px-4 py-3 text-slate-500 font-mono text-sm">{item.product_code}</td>
                                        <td className="px-4 py-3 text-slate-600">{item.size || '-'}</td>
                                        <td className="px-4 py-3 text-right font-medium text-slate-800">{item.quantity}</td>
                                        <td className="px-4 py-3 text-right text-yellow-600">{item.reserved_quantity}</td>
                                        <td className="px-4 py-3 text-right font-bold text-green-600">{item.available_quantity}</td>
                                        <td className="px-4 py-3 text-right text-slate-600">{formatCurrency(item.price)}</td>
                                        <td className="px-4 py-3 text-center">
                                            <span className={cn("px-2 py-1 rounded-full text-xs font-medium", status.color)}>
                                                {status.label}
                                            </span>
                                        </td>
                                        {canEdit && (
                                            <td className="px-4 py-3 text-center">
                                                <div className="flex items-center justify-center gap-2">
                                                    <button
                                                        onClick={() => openEditModal(item)}
                                                        className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg"
                                                        title="แก้ไข"
                                                    >
                                                        <Pencil className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteStock(item.product_code, item.product_name)}
                                                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                                                        title="ลบ"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        )}
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        );
    };

    const renderPagination = () => {
        if (totalPages <= 1) return null;

        const pages = [];
        const maxVisiblePages = 5;
        let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
        const endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

        if (endPage - startPage + 1 < maxVisiblePages) {
            startPage = Math.max(1, endPage - maxVisiblePages + 1);
        }

        for (let i = startPage; i <= endPage; i++) {
            pages.push(i);
        }

        return (
            <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-slate-200">
                <div className="text-sm text-slate-500">
                    แสดง {((currentPage - 1) * ITEMS_PER_PAGE) + 1} - {Math.min(currentPage * ITEMS_PER_PAGE, filteredStock.length)} จาก {filteredStock.length} รายการ
                </div>
                <div className="flex items-center gap-1">
                    <button
                        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                        disabled={currentPage === 1}
                        className="p-2 rounded-lg hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <ChevronLeft className="w-4 h-4" />
                    </button>

                    {startPage > 1 && (
                        <>
                            <button
                                onClick={() => setCurrentPage(1)}
                                className="px-3 py-1 rounded-lg hover:bg-slate-100 text-sm"
                            >
                                1
                            </button>
                            {startPage > 2 && <span className="px-2 text-slate-400">...</span>}
                        </>
                    )}

                    {pages.map(page => (
                        <button
                            key={page}
                            onClick={() => setCurrentPage(page)}
                            className={cn(
                                "px-3 py-1 rounded-lg text-sm",
                                page === currentPage
                                    ? "bg-blue-600 text-white"
                                    : "hover:bg-slate-100"
                            )}
                        >
                            {page}
                        </button>
                    ))}

                    {endPage < totalPages && (
                        <>
                            {endPage < totalPages - 1 && <span className="px-2 text-slate-400">...</span>}
                            <button
                                onClick={() => setCurrentPage(totalPages)}
                                className="px-3 py-1 rounded-lg hover:bg-slate-100 text-sm"
                            >
                                {totalPages}
                            </button>
                        </>
                    )}

                    <button
                        onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                        disabled={currentPage === totalPages}
                        className="p-2 rounded-lg hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <ChevronRight className="w-4 h-4" />
                    </button>
                </div>
            </div>
        );
    };

    return (
        <div className="space-y-6">
            {/* Confirm Modal */}
            {ModalComponent}

            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                        <Boxes className="w-7 h-7 text-blue-600" />
                        คลังสินค้า
                    </h1>
                    <p className="text-slate-500 text-sm">จัดการสต๊อกสินค้าในคลัง</p>
                </div>
                {canEdit && (
                    <div className="flex flex-wrap gap-2">
                        <button
                            onClick={handleDownloadTemplate}
                            className="flex items-center gap-2 px-3 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 text-sm"
                        >
                            <FileSpreadsheet className="w-4 h-4" />
                            ดาวน์โหลดแม่แบบ
                        </button>
                        <button
                            onClick={() => fileInputRef.current?.click()}
                            disabled={isImporting}
                            className="flex items-center gap-2 px-3 py-2 border border-green-300 text-green-700 rounded-lg hover:bg-green-50 text-sm disabled:opacity-50"
                        >
                            <Upload className="w-4 h-4" />
                            {isImporting ? 'กำลังนำเข้า...' : 'นำเข้า Excel'}
                        </button>
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept=".xlsx,.xls"
                            onChange={handleImport}
                            className="hidden"
                        />
                        <button
                            onClick={handleExport}
                            className="flex items-center gap-2 px-3 py-2 border border-blue-300 text-blue-700 rounded-lg hover:bg-blue-50 text-sm"
                        >
                            <Download className="w-4 h-4" />
                            ส่งออก Excel
                        </button>
                        <button
                            onClick={() => setShowAddProductModal(true)}
                            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                        >
                            <Plus className="w-4 h-4" />
                            สร้างสินค้าใหม่
                        </button>
                        <button
                            onClick={() => setShowAddStockModal(true)}
                            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                        >
                            <Plus className="w-4 h-4" />
                            เพิ่มสินค้าเข้าคลัง
                        </button>
                    </div>
                )}
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-slate-500">สินค้าทั้งหมด</p>
                            <p className="text-2xl font-bold text-slate-800">{totalItems.toLocaleString()}</p>
                        </div>
                        <Package className="w-10 h-10 text-blue-500 opacity-50" />
                    </div>
                </div>
                <div className="bg-white p-5 rounded-xl border border-yellow-200 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-yellow-600">จองแล้ว</p>
                            <p className="text-2xl font-bold text-yellow-700">{totalReserved.toLocaleString()}</p>
                        </div>
                        <AlertTriangle className="w-10 h-10 text-yellow-500 opacity-50" />
                    </div>
                </div>
                <div className="bg-white p-5 rounded-xl border border-green-200 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-green-600">พร้อมขาย</p>
                            <p className="text-2xl font-bold text-green-700">{totalAvailable.toLocaleString()}</p>
                        </div>
                        <CheckCircle className="w-10 h-10 text-green-500 opacity-50" />
                    </div>
                </div>
                <div className="bg-white p-5 rounded-xl border border-purple-200 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-purple-600">มูลค่ารวม</p>
                            <p className="text-2xl font-bold text-purple-700">{formatCurrency(totalValue)}</p>
                        </div>
                        <TrendingUp className="w-10 h-10 text-purple-500 opacity-50" />
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4">
                <div className="flex items-center gap-2 flex-1">
                    <Search className="w-5 h-5 text-slate-400" />
                    <input
                        type="text"
                        placeholder="ค้นหาสินค้า..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="flex-1 border-0 focus:ring-0 text-sm"
                    />
                </div>
                <div className="flex items-center gap-2">
                    <Filter className="w-5 h-5 text-slate-400" />
                    <select
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                        className="border border-slate-200 rounded-lg px-3 py-2 text-sm"
                    >
                        <option value="all">ทุกหมวดหมู่</option>
                        {CATEGORIES.map(cat => (
                            <option key={cat.value} value={cat.value}>{cat.label}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Stock Tables by Category */}
            {loading ? (
                <div className="p-8 text-center text-slate-500">กำลังโหลด...</div>
            ) : filteredStock.length === 0 ? (
                <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-500">
                    ไม่พบสินค้า
                </div>
            ) : (
                <div className="space-y-6">
                    {(categoryFilter === 'all' || categoryFilter === 'สินค้าขาย') &&
                        renderStockTable(sellingProducts, 'สินค้าขาย (กางเกงยีนส์)',
                            <Package className="w-5 h-5 text-blue-600" />)}
                    {(categoryFilter === 'all' || categoryFilter === 'อุปกรณ์') &&
                        renderStockTable(equipment, 'อุปกรณ์',
                            <Boxes className="w-5 h-5 text-orange-600" />)}
                    {(categoryFilter === 'all' || categoryFilter === 'ของแถม') &&
                        renderStockTable(freebies, 'ของแถม',
                            <Gift className="w-5 h-5 text-pink-600" />)}

                    {/* Pagination */}
                    {renderPagination()}
                </div>
            )}

            {/* Add Stock Modal */}
            {showAddStockModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-bold text-slate-800">เพิ่มสินค้าเข้าคลัง</h3>
                            <button onClick={() => setShowAddStockModal(false)} className="text-slate-400 hover:text-slate-600">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">สินค้า</label>
                                <select
                                    value={stockFormData.product_code}
                                    onChange={(e) => setStockFormData({ ...stockFormData, product_code: e.target.value })}
                                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                                >
                                    <option value="">เลือกสินค้า</option>
                                    {products.map(p => (
                                        <option key={p.code} value={p.code}>{p.name} ({p.code})</option>
                                    ))}
                                </select>
                                {products.length === 0 && (
                                    <p className="text-sm text-orange-600 mt-1">ยังไม่มีสินค้าในระบบ กรุณาสร้างสินค้าใหม่ก่อน</p>
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">จำนวน</label>
                                <input
                                    type="number"
                                    value={stockFormData.quantity}
                                    onChange={(e) => setStockFormData({ ...stockFormData, quantity: parseInt(e.target.value) || 0 })}
                                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                                    min="0"
                                />
                            </div>
                            <div className="flex gap-3 pt-4">
                                <button
                                    onClick={() => setShowAddStockModal(false)}
                                    className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
                                >
                                    ยกเลิก
                                </button>
                                <button
                                    onClick={handleAddStock}
                                    disabled={!stockFormData.product_code}
                                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                                >
                                    เพิ่ม
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Add Product Modal */}
            {showAddProductModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-bold text-slate-800">สร้างสินค้าใหม่</h3>
                            <button onClick={() => setShowAddProductModal(false)} className="text-slate-400 hover:text-slate-600">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">รหัสสินค้า *</label>
                                <input
                                    type="text"
                                    value={productFormData.code}
                                    onChange={(e) => setProductFormData({ ...productFormData, code: e.target.value })}
                                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                                    placeholder="เช่น JN-CB-L-28"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">ชื่อสินค้า *</label>
                                <input
                                    type="text"
                                    value={productFormData.name}
                                    onChange={(e) => setProductFormData({ ...productFormData, name: e.target.value })}
                                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                                    placeholder="เช่น กางเกงยีนส์ Classic Blue"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">หมวดหมู่</label>
                                <select
                                    value={productFormData.category}
                                    onChange={(e) => setProductFormData({ ...productFormData, category: e.target.value })}
                                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                                >
                                    {CATEGORIES.map(cat => (
                                        <option key={cat.value} value={cat.value}>{cat.label}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Size</label>
                                    <input
                                        type="text"
                                        value={productFormData.size}
                                        onChange={(e) => setProductFormData({ ...productFormData, size: e.target.value })}
                                        className="w-full border border-slate-300 rounded-lg px-3 py-2"
                                        placeholder="เช่น 28, 30, 32"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">ราคา (บาท)</label>
                                    <input
                                        type="number"
                                        value={productFormData.price}
                                        onChange={(e) => setProductFormData({ ...productFormData, price: parseFloat(e.target.value) || 0 })}
                                        className="w-full border border-slate-300 rounded-lg px-3 py-2"
                                        min="0"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">จำนวนเริ่มต้น</label>
                                <input
                                    type="number"
                                    value={productFormData.quantity}
                                    onChange={(e) => setProductFormData({ ...productFormData, quantity: parseInt(e.target.value) || 0 })}
                                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                                    min="0"
                                    placeholder="0"
                                />
                                <p className="text-xs text-slate-500 mt-1">ถ้ากรอกจำนวน จะเพิ่มเข้าคลังทันที</p>
                            </div>
                            <div className="flex gap-3 pt-4">
                                <button
                                    onClick={() => setShowAddProductModal(false)}
                                    className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
                                >
                                    ยกเลิก
                                </button>
                                <button
                                    onClick={handleAddProduct}
                                    disabled={!productFormData.code || !productFormData.name}
                                    className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                                >
                                    สร้างสินค้า
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Edit Modal */}
            {showEditModal && editingItem && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-bold text-slate-800">แก้ไขจำนวนสินค้า</h3>
                            <button onClick={() => setShowEditModal(false)} className="text-slate-400 hover:text-slate-600">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="space-y-4">
                            <div className="bg-slate-50 p-3 rounded-lg">
                                <p className="font-medium text-slate-800">{editingItem.product_name}</p>
                                <p className="text-sm text-slate-500">{editingItem.product_code}</p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">จำนวน</label>
                                <input
                                    type="number"
                                    value={stockFormData.quantity}
                                    onChange={(e) => setStockFormData({ ...stockFormData, quantity: parseInt(e.target.value) || 0 })}
                                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                                    min="0"
                                />
                            </div>
                            <div className="flex gap-3 pt-4">
                                <button
                                    onClick={() => setShowEditModal(false)}
                                    className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
                                >
                                    ยกเลิก
                                </button>
                                <button
                                    onClick={handleEditStock}
                                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                                >
                                    บันทึก
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
