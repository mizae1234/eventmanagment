'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { Branch, BranchStock, BranchStockRequest } from '@/lib/types';
import { Store, MapPin, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getThaiStatus } from '@/lib/api-helpers';

export default function BranchDetailPage() {
    const { id } = useParams() as { id: string };
    const [branch, setBranch] = useState<Branch | null>(null);
    const [stock, setStock] = useState<BranchStock[]>([]);
    const [requests, setRequests] = useState<BranchStockRequest[]>([]);
    const [activeTab, setActiveTab] = useState<'overview' | 'stock' | 'requests'>('overview');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const branchesRes = await fetch('/api/branches');
                const branches = await branchesRes.json();
                const found = branches.find((b: Branch) => b.id === id);
                setBranch(found || null);

                const stockRes = await fetch(`/api/branch-stock?branchId=${id}`);
                setStock(await stockRes.json());

                const reqRes = await fetch(`/api/branch-stock-requests?branchId=${id}`);
                setRequests(await reqRes.json());
            } catch (error) {
                console.error('Failed to fetch data', error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [id]);

    if (loading) return <div className="p-8 text-center text-slate-500">กำลังโหลดข้อมูลสาขา...</div>;
    if (!branch) return <div className="p-8 text-center text-red-500">ไม่พบสาขา</div>;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div className="flex items-start gap-4">
                    <div className="p-4 bg-blue-100 rounded-lg">
                        <Store className="w-8 h-8 text-blue-700" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-800">{branch.name}</h1>
                        <div className="flex items-center gap-4 mt-2 text-sm text-slate-500">
                            <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {branch.location}</span>
                            <span className="flex items-center gap-1"><User className="w-4 h-4" /> {branch.managerName || 'ไม่มีผู้จัดการ'}</span>
                        </div>
                    </div>
                    <div className="ml-auto">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${branch.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'
                            }`}>
                            {getThaiStatus(branch.status)}
                        </span>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-slate-200 space-x-6">
                <button
                    onClick={() => setActiveTab('overview')}
                    className={cn(
                        "pb-3 text-sm font-medium transition-colors border-b-2",
                        activeTab === 'overview' ? "border-blue-600 text-blue-600" : "border-transparent text-slate-500 hover:text-slate-700"
                    )}
                >
                    ภาพรวม
                </button>
                <button
                    onClick={() => setActiveTab('stock')}
                    className={cn(
                        "pb-3 text-sm font-medium transition-colors border-b-2",
                        activeTab === 'stock' ? "border-blue-600 text-blue-600" : "border-transparent text-slate-500 hover:text-slate-700"
                    )}
                >
                    สินค้าคงคลัง
                </button>
                <button
                    onClick={() => setActiveTab('requests')}
                    className={cn(
                        "pb-3 text-sm font-medium transition-colors border-b-2",
                        activeTab === 'requests' ? "border-blue-600 text-blue-600" : "border-transparent text-slate-500 hover:text-slate-700"
                    )}
                >
                    คำขอเบิกสินค้า
                </button>
            </div>

            {/* Content */}
            <div className="bg-white rounded-xl border border-slate-200 min-h-[400px]">
                {activeTab === 'overview' && (
                    <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
                            <div className="text-blue-600 text-sm font-medium mb-1">จำนวน SKU</div>
                            <div className="text-2xl font-bold text-slate-800">{stock.length}</div>
                        </div>
                        <div className="p-4 bg-purple-50 rounded-lg border border-purple-100">
                            <div className="text-purple-600 text-sm font-medium mb-1">สินค้าทั้งหมด</div>
                            <div className="text-2xl font-bold text-slate-800">
                                {stock.reduce((acc, s) => acc + s.quantity, 0)}
                            </div>
                        </div>
                        <div className="p-4 bg-orange-50 rounded-lg border border-orange-100">
                            <div className="text-orange-600 text-sm font-medium mb-1">รอดำเนินการ</div>
                            <div className="text-2xl font-bold text-slate-800">
                                {requests.filter(r => r.status === 'pending').length}
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'stock' && (
                    <table className="w-full">
                        <thead className="bg-slate-50 border-b border-slate-200">
                            <tr>
                                <th className="text-left px-6 py-3 text-sm font-medium text-slate-600">รหัสสินค้า</th>
                                <th className="text-right px-6 py-3 text-sm font-medium text-slate-600">คงเหลือ</th>
                                <th className="text-left px-6 py-3 text-sm font-medium text-slate-600">อัปเดตล่าสุด</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {stock.map((item) => (
                                <tr key={item.productCode} className="hover:bg-slate-50">
                                    <td className="px-6 py-3 text-sm slate-800 font-medium">{item.productCode}</td>
                                    <td className="px-6 py-3 text-sm slate-600 text-right">{item.quantity}</td>
                                    <td className="px-6 py-3 text-sm text-slate-400">
                                        {new Date(item.lastUpdated).toLocaleDateString('th-TH')}
                                    </td>
                                </tr>
                            ))}
                            {stock.length === 0 && (
                                <tr>
                                    <td colSpan={3} className="px-6 py-8 text-center text-slate-400">
                                        ไม่มีสินค้าคงคลัง
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                )}

                {activeTab === 'requests' && (
                    <div className="divide-y divide-slate-100">
                        {requests.map((req) => (
                            <div key={req.id} className="p-4 hover:bg-slate-50 flex justify-between items-center">
                                <div>
                                    <div className="font-medium text-slate-800">คำขอ #{req.id.slice(-6)}</div>
                                    <div className="text-sm text-slate-500">
                                        {new Date(req.createdAt).toLocaleDateString('th-TH')}
                                    </div>
                                    <div className="text-xs text-slate-400 mt-1">
                                        {req.items.length} รายการ
                                    </div>
                                </div>
                                <span className={cn(
                                    "px-3 py-1 rounded-full text-xs font-medium",
                                    req.status === 'approved' ? "bg-green-100 text-green-700" :
                                        req.status === 'rejected' ? "bg-red-100 text-red-700" :
                                            "bg-yellow-100 text-yellow-700"
                                )}>
                                    {getThaiStatus(req.status)}
                                </span>
                            </div>
                        ))}
                        {requests.length === 0 && (
                            <div className="px-6 py-8 text-center text-slate-400">
                                ไม่มีคำขอเบิกสินค้า
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
