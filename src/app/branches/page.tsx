'use client';

import { useState, useEffect } from 'react';
import { Branch } from '@/lib/types';
import { Store, MapPin, Phone, User, Plus } from 'lucide-react';
import Link from 'next/link';
import { getThaiStatus } from '@/lib/api-helpers';

export default function BranchListPage() {
    const [branches, setBranches] = useState<Branch[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchBranches();
    }, []);

    const fetchBranches = async () => {
        try {
            const res = await fetch('/api/branches');
            const data = await res.json();
            setBranches(data);
        } catch (error) {
            console.error('Error fetching branches:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                        <Store className="w-7 h-7 text-blue-600" />
                        จัดการสาขา
                    </h1>
                    <p className="text-slate-500 text-sm">จัดการหน้าร้านและสาขาถาวร</p>
                </div>
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center gap-2">
                    <Plus className="w-4 h-4" />
                    เพิ่มสาขาใหม่
                </button>
            </div>

            {loading ? (
                <div className="text-center py-10 text-slate-500">กำลังโหลด...</div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {branches.map((branch) => (
                        <Link href={`/branches/${branch.id}`} key={branch.id}>
                            <div className="bg-white rounded-xl border border-slate-200 p-6 hover:shadow-md transition cursor-pointer group">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="p-3 bg-blue-50 rounded-lg group-hover:bg-blue-100 transition">
                                        <Store className="w-6 h-6 text-blue-600" />
                                    </div>
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${branch.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'
                                        }`}>
                                        {getThaiStatus(branch.status)}
                                    </span>
                                </div>
                                <h3 className="font-semibold text-slate-800 text-lg mb-1">
                                    {branch.code && <span className="text-sm text-slate-400 mr-2">{branch.code}</span>}
                                    {branch.name}
                                </h3>
                                <div className="space-y-2 text-sm text-slate-500">
                                    <div className="flex items-center gap-2">
                                        <MapPin className="w-4 h-4" />
                                        {branch.location}
                                    </div>
                                    {branch.managerName && (
                                        <div className="flex items-center gap-2">
                                            <User className="w-4 h-4" />
                                            {branch.managerName}
                                        </div>
                                    )}
                                    {branch.phone && (
                                        <div className="flex items-center gap-2">
                                            <Phone className="w-4 h-4" />
                                            {branch.phone}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </Link>
                    ))}

                    {branches.length === 0 && (
                        <div className="col-span-full text-center py-12 bg-white rounded-xl border border-dashed border-slate-300 text-slate-500">
                            <p>ยังไม่มีสาขา</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
