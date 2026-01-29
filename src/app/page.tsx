'use client';

import { useRole } from '@/contexts/RoleContext';
import { useEvents } from '@/lib/hooks/useEvents';
import {
  Calendar,
  TrendingUp,
  AlertCircle,
  Truck
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { getStatusColor, getThaiStatus } from '@/lib/api-helpers';

const ROLE_NAMES: Record<string, string> = {
  owner: 'เจ้าของ',
  coordinator: 'ผู้ประสานงาน',
  warehouse: 'คลังสินค้า',
  pc: 'พนักงานขาย',
  accounting: 'บัญชี',
};

export default function Dashboard() {
  const { role } = useRole();
  const { events, isLoading } = useEvents();

  if (isLoading) return <div className="p-8 text-center text-slate-500">กำลังโหลด...</div>;

  const stats = [
    {
      label: 'อีเวนท์ทั้งหมด',
      value: events.length,
      icon: Calendar,
      color: 'bg-blue-500',
      roles: ['owner', 'warehouse', 'accounting']
    },
    {
      label: 'กำลังดำเนินการ',
      value: events.filter(e => ['approved', 'packed', 'delivered'].includes(e.status)).length,
      icon: TrendingUp,
      color: 'bg-green-500',
      roles: ['owner', 'coordinator', 'warehouse']
    },
    {
      label: 'รออนุมัติ',
      value: events.filter(e => e.status === 'pending_approval').length,
      icon: AlertCircle,
      color: 'bg-yellow-500',
      roles: ['owner', 'coordinator']
    },
    {
      label: 'กำลังจัดส่ง',
      value: events.filter(e => e.status === 'in_transit').length,
      icon: Truck,
      color: 'bg-orange-500',
      roles: ['owner', 'warehouse', 'pc']
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-800">สวัสดี, {ROLE_NAMES[role] || role} 👋</h1>
        <div className="text-sm text-slate-500">
          {new Date().toLocaleDateString('th-TH', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.filter(s => s.roles.includes(role)).map((stat) => (
          <div key={stat.label} className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex items-center space-x-4">
            <div className={cn("p-3 rounded-lg text-white", stat.color)}>
              <stat.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-slate-500">{stat.label}</p>
              <p className="text-2xl font-bold text-slate-800">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Events */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-slate-800">อีเวนท์ล่าสุด</h3>
          <Link href="/events" className="text-sm text-blue-600 hover:text-blue-700 font-medium">
            ดูทั้งหมด
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 text-sm">
                <th className="pb-3 font-medium">ชื่ออีเวนท์</th>
                <th className="pb-3 font-medium">สถานที่</th>
                <th className="pb-3 font-medium">วันที่</th>
                <th className="pb-3 font-medium">สถานะ</th>
                <th className="pb-3 font-medium text-right">ดำเนินการ</th>
              </tr>
            </thead>
            <tbody>
              {events.slice(0, 5).map((event) => (
                <tr key={event.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors">
                  <td className="py-3 pr-4">
                    <div className="font-medium text-slate-800">{event.name}</div>
                    <div className="text-xs text-slate-400 md:hidden">{event.location}</div>
                  </td>
                  <td className="py-3 text-slate-600 hidden md:table-cell">{event.location}</td>
                  <td className="py-3 text-slate-600 text-sm">
                    {new Date(event.startDate).toLocaleDateString('th-TH', { day: 'numeric', month: 'short' })}
                  </td>
                  <td className="py-3">
                    <span className={cn("px-2 py-1 rounded-full text-xs font-semibold", getStatusColor(event.status))}>
                      {getThaiStatus(event.status)}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <Link href={`/events/${event.id}`} className="text-sm text-blue-600 font-medium hover:underline">
                      รายละเอียด
                    </Link>
                  </td>
                </tr>
              ))}
              {events.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-500">
                    ไม่พบอีเวนท์ที่กำลังดำเนินการ
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
