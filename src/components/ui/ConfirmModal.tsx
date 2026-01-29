'use client';

import { X, AlertTriangle, CheckCircle, Info, AlertCircle, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ModalType = 'confirm' | 'success' | 'error' | 'warning' | 'info' | 'delete';

interface ConfirmModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    message: string;
    type?: ModalType;
    confirmText?: string;
    cancelText?: string;
    showCancel?: boolean;
    isLoading?: boolean;
}

const modalConfig: Record<ModalType, {
    icon: React.ElementType;
    iconBg: string;
    iconColor: string;
    confirmBg: string;
    confirmHover: string;
}> = {
    confirm: {
        icon: Info,
        iconBg: 'bg-blue-100',
        iconColor: 'text-blue-600',
        confirmBg: 'bg-blue-600',
        confirmHover: 'hover:bg-blue-700',
    },
    success: {
        icon: CheckCircle,
        iconBg: 'bg-green-100',
        iconColor: 'text-green-600',
        confirmBg: 'bg-green-600',
        confirmHover: 'hover:bg-green-700',
    },
    error: {
        icon: AlertCircle,
        iconBg: 'bg-red-100',
        iconColor: 'text-red-600',
        confirmBg: 'bg-red-600',
        confirmHover: 'hover:bg-red-700',
    },
    warning: {
        icon: AlertTriangle,
        iconBg: 'bg-yellow-100',
        iconColor: 'text-yellow-600',
        confirmBg: 'bg-yellow-600',
        confirmHover: 'hover:bg-yellow-700',
    },
    info: {
        icon: Info,
        iconBg: 'bg-blue-100',
        iconColor: 'text-blue-600',
        confirmBg: 'bg-blue-600',
        confirmHover: 'hover:bg-blue-700',
    },
    delete: {
        icon: Trash2,
        iconBg: 'bg-red-100',
        iconColor: 'text-red-600',
        confirmBg: 'bg-red-600',
        confirmHover: 'hover:bg-red-700',
    },
};

export function ConfirmModal({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    type = 'confirm',
    confirmText = 'ยืนยัน',
    cancelText = 'ยกเลิก',
    showCancel = true,
    isLoading = false,
}: ConfirmModalProps) {
    if (!isOpen) return null;

    const config = modalConfig[type];
    const Icon = config.icon;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 transform transition-all animate-in fade-in zoom-in-95 duration-200">
                {/* Close button */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
                >
                    <X className="w-5 h-5" />
                </button>

                {/* Content */}
                <div className="p-6">
                    {/* Icon */}
                    <div className="flex justify-center mb-4">
                        <div className={cn("p-3 rounded-full", config.iconBg)}>
                            <Icon className={cn("w-8 h-8", config.iconColor)} />
                        </div>
                    </div>

                    {/* Title */}
                    <h3 className="text-xl font-bold text-slate-800 text-center mb-2">
                        {title}
                    </h3>

                    {/* Message */}
                    <p className="text-slate-600 text-center mb-6 whitespace-pre-line">
                        {message}
                    </p>

                    {/* Actions */}
                    <div className={cn("flex gap-3", showCancel ? "justify-center" : "justify-center")}>
                        {showCancel && (
                            <button
                                onClick={onClose}
                                disabled={isLoading}
                                className="flex-1 max-w-[140px] px-4 py-2.5 border border-slate-300 text-slate-700 rounded-xl hover:bg-slate-50 font-medium transition-colors disabled:opacity-50"
                            >
                                {cancelText}
                            </button>
                        )}
                        <button
                            onClick={() => {
                                onConfirm();
                                if (type === 'success' || type === 'info' || type === 'error') {
                                    onClose();
                                }
                            }}
                            disabled={isLoading}
                            className={cn(
                                "flex-1 max-w-[140px] px-4 py-2.5 text-white rounded-xl font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2",
                                config.confirmBg,
                                config.confirmHover
                            )}
                        >
                            {isLoading && (
                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            )}
                            {confirmText}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

// Hook for easier usage
import { useState, useCallback } from 'react';

interface ModalState {
    isOpen: boolean;
    title: string;
    message: string;
    type: ModalType;
    confirmText: string;
    cancelText: string;
    showCancel: boolean;
    onConfirm: () => void;
}

export function useConfirmModal() {
    const [modalState, setModalState] = useState<ModalState>({
        isOpen: false,
        title: '',
        message: '',
        type: 'confirm',
        confirmText: 'ยืนยัน',
        cancelText: 'ยกเลิก',
        showCancel: true,
        onConfirm: () => { },
    });

    const showConfirm = useCallback((options: {
        title: string;
        message: string;
        type?: ModalType;
        confirmText?: string;
        cancelText?: string;
        onConfirm: () => void;
    }) => {
        setModalState({
            isOpen: true,
            title: options.title,
            message: options.message,
            type: options.type || 'confirm',
            confirmText: options.confirmText || 'ยืนยัน',
            cancelText: options.cancelText || 'ยกเลิก',
            showCancel: true,
            onConfirm: options.onConfirm,
        });
    }, []);

    const showAlert = useCallback((options: {
        title: string;
        message: string;
        type?: ModalType;
        confirmText?: string;
    }) => {
        setModalState({
            isOpen: true,
            title: options.title,
            message: options.message,
            type: options.type || 'info',
            confirmText: options.confirmText || 'ตกลง',
            cancelText: 'ยกเลิก',
            showCancel: false,
            onConfirm: () => { },
        });
    }, []);

    const showSuccess = useCallback((message: string, title: string = 'สำเร็จ') => {
        setModalState({
            isOpen: true,
            title,
            message,
            type: 'success',
            confirmText: 'ตกลง',
            cancelText: 'ยกเลิก',
            showCancel: false,
            onConfirm: () => { },
        });
    }, []);

    const showError = useCallback((message: string, title: string = 'เกิดข้อผิดพลาด') => {
        setModalState({
            isOpen: true,
            title,
            message,
            type: 'error',
            confirmText: 'ตกลง',
            cancelText: 'ยกเลิก',
            showCancel: false,
            onConfirm: () => { },
        });
    }, []);

    const showDelete = useCallback((options: {
        title?: string;
        message: string;
        onConfirm: () => void;
    }) => {
        setModalState({
            isOpen: true,
            title: options.title || 'ยืนยันการลบ',
            message: options.message,
            type: 'delete',
            confirmText: 'ลบ',
            cancelText: 'ยกเลิก',
            showCancel: true,
            onConfirm: options.onConfirm,
        });
    }, []);

    const closeModal = useCallback(() => {
        setModalState(prev => ({ ...prev, isOpen: false }));
    }, []);

    const ModalComponent = (
        <ConfirmModal
            isOpen={modalState.isOpen}
            onClose={closeModal}
            onConfirm={modalState.onConfirm}
            title={modalState.title}
            message={modalState.message}
            type={modalState.type}
            confirmText={modalState.confirmText}
            cancelText={modalState.cancelText}
            showCancel={modalState.showCancel}
        />
    );

    return {
        showConfirm,
        showAlert,
        showSuccess,
        showError,
        showDelete,
        closeModal,
        ModalComponent,
    };
}
