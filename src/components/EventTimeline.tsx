'use client';

import { EventStatus } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Check, Circle } from 'lucide-react';

const displaySteps: { status: EventStatus; label: string }[] = [
    { status: 'draft', label: 'ร่าง' },
    { status: 'pending_approval', label: 'รออนุมัติ' },
    { status: 'approved', label: 'อนุมัติแล้ว' },
    { status: 'packed', label: 'แพ็คแล้ว' },
    { status: 'in_transit', label: 'กำลังส่ง' },
    { status: 'delivered', label: 'พร้อมขาย' },
];

export default function EventTimeline({ currentStatus }: { currentStatus: EventStatus }) {
    const isPostDelivery = ['returned', 'closed', 'rejected'].includes(currentStatus);
    const currentStepIndex = displaySteps.findIndex(s => s.status === currentStatus);
    const activeIndex = isPostDelivery ? (currentStatus === 'rejected' ? 0 : displaySteps.length) : currentStepIndex;

    const progressWidth = Math.max(0, (activeIndex / (displaySteps.length - 1)) * 100);

    return (
        <div className="w-full overflow-x-auto pb-4">
            <div className="flex items-center min-w-[600px] justify-between relative">
                {/* Connecting Line */}
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-slate-200 -z-10" />
                <div
                    className={cn(
                        "absolute left-0 top-1/2 -translate-y-1/2 h-1 -z-10 transition-all duration-500",
                        currentStatus === 'rejected' ? "bg-red-500" : "bg-blue-500"
                    )}
                    style={{ width: `${progressWidth}%` }}
                />

                {displaySteps.map((step, index) => {
                    const isCompleted = index <= activeIndex;
                    const isCurrent = index === activeIndex && !isPostDelivery;

                    return (
                        <div key={step.status} className="flex flex-col items-center gap-2 bg-white px-2">
                            <div className={cn(
                                "w-8 h-8 rounded-full flex items-center justify-center border-2 transition-colors z-10",
                                isCompleted
                                    ? (currentStatus === 'rejected' ? "bg-red-500 border-red-500 text-white" : "bg-blue-600 border-blue-600 text-white")
                                    : "bg-white border-slate-300 text-slate-300",
                                isCurrent && "ring-4 ring-blue-100"
                            )}>
                                {isCompleted ? <Check className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
                            </div>
                            <span className={cn(
                                "text-xs font-medium whitespace-nowrap",
                                isCompleted ? (currentStatus === 'rejected' ? "text-red-600" : "text-blue-600") : "text-slate-400"
                            )}>
                                {step.label}
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
