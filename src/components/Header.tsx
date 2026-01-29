'use client';

import RoleSwitcher from './RoleSwitcher';
import { usePathname } from 'next/navigation';
import { Menu } from 'lucide-react';

export default function Header({ onMenuClick }: { onMenuClick?: () => void }) {
    const pathname = usePathname();

    const getTitle = () => {
        if (pathname.startsWith('/events')) return 'Events';
        if (pathname.startsWith('/warehouse')) return 'Warehouse';
        if (pathname.startsWith('/pos')) return 'POS & Sales';
        if (pathname.startsWith('/accounting')) return 'Accounting';
        return 'Dashboard';
    };

    return (
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 sticky top-0 z-30">
            <div className="flex items-center">
                <button
                    onClick={onMenuClick}
                    className="mr-3 md:hidden p-2 text-slate-500 hover:bg-slate-100 rounded-md"
                >
                    <Menu className="w-5 h-5" />
                </button>
                <h2 className="text-lg font-semibold text-slate-800">{getTitle()}</h2>
            </div>
            <RoleSwitcher />
        </header>
    );
}
