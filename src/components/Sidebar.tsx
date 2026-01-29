'use client';

import { useRole } from '@/contexts/RoleContext';
import { Role } from '@/lib/types';
import { cn } from '@/lib/utils';
import {
    LayoutDashboard,
    CalendarDays,
    Package,
    ShoppingBag,
    FileText,
    LogOut,
    Truck,
    Receipt,
    BarChart3,
    Users,
    UserCheck,
    Wallet,
    Settings,
    ChevronDown,
    Boxes,
    History,
    ArrowLeftRight,
    ClipboardList,

    Store,
    Tag
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

interface MenuItem {
    label: string;
    href: string;
    icon: React.ElementType;
    roles: Role[];
}

interface MenuSection {
    id: string;
    label: string;
    icon: React.ElementType;
    roles: Role[];
    items: MenuItem[];
}

// Section-based menu structure (Thai)
const MENU_SECTIONS: MenuSection[] = [
    {
        id: 'system',
        label: 'ระบบ',
        icon: Settings,
        roles: ['owner', 'coordinator', 'warehouse', 'pc', 'accounting'],
        items: [
            { label: 'แดชบอร์ด', href: '/', icon: LayoutDashboard, roles: ['owner', 'coordinator', 'warehouse', 'pc', 'accounting'] },
            { label: 'ตั้งค่าระบบ', href: '/settings', icon: Settings, roles: ['owner'] },
        ]
    },
    {
        id: 'events',
        label: 'จัดการอีเวนท์',
        icon: CalendarDays,
        roles: ['owner', 'coordinator', 'pc'],
        items: [
            { label: 'รายการอีเวนท์', href: '/events', icon: CalendarDays, roles: ['owner', 'coordinator'] },
            { label: 'ค่าใช้จ่ายอีเวนท์', href: '/events/expenses', icon: Receipt, roles: ['owner', 'coordinator', 'accounting'] },
            { label: 'สรุปผลอีเวนท์', href: '/events/summary', icon: BarChart3, roles: ['owner', 'accounting'] },
        ]
    },
    {
        id: 'branch',
        label: 'จัดการสาขา',
        icon: Store,
        roles: ['owner', 'warehouse', 'coordinator'],
        items: [
            { label: 'รายการสาขา', href: '/branches', icon: Store, roles: ['owner', 'coordinator'] },
            { label: 'เบิกสินค้าสาขา', href: '/branches/requests', icon: ArrowLeftRight, roles: ['owner', 'warehouse'] },
        ]
    },
    {
        id: 'inventory',
        label: 'คลังสินค้า',
        icon: Package,
        roles: ['owner', 'warehouse'],
        items: [
            { label: 'ภาพรวมสต็อก', href: '/stock', icon: Boxes, roles: ['owner', 'warehouse'] },
            { label: 'โอนย้ายสินค้า', href: '/stock/movements', icon: ArrowLeftRight, roles: ['owner', 'warehouse'] },
            { label: 'ประวัติเคลื่อนไหว', href: '/stock/history', icon: History, roles: ['owner', 'warehouse'] },
        ]
    },
    {
        id: 'logistics',
        label: 'ขนส่งและจัดส่ง',
        icon: Truck,
        roles: ['owner', 'warehouse', 'pc'],
        items: [
            { label: 'ใบส่งสินค้า', href: '/warehouse/delivery', icon: Truck, roles: ['owner', 'warehouse'] },
            { label: 'รับคืน/ตรวจรับ', href: '/warehouse/returns', icon: ClipboardList, roles: ['owner', 'warehouse', 'pc'] },
        ]
    },
    {
        id: 'sale',
        label: 'ขายสินค้า',
        icon: ShoppingBag,
        roles: ['owner', 'pc'],
        items: [
            { label: 'หน้าขาย POS', href: '/pos', icon: ShoppingBag, roles: ['owner', 'pc'] },
            { label: 'โปรโมชั่น', href: '/pos/promotions', icon: Tag, roles: ['owner', 'pc'] },
        ]
    },
    {
        id: 'finance',
        label: 'การเงิน',
        icon: FileText,
        roles: ['owner', 'accounting'],
        items: [
            { label: 'บัญชี', href: '/accounting', icon: FileText, roles: ['owner', 'accounting'] },
            { label: 'กำไรตามอีเวนท์', href: '/accounting/profit', icon: BarChart3, roles: ['owner', 'accounting'] },
        ]
    },
    {
        id: 'hr',
        label: 'บุคลากร',
        icon: Users,
        roles: ['owner', 'coordinator'],
        items: [
            { label: 'รายชื่อพนักงาน', href: '/hr/staff', icon: Users, roles: ['owner', 'coordinator'] },
            { label: 'มอบหมายงาน', href: '/hr/assignments', icon: UserCheck, roles: ['owner', 'coordinator'] },
            { label: 'สรุปค่าจ้าง', href: '/hr/payout', icon: Wallet, roles: ['owner', 'accounting'] },
        ]
    },
];

export default function Sidebar({ className }: { className?: string }) {
    const { role } = useRole();
    const pathname = usePathname();

    // All sections expanded by default (per user request)
    const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>(
        MENU_SECTIONS.reduce((acc, section) => ({ ...acc, [section.id]: true }), {})
    );

    const toggleSection = (sectionId: string) => {
        setExpandedSections(prev => ({
            ...prev,
            [sectionId]: !prev[sectionId]
        }));
    };

    // Filter sections and items based on role
    const filteredSections = MENU_SECTIONS
        .filter(section => section.roles.includes(role))
        .map(section => ({
            ...section,
            items: section.items.filter(item => item.roles.includes(role))
        }))
        .filter(section => section.items.length > 0);

    // Get all menu items to check for specific matches
    const allMenuItems = MENU_SECTIONS.flatMap(s => s.items);

    const isActiveRoute = (href: string) => {
        if (href === '/') return pathname === '/';

        // Exact match
        if (pathname === href) return true;

        // Prefix match
        if (pathname.startsWith(href + '/')) {
            // ensure no better match exists
            const betterMatch = allMenuItems.find(item =>
                item.href !== href &&
                item.href.length > href.length &&
                (pathname === item.href || pathname.startsWith(item.href + '/'))
            );
            if (betterMatch) return false;
            return true;
        }

        return false;
    };

    return (
        <div className={cn("flex flex-col h-full bg-white border-r border-slate-200 text-slate-800 w-64 shadow-sm", className)}>
            {/* Logo */}
            <div className="p-6">
                <h1 className="text-2xl font-bold text-blue-900">
                    Saran Jeans
                </h1>
                <p className="text-slate-500 text-xs mt-1">ระบบจัดการร้านค้า</p>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-3 space-y-1 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200">
                {filteredSections.map((section) => (
                    <div key={section.id} className="mb-2">
                        {/* Section Header */}
                        <button
                            onClick={() => toggleSection(section.id)}
                            className="flex items-center justify-between w-full px-3 py-2 text-xs font-semibold text-slate-500 uppercase tracking-wider hover:text-blue-900 transition-colors"
                        >
                            <span className="flex items-center gap-2">
                                <section.icon className="w-4 h-4" />
                                {section.label}
                            </span>
                            <ChevronDown
                                className={cn(
                                    "w-4 h-4 transition-transform duration-200",
                                    expandedSections[section.id] ? "rotate-0" : "-rotate-90"
                                )}
                            />
                        </button>

                        {/* Section Items */}
                        <div className={cn(
                            "overflow-hidden transition-all duration-200",
                            expandedSections[section.id] ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
                        )}>
                            <div className="space-y-1 mt-1">
                                {section.items.map((item) => {
                                    const isActive = isActiveRoute(item.href);
                                    return (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            className={cn(
                                                "flex items-center px-3 py-2 ml-4 rounded-lg text-sm font-medium transition-all group",
                                                isActive
                                                    ? "bg-blue-900 text-white shadow-md shadow-blue-900/20"
                                                    : "text-slate-600 hover:bg-blue-50 hover:text-blue-900"
                                            )}
                                        >
                                            <item.icon className={cn(
                                                "w-4 h-4 mr-3",
                                                isActive ? "text-white" : "text-slate-400 group-hover:text-blue-900"
                                            )} />
                                            {item.label}
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                ))}
            </nav>

            {/* Footer */}
            <div className="p-4 border-t border-slate-100">
                <button className="flex items-center w-full px-3 py-2 text-sm text-slate-500 hover:bg-blue-50 hover:text-blue-900 rounded-lg transition-colors">
                    <LogOut className="w-5 h-5 mr-3" />
                    ออกจากระบบ
                </button>
            </div>
        </div>
    );
}
