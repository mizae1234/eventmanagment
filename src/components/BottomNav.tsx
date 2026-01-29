'use client';

import { useRole } from '@/contexts/RoleContext';
import { Role } from '@/lib/types';
import { cn } from '@/lib/utils';
import {
    LayoutDashboard,
    CalendarDays,
    ShoppingBag,
    Menu
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function BottomNav() {
    const { role } = useRole();
    const pathname = usePathname();

    if (!['coordinator', 'pc'].includes(role)) return null;

    const items = [
        { label: 'Home', href: '/', icon: LayoutDashboard },
        ...(role === 'coordinator' ? [{ label: 'Events', href: '/events', icon: CalendarDays }] : []),
        ...(role === 'pc' ? [{ label: 'POS', href: '/pos', icon: ShoppingBag }] : []),
        { label: 'Menu', href: '#menu', icon: Menu }, // Placeholder for more menu
    ];

    return (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-4 py-2 flex justify-around items-center z-50 md:hidden pb-safe">
            {items.map((item) => {
                const isActive = pathname === item.href;
                return (
                    <Link
                        key={item.label}
                        href={item.href}
                        className={cn(
                            "flex flex-col items-center justify-center space-y-1 w-16",
                            isActive ? "text-blue-600" : "text-slate-500"
                        )}
                    >
                        <item.icon className="w-6 h-6" />
                        <span className="text-[10px] font-medium">{item.label}</span>
                    </Link>
                );
            })}
        </div>
    );
}
