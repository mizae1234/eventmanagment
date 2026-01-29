'use client';

import { useState, useEffect } from 'react';
import { cn, formatCurrency } from '@/lib/utils';
import { Event, Staff } from '@/lib/types';
import {
    Wallet,
    Users,
    Clock,
    DollarSign,
    Download
} from 'lucide-react';

interface EnrichedAssignment {
    id: string;
    event_id: string;
    staff_id: string;
    staff_name: string;
    staff_role: string;
    event_name: string;
    assigned_at: string;
}

interface PayoutSummary {
    staff_id: string;
    staff_name: string;
    staff_role: string;
    payment_type: string;
    daily_rate: number;
    commission_amount: number;
    events_assigned: number;
    estimated_days: number;
    total_payout: number;
}

export default function StaffPayoutPage() {
    const [summaries, setSummaries] = useState<PayoutSummary[]>([]);
    const [events, setEvents] = useState<Event[]>([]);
    const [staffList, setStaffList] = useState<Staff[]>([]);
    const [assignments, setAssignments] = useState<EnrichedAssignment[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedEvent, setSelectedEvent] = useState<string>('');

    useEffect(() => {
        fetchData();
    }, []);

    useEffect(() => {
        calculateSummaries();
    }, [staffList, assignments, events, selectedEvent]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [eventsRes, staffRes, assignmentsRes] = await Promise.all([
                fetch('/api/events'),
                fetch('/api/staff?status=active'),
                fetch('/api/event-staff'),
            ]);
            const eventsData = await eventsRes.json();
            const staffData = await staffRes.json();
            const assignmentsData = await assignmentsRes.json();

            setEvents(eventsData);
            setStaffList(staffData);
            setAssignments(assignmentsData);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    const calculateSummaries = () => {
        const filteredAssignments = selectedEvent
            ? assignments.filter(a => a.event_id === selectedEvent)
            : assignments;

        const summaryMap = new Map<string, PayoutSummary>();

        filteredAssignments.forEach(assignment => {
            const staff = staffList.find(s => s.id === assignment.staff_id);
            const event = events.find(e => e.id === assignment.event_id);
            if (!staff || !event) return;

            // Calculate event days
            const startDate = new Date(event.startDate);
            const endDate = new Date(event.endDate);
            const eventDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;

            if (!summaryMap.has(staff.id)) {
                summaryMap.set(staff.id, {
                    staff_id: staff.id,
                    staff_name: staff.name,
                    staff_role: staff.role,
                    payment_type: staff.payment_type,
                    daily_rate: staff.daily_rate || 0,
                    commission_amount: staff.commission_amount || 0,
                    events_assigned: 0,
                    estimated_days: 0,
                    total_payout: 0,
                });
            }

            const summary = summaryMap.get(staff.id)!;
            summary.events_assigned += 1;
            summary.estimated_days += eventDays;

            // Calculate payout based on payment type
            if (staff.payment_type === 'daily') {
                summary.total_payout += (staff.daily_rate || 0) * eventDays;
            } else {
                // Commission is set per event (admin manually sets)
                summary.total_payout += staff.commission_amount || 0;
            }
        });

        setSummaries(Array.from(summaryMap.values()));
    };

    const totalPayout = summaries.reduce((sum, s) => sum + s.total_payout, 0);
    const totalDays = summaries.reduce((sum, s) => sum + s.estimated_days, 0);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                        <Wallet className="w-7 h-7 text-blue-600" />
                        สรุปเงินเดือนพนักงาน
                    </h1>
                    <p className="text-slate-500 text-sm">คำนวณและตรวจสอบเงินเดือนพนักงาน</p>
                </div>
                <button
                    className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 font-medium shadow-md"
                    onClick={() => alert('ฟีเจอร์นี้กำลังพัฒนา')}
                >
                    <Download className="w-5 h-5" />
                    ส่งออก
                </button>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-slate-500">พนักงานทั้งหมด</p>
                            <p className="text-2xl font-bold text-slate-800">{summaries.length}</p>
                        </div>
                        <Users className="w-10 h-10 text-blue-500 opacity-50" />
                    </div>
                </div>
                <div className="bg-white p-5 rounded-xl border border-yellow-200 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-yellow-600">วันทำงานรวม</p>
                            <p className="text-2xl font-bold text-yellow-700">{totalDays}</p>
                        </div>
                        <Clock className="w-10 h-10 text-yellow-500 opacity-50" />
                    </div>
                </div>
                <div className="bg-white p-5 rounded-xl border border-green-200 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-green-600">ยอดจ่ายรวม</p>
                            <p className="text-2xl font-bold text-green-700">{formatCurrency(totalPayout)}</p>
                        </div>
                        <DollarSign className="w-10 h-10 text-green-500 opacity-50" />
                    </div>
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

            {/* Payout Table */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-100 bg-slate-50">
                    <h3 className="font-semibold text-slate-800">รายละเอียดเงินเดือน</h3>
                </div>

                {loading ? (
                    <div className="p-8 text-center text-slate-500">กำลังโหลด...</div>
                ) : summaries.length === 0 ? (
                    <div className="p-8 text-center text-slate-500">
                        ยังไม่มีการมอบหมายพนักงาน
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-slate-50 text-sm text-slate-600">
                                <tr>
                                    <th className="text-left px-4 py-3 font-medium">พนักงาน</th>
                                    <th className="text-left px-4 py-3 font-medium">ตำแหน่ง</th>
                                    <th className="text-left px-4 py-3 font-medium">รูปแบบการจ่าย</th>
                                    <th className="text-right px-4 py-3 font-medium">อีเวนท์</th>
                                    <th className="text-right px-4 py-3 font-medium">วัน</th>
                                    <th className="text-right px-4 py-3 font-medium">เรทค่าแรง</th>
                                    <th className="text-right px-4 py-3 font-medium">ยอดรวม</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {summaries.map((summary) => (
                                    <tr key={summary.staff_id} className="hover:bg-slate-50">
                                        <td className="px-4 py-3 font-medium text-slate-800">{summary.staff_name}</td>
                                        <td className="px-4 py-3">
                                            <span className={cn(
                                                "px-2 py-0.5 rounded-full text-xs font-medium",
                                                summary.staff_role === 'PC' ? 'text-blue-600 bg-blue-100' :
                                                    summary.staff_role === 'Supervisor' ? 'text-purple-600 bg-purple-100' :
                                                        'text-orange-600 bg-orange-100'
                                            )}>
                                                {summary.staff_role}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-slate-600">
                                            {summary.payment_type === 'daily' ? 'รายวัน' : 'คอมมิชชั่น'}
                                        </td>
                                        <td className="px-4 py-3 text-right text-slate-600">{summary.events_assigned}</td>
                                        <td className="px-4 py-3 text-right text-slate-600">{summary.estimated_days}</td>
                                        <td className="px-4 py-3 text-right text-slate-600">
                                            {summary.payment_type === 'daily'
                                                ? `${formatCurrency(summary.daily_rate)}/วัน`
                                                : formatCurrency(summary.commission_amount)
                                            }
                                        </td>
                                        <td className="px-4 py-3 text-right font-bold text-green-600">
                                            {formatCurrency(summary.total_payout)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot className="bg-slate-50 font-medium">
                                <tr>
                                    <td colSpan={4} className="px-4 py-3 text-right text-slate-600">รวม</td>
                                    <td className="px-4 py-3 text-right text-slate-800">{totalDays}</td>
                                    <td className="px-4 py-3"></td>
                                    <td className="px-4 py-3 text-right text-lg font-bold text-green-700">
                                        {formatCurrency(totalPayout)}
                                    </td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
