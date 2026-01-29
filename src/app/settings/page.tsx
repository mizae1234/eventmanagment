'use client';

import { Settings, Database, Users, Package, Bell, Palette } from 'lucide-react';

export default function SettingsPage() {
    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                    <Settings className="w-7 h-7 text-blue-600" />
                    ตั้งค่าระบบ
                </h1>
                <p className="text-slate-500 text-sm">การตั้งค่าและปรับแต่งระบบ</p>
            </div>

            {/* Settings Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* Database */}
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition">
                    <div className="flex items-start gap-4">
                        <div className="p-3 bg-blue-100 rounded-lg">
                            <Database className="w-6 h-6 text-blue-600" />
                        </div>
                        <div className="flex-1">
                            <h3 className="font-semibold text-slate-800">ฐานข้อมูล</h3>
                            <p className="text-sm text-slate-500 mt-1">การเชื่อมต่อ PostgreSQL/Prisma</p>
                            <span className="inline-block mt-3 px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">
                                เชื่อมต่อแล้ว
                            </span>
                        </div>
                    </div>
                </div>

                {/* Users */}
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition">
                    <div className="flex items-start gap-4">
                        <div className="p-3 bg-purple-100 rounded-lg">
                            <Users className="w-6 h-6 text-purple-600" />
                        </div>
                        <div className="flex-1">
                            <h3 className="font-semibold text-slate-800">จัดการผู้ใช้</h3>
                            <p className="text-sm text-slate-500 mt-1">จัดการบัญชีและสิทธิ์ผู้ใช้</p>
                            <span className="inline-block mt-3 px-2 py-1 bg-yellow-100 text-yellow-700 text-xs rounded-full">
                                เร็วๆ นี้
                            </span>
                        </div>
                    </div>
                </div>

                {/* Products */}
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition">
                    <div className="flex items-start gap-4">
                        <div className="p-3 bg-orange-100 rounded-lg">
                            <Package className="w-6 h-6 text-orange-600" />
                        </div>
                        <div className="flex-1">
                            <h3 className="font-semibold text-slate-800">จัดการสินค้า</h3>
                            <p className="text-sm text-slate-500 mt-1">เพิ่ม/แก้ไข/ลบสินค้า</p>
                            <span className="inline-block mt-3 px-2 py-1 bg-yellow-100 text-yellow-700 text-xs rounded-full">
                                เร็วๆ นี้
                            </span>
                        </div>
                    </div>
                </div>

                {/* Notifications */}
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition">
                    <div className="flex items-start gap-4">
                        <div className="p-3 bg-red-100 rounded-lg">
                            <Bell className="w-6 h-6 text-red-600" />
                        </div>
                        <div className="flex-1">
                            <h3 className="font-semibold text-slate-800">การแจ้งเตือน</h3>
                            <p className="text-sm text-slate-500 mt-1">ตั้งค่าการแจ้งเตือน</p>
                            <span className="inline-block mt-3 px-2 py-1 bg-yellow-100 text-yellow-700 text-xs rounded-full">
                                เร็วๆ นี้
                            </span>
                        </div>
                    </div>
                </div>

                {/* Appearance */}
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition">
                    <div className="flex items-start gap-4">
                        <div className="p-3 bg-cyan-100 rounded-lg">
                            <Palette className="w-6 h-6 text-cyan-600" />
                        </div>
                        <div className="flex-1">
                            <h3 className="font-semibold text-slate-800">ธีมและการแสดงผล</h3>
                            <p className="text-sm text-slate-500 mt-1">ปรับแต่งหน้าตาระบบ</p>
                            <span className="inline-block mt-3 px-2 py-1 bg-yellow-100 text-yellow-700 text-xs rounded-full">
                                เร็วๆ นี้
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* System Info */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="font-semibold text-slate-800 mb-4">ข้อมูลระบบ</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                        <p className="text-slate-500">เวอร์ชั่น</p>
                        <p className="font-medium text-slate-800">1.0.0</p>
                    </div>
                    <div>
                        <p className="text-slate-500">Framework</p>
                        <p className="font-medium text-slate-800">Next.js 15</p>
                    </div>
                    <div>
                        <p className="text-slate-500">ฐานข้อมูล</p>
                        <p className="font-medium text-slate-800">PostgreSQL + Prisma</p>
                    </div>
                    <div>
                        <p className="text-slate-500">โหมด</p>
                        <p className="font-medium text-green-600">Production</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
