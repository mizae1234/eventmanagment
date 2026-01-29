'use client';

import { useState, useEffect } from 'react';
import { formatDate } from '@/lib/utils';
import { useRole } from '@/contexts/RoleContext';
import { useConfirmModal } from '@/components/ui/ConfirmModal';
import { Event, Staff } from '@/lib/types';
import {
    UserCheck,
    Plus,
    CalendarDays,
    Users,
    X,
    CheckCircle
} from 'lucide-react';

interface EnrichedAssignment {
    id: string;
    event_id: string;
    staff_id: string;
    staff_name: string;
    staff_role: string;
    staff_phone: string;
    event_name: string;
    assigned_at: string;
}

export default function StaffAssignmentsPage() {
    const { role } = useRole();
    const { showSuccess, showError, showDelete, ModalComponent } = useConfirmModal();
    const [assignments, setAssignments] = useState<EnrichedAssignment[]>([]);
    const [events, setEvents] = useState<Event[]>([]);
    const [staffList, setStaffList] = useState<Staff[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedEvent, setSelectedEvent] = useState<string>('');
    const [showModal, setShowModal] = useState(false);
    const [newAssignment, setNewAssignment] = useState({
        event_id: '',
        staff_id: '',
    });

    useEffect(() => {
        fetchData();
    }, []);

    useEffect(() => {
        fetchAssignments();
    }, [selectedEvent]);

    const fetchData = async () => {
        try {
            const [eventsRes, staffRes] = await Promise.all([
                fetch('/api/events'),
                fetch('/api/staff?status=active'),
            ]);
            const eventsData = await eventsRes.json();
            const staffData = await staffRes.json();
            setEvents(eventsData);
            setStaffList(staffData);
        } catch (error) {
            console.error('Error fetching data:', error);
        }
    };

    const fetchAssignments = async () => {
        setLoading(true);
        try {
            const url = selectedEvent
                ? `/api/event-staff?event_id=${selectedEvent}`
                : '/api/event-staff';
            const res = await fetch(url);
            const data = await res.json();
            setAssignments(data);
        } catch (error) {
            console.error('Error fetching assignments:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAssign = async () => {
        try {
            const res = await fetch('/api/event-staff', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newAssignment),
            });

            if (res.ok) {
                setShowModal(false);
                setNewAssignment({ event_id: '', staff_id: '' });
                fetchAssignments();
                showSuccess('มอบหมายพนักงานเรียบร้อย');
            } else {
                const error = await res.json();
                showError(error.error || 'เกิดข้อผิดพลาด');
            }
        } catch (error) {
            console.error('Error assigning staff:', error);
            showError('เกิดข้อผิดพลาด');
        }
    };

    const handleUnassign = (eventId: string, staffId: string, staffName: string) => {
        showDelete({
            message: `ยกเลิกการมอบหมาย "${staffName}" หรือไม่?`,
            title: 'ยืนยันยกเลิกการมอบหมาย',
            onConfirm: async () => {
                try {
                    const res = await fetch('/api/event-staff', {
                        method: 'DELETE',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ event_id: eventId, staff_id: staffId }),
                    });
                    if (res.ok) {
                        fetchAssignments();
                        showSuccess('ยกเลิกการมอบหมายเรียบร้อย');
                    } else {
                        showError('ไม่สามารปยกเลิกได้');
                    }
                } catch (error) {
                    console.error('Error removing assignment:', error);
                    showError('เกิดข้อผิดพลาด');
                }
            },
        });
    };

    // Group assignments by event
    const groupedAssignments = assignments.reduce((acc, assignment) => {
        if (!acc[assignment.event_id]) {
            acc[assignment.event_id] = {
                event_name: assignment.event_name,
                staff: [],
            };
        }
        acc[assignment.event_id].staff.push(assignment);
        return acc;
    }, {} as Record<string, { event_name: string; staff: EnrichedAssignment[] }>);

    // Get already assigned staff IDs for selected event
    const assignedStaffIds = assignments
        .filter(a => a.event_id === newAssignment.event_id)
        .map(a => a.staff_id);

    return (
        <div className="space-y-6">
            {/* Confirm Modal */}
            {ModalComponent}

            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                        <UserCheck className="w-7 h-7 text-blue-600" />
                        มอบหมายพนักงาน
                    </h1>
                    <p className="text-slate-500 text-sm">จัดสรรพนักงานไปยังอีเวนท์</p>
                </div>
                {(role === 'owner' || role === 'coordinator') && (
                    <button
                        onClick={() => setShowModal(true)}
                        className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 font-medium shadow-md"
                    >
                        <Plus className="w-5 h-5" />
                        มอบหมายพนักงาน
                    </button>
                )}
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

            {/* Assignments List */}
            <div className="space-y-4">
                {loading ? (
                    <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-slate-500">
                        กำลังโหลด...
                    </div>
                ) : Object.keys(groupedAssignments).length === 0 ? (
                    <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-slate-500">
                        ยังไม่มีการมอบหมายพนักงาน
                    </div>
                ) : (
                    Object.entries(groupedAssignments).map(([eventId, data]) => (
                        <div key={eventId} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                            <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <CalendarDays className="w-5 h-5 text-blue-600" />
                                    <h3 className="font-semibold text-slate-800">{data.event_name}</h3>
                                </div>
                                <span className="text-sm text-slate-500 flex items-center gap-1">
                                    <Users className="w-4 h-4" />
                                    {data.staff.length} คน
                                </span>
                            </div>
                            <div className="divide-y divide-slate-100">
                                {data.staff.map((assignment) => (
                                    <div key={assignment.id} className="p-4 flex items-center justify-between hover:bg-slate-50">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                                                <CheckCircle className="w-5 h-5 text-green-600" />
                                            </div>
                                            <div>
                                                <p className="font-medium text-slate-800">{assignment.staff_name}</p>
                                                <p className="text-sm text-slate-500">
                                                    {assignment.staff_role} • {assignment.staff_phone}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <p className="text-xs text-slate-400">
                                                มอบหมายเมื่อ {formatDate(assignment.assigned_at)}
                                            </p>
                                            {(role === 'owner' || role === 'coordinator') && (
                                                <button
                                                    onClick={() => handleUnassign(assignment.event_id, assignment.staff_id, assignment.staff_name)}
                                                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                                                >
                                                    <X className="w-4 h-4" />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Assign Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-6 w-full max-w-md m-4">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-bold text-slate-800">มอบหมายพนักงานไปอีเวนท์</h3>
                            <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">เลือกอีเวนท์</label>
                                <select
                                    value={newAssignment.event_id}
                                    onChange={(e) => setNewAssignment({ ...newAssignment, event_id: e.target.value, staff_id: '' })}
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                >
                                    <option value="">เลือกอีเวนท์</option>
                                    {events.map(event => (
                                        <option key={event.id} value={event.id}>{event.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">เลือกพนักงาน</label>
                                <select
                                    value={newAssignment.staff_id}
                                    onChange={(e) => setNewAssignment({ ...newAssignment, staff_id: e.target.value })}
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                    disabled={!newAssignment.event_id}
                                >
                                    <option value="">เลือกพนักงาน</option>
                                    {staffList
                                        .filter(s => !assignedStaffIds.includes(s.id))
                                        .map(staff => (
                                            <option key={staff.id} value={staff.id}>
                                                {staff.name} ({staff.role})
                                            </option>
                                        ))}
                                </select>
                                {newAssignment.event_id && assignedStaffIds.length > 0 && (
                                    <p className="text-xs text-slate-500 mt-1">
                                        {assignedStaffIds.length} คนถูกมอบหมายแล้ว
                                    </p>
                                )}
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
                                onClick={handleAssign}
                                disabled={!newAssignment.event_id || !newAssignment.staff_id}
                                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                มอบหมาย
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
