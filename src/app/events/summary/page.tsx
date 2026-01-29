'use client';

import { useState, useEffect } from 'react';
import { cn, formatCurrency, formatDate } from '@/lib/utils';
import { Event } from '@/lib/types';
import { getThaiStatus } from '@/lib/api-helpers';
import {
    BarChart3,
    TrendingUp,
    TrendingDown,
    DollarSign
} from 'lucide-react';

interface EventSummary {
    id: string;
    name: string;
    location: string;
    startDate: string;
    endDate: string;
    status: string;
    totalSales: number;
    totalExpenses: number;
    staffCount: number;
    itemsSold: number;
}

export default function EventSummaryPage() {
    const [summaries, setSummaries] = useState<EventSummary[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchSummaries();
    }, []);

    const fetchSummaries = async () => {
        setLoading(true);
        try {
            const [eventsRes, salesRes, expensesRes, staffRes] = await Promise.all([
                fetch('/api/events'),
                fetch('/api/sales'),
                fetch('/api/event-expenses'),
                fetch('/api/event-staff'),
            ]);

            const events: Event[] = await eventsRes.json();
            const sales = await salesRes.json();
            const expenses = await expensesRes.json();
            const staffAssignments = await staffRes.json();

            const enriched = events.map(event => {
                const eventSales = Array.isArray(sales)
                    ? sales.filter((s: { eventId: string }) => s.eventId === event.id)
                    : [];
                const eventExpenses = Array.isArray(expenses)
                    ? expenses.filter((e: { event_id: string; status: string }) => e.event_id === event.id && e.status === 'approved')
                    : [];
                const eventStaff = Array.isArray(staffAssignments)
                    ? staffAssignments.filter((s: { event_id: string }) => s.event_id === event.id)
                    : [];

                return {
                    id: event.id,
                    name: event.name,
                    location: event.location,
                    startDate: event.startDate,
                    endDate: event.endDate,
                    status: event.status,
                    totalSales: eventSales.reduce((sum: number, s: { totalAmount: number }) => sum + (s.totalAmount || 0), 0),
                    totalExpenses: eventExpenses.reduce((sum: number, e: { amount: number }) => sum + (e.amount || 0), 0),
                    staffCount: eventStaff.length,
                    itemsSold: eventSales.reduce((sum: number, s: { quantity: number }) => sum + (s.quantity || 0), 0),
                };
            });

            // Sort by start date descending
            enriched.sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());
            setSummaries(enriched);
        } catch (error) {
            console.error('Error fetching summaries:', error);
        } finally {
            setLoading(false);
        }
    };

    const totalSales = summaries.reduce((sum, s) => sum + s.totalSales, 0);
    const totalExpenses = summaries.reduce((sum, s) => sum + s.totalExpenses, 0);
    const totalProfit = totalSales - totalExpenses;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                    <BarChart3 className="w-7 h-7 text-blue-600" />
                    สรุปผลอีเวนท์
                </h1>
                <p className="text-slate-500 text-sm">ภาพรวมผลการดำเนินงานทุกอีเวนท์</p>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                    <p className="text-sm text-slate-500">อีเวนท์ทั้งหมด</p>
                    <p className="text-2xl font-bold text-slate-800">{summaries.length}</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-green-200 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-green-600">ยอดขายรวม</p>
                            <p className="text-2xl font-bold text-green-700">{formatCurrency(totalSales)}</p>
                        </div>
                        <TrendingUp className="w-8 h-8 text-green-500 opacity-50" />
                    </div>
                </div>
                <div className="bg-white p-5 rounded-xl border border-red-200 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-red-600">ค่าใช้จ่ายรวม</p>
                            <p className="text-2xl font-bold text-red-700">{formatCurrency(totalExpenses)}</p>
                        </div>
                        <TrendingDown className="w-8 h-8 text-red-500 opacity-50" />
                    </div>
                </div>
                <div className="bg-white p-5 rounded-xl border border-blue-200 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-blue-600">กำไรสุทธิ</p>
                            <p className={cn(
                                "text-2xl font-bold",
                                totalProfit >= 0 ? "text-blue-700" : "text-red-700"
                            )}>
                                {formatCurrency(totalProfit)}
                            </p>
                        </div>
                        <DollarSign className="w-8 h-8 text-blue-500 opacity-50" />
                    </div>
                </div>
            </div>

            {/* Events Table */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-100 bg-slate-50">
                    <h3 className="font-semibold text-slate-800">ผลการดำเนินงานรายอีเวนท์</h3>
                </div>

                {loading ? (
                    <div className="p-8 text-center text-slate-500">กำลังโหลด...</div>
                ) : summaries.length === 0 ? (
                    <div className="p-8 text-center text-slate-500">ไม่พบอีเวนท์</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-slate-50 text-sm text-slate-600">
                                <tr>
                                    <th className="text-left px-4 py-3 font-medium">อีเวนท์</th>
                                    <th className="text-left px-4 py-3 font-medium">ระยะเวลา</th>
                                    <th className="text-center px-4 py-3 font-medium">สถานะ</th>
                                    <th className="text-right px-4 py-3 font-medium">ขายได้</th>
                                    <th className="text-right px-4 py-3 font-medium">ยอดขาย</th>
                                    <th className="text-right px-4 py-3 font-medium">ค่าใช้จ่าย</th>
                                    <th className="text-right px-4 py-3 font-medium">กำไร</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {summaries.map((summary) => {
                                    const profit = summary.totalSales - summary.totalExpenses;
                                    return (
                                        <tr key={summary.id} className="hover:bg-slate-50">
                                            <td className="px-4 py-3">
                                                <div className="font-medium text-slate-800">{summary.name}</div>
                                                <div className="text-sm text-slate-500">{summary.location}</div>
                                            </td>
                                            <td className="px-4 py-3 text-sm text-slate-600">
                                                {formatDate(summary.startDate)} - {formatDate(summary.endDate)}
                                            </td>
                                            <td className="px-4 py-3 text-center">
                                                <span className={cn(
                                                    "px-2 py-1 rounded-full text-xs font-medium capitalize",
                                                    summary.status === 'closed' ? 'bg-slate-100 text-slate-600' :
                                                        summary.status === 'delivered' ? 'bg-green-100 text-green-600' :
                                                            summary.status === 'pending_approval' ? 'bg-yellow-100 text-yellow-600' :
                                                                'bg-blue-100 text-blue-600'
                                                )}>
                                                    {getThaiStatus(summary.status)}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-right text-slate-600">{summary.itemsSold} ชิ้น</td>
                                            <td className="px-4 py-3 text-right text-green-600 font-medium">
                                                {formatCurrency(summary.totalSales)}
                                            </td>
                                            <td className="px-4 py-3 text-right text-red-600">
                                                {formatCurrency(summary.totalExpenses)}
                                            </td>
                                            <td className={cn(
                                                "px-4 py-3 text-right font-bold",
                                                profit >= 0 ? "text-blue-600" : "text-red-600"
                                            )}>
                                                {formatCurrency(profit)}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
