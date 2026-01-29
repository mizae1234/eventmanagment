'use client';

import { useState } from 'react';
import Header from './Header';
import Sidebar from './Sidebar';
import BottomNav from './BottomNav';
import { cn } from '@/lib/utils';
import { useRole } from '@/contexts/RoleContext';

export default function MainLayout({ children }: { children: React.ReactNode }) {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const { role } = useRole();

    // Mobile-first roles might prefer full screen without sidebar on desktop? 
    // No, user said "Desktop also available". So we keep Sidebar for everyone on Desktop.

    return (
        <div className="flex h-screen bg-slate-50 overflow-hidden">
            {/* Desktop Sidebar */}
            <Sidebar className="hidden md:flex flex-shrink-0" />

            {/* Mobile Sidebar (Drawer) */}
            {sidebarOpen && (
                <div className="fixed inset-0 z-40 md:hidden">
                    <div
                        className="fixed inset-0 bg-black/50"
                        onClick={() => setSidebarOpen(false)}
                    />
                    <Sidebar className="relative z-50 w-64 h-full shadow-xl" />
                </div>
            )}

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                <Header onMenuClick={() => setSidebarOpen(true)} />

                <main className={cn(
                    "flex-1 overflow-auto p-4 md:p-6 pb-20 md:pb-6", // pb-20 for BottomNav space on mobile
                    "scrollbar-hide"
                )}>
                    {children}
                </main>

                <BottomNav />
            </div>
        </div>
    );
}
