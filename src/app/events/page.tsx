'use client';

import { useEvents } from '@/lib/hooks/useEvents';
import { useRole } from '@/contexts/RoleContext';
import Link from 'next/link';
import { Plus, Search, MapPin, Calendar as CalendarIcon } from 'lucide-react';
import { cn, formatDate } from '@/lib/utils';
import { getStatusColor, getThaiStatus } from '@/lib/api-helpers';
import { useState } from 'react';

export default function EventsPage() {
    const { events, isLoading } = useEvents();
    const { role } = useRole();
    const [searchTerm, setSearchTerm] = useState('');

    const filteredEvents = events.filter(e =>
        e.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        e.location.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <h1 className="text-2xl font-bold text-slate-800">อีเวนท์ทั้งหมด</h1>

                {(role === 'coordinator' || role === 'owner') && (
                    <Link
                        href="/events/new"
                        className="inline-flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition w-full sm:w-auto font-medium"
                    >
                        <Plus className="w-5 h-5 mr-2" />
                        สร้างอีเวนท์ใหม่
                    </Link>
                )}
            </div>

            {/* Search & Filter */}
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                <input
                    type="text"
                    placeholder="ค้นหาอีเวนท์หรือสถานที่..."
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            {/* Event List */}
            {isLoading ? (
                <div className="text-center py-10 text-slate-500">กำลังโหลด...</div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredEvents.map((event) => (
                        <Link
                            key={event.id}
                            href={`/events/${event.id}`}
                            className="group bg-white rounded-xl shadow-sm border border-slate-200 p-5 hover:shadow-md transition-shadow flex flex-col h-full"
                        >
                            <div className="flex justify-between items-start mb-3">
                                <span className={cn("px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider", getStatusColor(event.status))}>
                                    {getThaiStatus(event.status)}
                                </span>
                                <span className="text-xs text-slate-400">สร้างเมื่อ {new Date(event.createdAt).toLocaleDateString('th-TH')}</span>
                            </div>

                            <h3 className="text-lg font-bold text-slate-800 mb-2 group-hover:text-blue-600 transition-colors">
                                {event.code && <span className="text-sm text-slate-400 font-normal mr-2">{event.code}</span>}
                                {event.name}
                            </h3>

                            <div className="space-y-2 text-sm text-slate-600 mt-auto">
                                <div className="flex items-center">
                                    <MapPin className="w-4 h-4 mr-2 text-slate-400" />
                                    {event.location}
                                </div>
                                <div className="flex items-center">
                                    <CalendarIcon className="w-4 h-4 mr-2 text-slate-400" />
                                    {formatDate(event.startDate)} - {formatDate(event.endDate)}
                                </div>
                            </div>
                        </Link>
                    ))}

                    {filteredEvents.length === 0 && (
                        <div className="col-span-full text-center py-12 bg-white rounded-xl border border-dashed border-slate-300 text-slate-500">
                            <p>ไม่พบอีเวนท์</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
