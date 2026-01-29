'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { cn, formatDate, formatCurrency } from '@/lib/utils';
import { useRole } from '@/contexts/RoleContext';
import { EventExpense, ExpenseCategory, ExpenseStatus, Event } from '@/lib/types';
import {
    Receipt,
    Plus,
    ChevronLeft,
    Plane,
    Home,
    UtensilsCrossed,
    Wallet,
    MoreHorizontal,
    CheckCircle,
    XCircle,
    Clock,
    FileText,
    X
} from 'lucide-react';

const CATEGORY_CONFIG: Record<ExpenseCategory, { icon: React.ElementType; label: string; color: string }> = {
    travel: { icon: Plane, label: 'ค่าเดินทาง', color: 'text-blue-600 bg-blue-50' },
    accommodation: { icon: Home, label: 'ค่าที่พัก', color: 'text-purple-600 bg-purple-50' },
    food: { icon: UtensilsCrossed, label: 'ค่าอาหาร', color: 'text-orange-600 bg-orange-50' },
    allowance: { icon: Wallet, label: 'ค่าเบี้ยเลี้ยง', color: 'text-green-600 bg-green-50' },
    other: { icon: MoreHorizontal, label: 'อื่นๆ', color: 'text-slate-600 bg-slate-50' },
};

const STATUS_CONFIG: Record<ExpenseStatus, { icon: React.ElementType; label: string; color: string }> = {
    draft: { icon: FileText, label: 'ร่าง', color: 'text-slate-600 bg-slate-100' },
    submitted: { icon: Clock, label: 'รออนุมัติ', color: 'text-yellow-600 bg-yellow-100' },
    approved: { icon: CheckCircle, label: 'อนุมัติแล้ว', color: 'text-green-600 bg-green-100' },
    rejected: { icon: XCircle, label: 'ถูกปฏิเสธ', color: 'text-red-600 bg-red-100' },
};

export default function EventExpensesPage() {
    const { role } = useRole();
    const [expenses, setExpenses] = useState<EventExpense[]>([]);
    const [events, setEvents] = useState<Event[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedEvent, setSelectedEvent] = useState<string>('');
    const [showModal, setShowModal] = useState(false);
    const [newExpense, setNewExpense] = useState({
        event_id: '',
        category: 'other' as ExpenseCategory,
        amount: 0,
        description: '',
    });

    useEffect(() => {
        fetchEvents();
        fetchExpenses();
    }, []);

    useEffect(() => {
        fetchExpenses();
    }, [selectedEvent]);

    const fetchEvents = async () => {
        try {
            const res = await fetch('/api/events');
            const data = await res.json();
            setEvents(data);
        } catch (error) {
            console.error('Error fetching events:', error);
        }
    };

    const fetchExpenses = async () => {
        setLoading(true);
        try {
            const url = selectedEvent
                ? `/api/event-expenses?event_id=${selectedEvent}`
                : '/api/event-expenses';
            const res = await fetch(url);
            const data = await res.json();
            setExpenses(data);
        } catch (error) {
            console.error('Error fetching expenses:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateExpense = async () => {
        try {
            const res = await fetch('/api/event-expenses', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...newExpense,
                    created_by: role,
                }),
            });

            if (res.ok) {
                setShowModal(false);
                setNewExpense({ event_id: '', category: 'other', amount: 0, description: '' });
                fetchExpenses();
                alert('บันทึกค่าใช้จ่ายเรียบร้อย');
            }
        } catch (error) {
            console.error('Error creating expense:', error);
        }
    };

    const handleStatusChange = async (expenseId: string, newStatus: ExpenseStatus) => {
        try {
            await fetch(`/api/event-expenses/${expenseId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus }),
            });
            fetchExpenses();
            alert(newStatus === 'approved' ? 'อนุมัติแล้ว' : 'ปฏิเสธแล้ว');
        } catch (error) {
            console.error('Error updating status:', error);
        }
    };

    const getEventName = (eventId: string) => {
        const event = events.find(e => e.id === eventId);
        return event?.name || 'ไม่ทราบอีเวนท์';
    };

    const totalApproved = expenses
        .filter(e => e.status === 'approved')
        .reduce((sum, e) => sum + e.amount, 0);

    const totalPending = expenses
        .filter(e => e.status === 'submitted')
        .reduce((sum, e) => sum + e.amount, 0);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center space-x-4">
                    <Link href="/events" className="p-2 hover:bg-slate-100 rounded-full">
                        <ChevronLeft className="w-6 h-6 text-slate-600" />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                            <Receipt className="w-7 h-7 text-blue-600" />
                            ค่าใช้จ่ายอีเวนท์
                        </h1>
                        <p className="text-slate-500 text-sm">จัดการค่าใช้จ่ายทุกอีเวนท์</p>
                    </div>
                </div>
                {(role === 'owner' || role === 'coordinator') && (
                    <button
                        onClick={() => setShowModal(true)}
                        className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 font-medium shadow-md"
                    >
                        <Plus className="w-5 h-5" />
                        เพิ่มค่าใช้จ่าย
                    </button>
                )}
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                    <p className="text-sm text-slate-500">รายการทั้งหมด</p>
                    <p className="text-2xl font-bold text-slate-800">{expenses.length}</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-green-200 shadow-sm">
                    <p className="text-sm text-green-600">อนุมัติแล้ว</p>
                    <p className="text-2xl font-bold text-green-700">{formatCurrency(totalApproved)}</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-yellow-200 shadow-sm">
                    <p className="text-sm text-yellow-600">รออนุมัติ</p>
                    <p className="text-2xl font-bold text-yellow-700">{formatCurrency(totalPending)}</p>
                </div>
            </div>

            {/* Filter */}
            <div className="bg-white p-4 rounded-xl border border-slate-200">
                <label className="text-sm font-medium text-slate-700">กรองตามอีเวนท์</label>
                <select
                    value={selectedEvent}
                    onChange={(e) => setSelectedEvent(e.target.value)}
                    className="mt-1 block w-full md:w-64 px-3 py-2 border border-slate-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                >
                    <option value="">ทั้งหมด</option>
                    {events.map(event => (
                        <option key={event.id} value={event.id}>{event.name}</option>
                    ))}
                </select>
            </div>

            {/* Expenses List */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-100 bg-slate-50">
                    <h3 className="font-semibold text-slate-800">รายการค่าใช้จ่าย</h3>
                </div>

                {loading ? (
                    <div className="p-8 text-center text-slate-500">กำลังโหลด...</div>
                ) : expenses.length === 0 ? (
                    <div className="p-8 text-center text-slate-500">
                        ยังไม่มีค่าใช้จ่าย สร้างรายการแรก
                    </div>
                ) : (
                    <div className="divide-y divide-slate-100">
                        {expenses.map((expense) => {
                            const CategoryIcon = CATEGORY_CONFIG[expense.category].icon;
                            const StatusIcon = STATUS_CONFIG[expense.status].icon;

                            return (
                                <div key={expense.id} className="p-4 hover:bg-slate-50 transition">
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-start gap-3">
                                            <div className={cn("p-2 rounded-lg", CATEGORY_CONFIG[expense.category].color)}>
                                                <CategoryIcon className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <p className="font-medium text-slate-800">{expense.description || 'ไม่ระบุ'}</p>
                                                <p className="text-sm text-slate-500">{getEventName(expense.event_id)}</p>
                                                <p className="text-xs text-slate-400 mt-1">
                                                    {CATEGORY_CONFIG[expense.category].label} • {formatDate(expense.created_at)}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-bold text-lg text-slate-800">{formatCurrency(expense.amount)}</p>
                                            <span className={cn(
                                                "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium mt-1",
                                                STATUS_CONFIG[expense.status].color
                                            )}>
                                                <StatusIcon className="w-3 h-3" />
                                                {STATUS_CONFIG[expense.status].label}
                                            </span>

                                            {/* Owner Actions */}
                                            {role === 'owner' && expense.status === 'submitted' && (
                                                <div className="flex gap-2 mt-2 justify-end">
                                                    <button
                                                        onClick={() => handleStatusChange(expense.id, 'approved')}
                                                        className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200"
                                                    >
                                                        อนุมัติ
                                                    </button>
                                                    <button
                                                        onClick={() => handleStatusChange(expense.id, 'rejected')}
                                                        className="text-xs px-2 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200"
                                                    >
                                                        ปฏิเสธ
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Create Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-6 w-full max-w-md m-4">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-bold text-slate-800">เพิ่มค่าใช้จ่าย</h3>
                            <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">เลือกอีเวนท์</label>
                                <select
                                    value={newExpense.event_id}
                                    onChange={(e) => setNewExpense({ ...newExpense, event_id: e.target.value })}
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                >
                                    <option value="">เลือกอีเวนท์</option>
                                    {events.map(event => (
                                        <option key={event.id} value={event.id}>{event.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">ประเภท</label>
                                <select
                                    value={newExpense.category}
                                    onChange={(e) => setNewExpense({ ...newExpense, category: e.target.value as ExpenseCategory })}
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                >
                                    {Object.entries(CATEGORY_CONFIG).map(([key, config]) => (
                                        <option key={key} value={key}>{config.label}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">จำนวนเงิน (บาท)</label>
                                <input
                                    type="number"
                                    value={newExpense.amount}
                                    onChange={(e) => setNewExpense({ ...newExpense, amount: parseFloat(e.target.value) || 0 })}
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                    placeholder="0.00"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">รายละเอียด</label>
                                <textarea
                                    value={newExpense.description}
                                    onChange={(e) => setNewExpense({ ...newExpense, description: e.target.value })}
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                    rows={3}
                                    placeholder="กรอกรายละเอียดค่าใช้จ่าย..."
                                />
                            </div>
                        </div>

                        <div className="flex gap-3 mt-6">
                            <button
                                onClick={() => setShowModal(false)}
                                className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
                            >
                                ยกเลิก
                            </button>
                            <button
                                onClick={handleCreateExpense}
                                disabled={!newExpense.event_id || newExpense.amount <= 0}
                                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                บันทึก
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
