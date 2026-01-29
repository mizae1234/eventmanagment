'use client';

import { useRole } from '@/contexts/RoleContext';
import { Role } from '@/lib/types';
import { Check, ChevronsUpDown } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

const ROLES: { value: Role; label: string }[] = [
    { value: 'owner', label: '👑 Owner' },
    { value: 'coordinator', label: '📅 Event Coordinator' },
    { value: 'warehouse', label: '📦 Warehouse' },
    { value: 'pc', label: '🛒 PC (Staff)' },
    { value: 'accounting', label: '📊 Accounting' },
];

export default function RoleSwitcher() {
    const { role, setRole } = useRole();
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center space-x-2 px-3 py-2 rounded-md bg-slate-100 hover:bg-slate-200 transition-colors text-sm font-medium text-slate-700 w-full md:w-auto justify-between"
            >
                <span>{ROLES.find((r) => r.value === role)?.label}</span>
                <ChevronsUpDown className="w-4 h-4 text-slate-500 opacity-50" />
            </button>

            {isOpen && (
                <>
                    <div
                        className="fixed inset-0 z-10"
                        onClick={() => setIsOpen(false)}
                    />
                    <div className="absolute top-full mt-1 w-full md:w-56 right-0 bg-white rounded-md shadow-lg border border-slate-200 py-1 z-20">
                        {ROLES.map((r) => (
                            <button
                                key={r.value}
                                onClick={() => {
                                    setRole(r.value);
                                    setIsOpen(false);
                                }}
                                className={cn(
                                    "w-full text-left px-4 py-2 text-sm flex items-center justify-between hover:bg-slate-50",
                                    role === r.value ? "text-blue-600 bg-blue-50" : "text-slate-700"
                                )}
                            >
                                <span>{r.label}</span>
                                {role === r.value && <Check className="w-4 h-4" />}
                            </button>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}
