export const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export function getStatusColor(status: string): string {
    switch (status) {
        case 'draft': return 'bg-slate-100 text-slate-700';
        case 'pending_approval': return 'bg-yellow-100 text-yellow-700';
        case 'approved': return 'bg-blue-100 text-blue-700';
        case 'packed': return 'bg-purple-100 text-purple-700';
        case 'in_transit': return 'bg-orange-100 text-orange-700';
        case 'delivered': return 'bg-cyan-100 text-cyan-700';
        case 'returned': return 'bg-indigo-100 text-indigo-700';
        case 'closed': return 'bg-green-100 text-green-700';
        case 'rejected': return 'bg-red-100 text-red-700';
        case 'active': return 'bg-green-100 text-green-700';
        case 'inactive': return 'bg-slate-100 text-slate-700';
        case 'pending': return 'bg-yellow-100 text-yellow-700';
        default: return 'bg-slate-100 text-slate-700';
    }
}

export function getThaiStatus(status: string): string {
    switch (status) {
        case 'draft': return 'ร่าง';
        case 'pending_approval': return 'รออนุมัติ';
        case 'approved': return 'อนุมัติแล้ว';
        case 'packed': return 'แพ็คแล้ว';
        case 'in_transit': return 'กำลังจัดส่ง';
        case 'delivered': return 'ถึงแล้ว';
        case 'returned': return 'คืนของแล้ว';
        case 'closed': return 'ปิดงาน';
        case 'rejected': return 'ปฏิเสธ';
        case 'active': return 'ใช้งาน';
        case 'inactive': return 'ไม่ใช้งาน';
        case 'pending': return 'รอดำเนินการ';
        case 'submitted': return 'ส่งแล้ว';
        case 'confirmed': return 'ยืนยันแล้ว';
        default: return status;
    }
}

