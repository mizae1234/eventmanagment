export type Role = 'owner' | 'coordinator' | 'warehouse' | 'pc' | 'accounting';

// ========================
// Sales Channel Core
// ========================
export type ChannelType = 'event' | 'branch';

export interface SalesChannel {
  id: string;
  type: ChannelType;
  name: string;
  location: string;
  status: string;
}

// ========================
// Branch Types (NEW)
// ========================
export type BranchStatus = 'active' | 'inactive' | 'renovating';

export interface Branch {
  id: string;
  code: string;
  name: string;
  location: string;
  managerId?: string;
  managerName?: string;
  phone?: string;
  status: BranchStatus;
  createdAt: string;
  updatedAt: string;
}

export interface BranchStock {
  branchId: string;
  productCode: string;
  quantity: number;
  lastUpdated: string;
}

export interface BranchStockRequest {
  id: string;
  branchId: string;
  items: StockRequestItem[]; // Reuse existing item structure
  status: StockRequestStatus;
  createdAt: string;
  requestDate: string;
  approvedAt?: string;
  approvedBy?: string;
  rejectedAt?: string;
  rejectedBy?: string;
  notes?: string;
}

export type EventStatus =
  | 'draft'
  | 'pending_approval'
  | 'approved'
  | 'packed'
  | 'in_transit'
  | 'delivered'
  | 'returned'
  | 'closed'
  | 'rejected';

export type StockRequestStatus = 'pending' | 'approved' | 'rejected';

export type DeliveryStatus = 'pending' | 'in_transit' | 'delivered';

export interface Event {
  id: string;
  code: string;
  name: string;
  location: string;
  startDate: string; // ISO Date
  endDate: string;
  status: EventStatus;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  responsiblePersonId?: string;
  responsiblePersonName?: string;
}

export interface StockRequestItem {
  productCode: string;
  productName: string;
  size: string;
  quantity: number;
  packedQuantity?: number;
}

export interface StockRequest {
  id: string;
  eventId: string;
  items: StockRequestItem[];
  status: StockRequestStatus;
  createdAt: string;
  approvedAt?: string;
  approvedBy?: string;
  rejectedAt?: string;
  rejectedBy?: string;
}

export interface DeliveryNote {
  id: string;
  eventId: string;
  stockRequestId: string;

  // Note Info
  deliveryNoteNumber: string;
  preparedAt: string;
  preparedBy: string;

  // Transport Info
  trackingNumber?: string;
  transportProvider?: string;
  vehiclePlate?: string;

  // Driver Info
  driverName?: string;
  driverPhone?: string;

  // Status
  status: DeliveryStatus;
  dispatchedAt?: string;
  deliveredAt?: string;

  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Sale {
  id: string;
  eventId: string;
  productCode: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  soldAt: string;
}

export interface ReturnItem {
  productCode: string;
  soldQuantity: number;
  remainingQuantity: number;
  damagedQuantity: number;
  missingQuantity: number;
}

export interface ReturnSummary {
  id: string;
  eventId: string;
  items: ReturnItem[];
  submittedAt: string;
  confirmedAt?: string;
  confirmedBy?: string;
}

export interface Product {
  code: string;
  name: string;
  size: string;
  price: number;
}

// ========================
// Event Expense Types (NEW)
// ========================
export type ExpenseCategory = 'travel' | 'accommodation' | 'food' | 'allowance' | 'other';
export type ExpenseStatus = 'draft' | 'submitted' | 'approved' | 'rejected';

export interface EventExpense {
  id: string;
  event_id: string;
  category: ExpenseCategory;
  amount: number;
  description: string;
  receipt_url?: string;
  created_by: string;
  status: ExpenseStatus;
  created_at: string;
  updated_at: string;
}

// ========================
// Staff / HR Types (NEW)
// ========================
export type StaffRole = 'PC' | 'Supervisor' | 'Temp';
export type PaymentType = 'daily' | 'commission';

export interface Staff {
  id: string;
  name: string;
  role: StaffRole;
  phone: string;
  payment_type: PaymentType;
  daily_rate?: number;        // If payment_type is 'daily'
  commission_amount?: number; // Admin manually sets this per staff
  created_at: string;
  status: 'active' | 'inactive';
}

export interface EventStaff {
  id: string;
  event_id: string;
  staff_id: string;
  assigned_at: string;
  commission_override?: number; // Optional override per event
}

export interface Attendance {
  id: string;
  event_id: string;
  staff_id: string;
  date: string;
  hours_worked: number;
  notes?: string;
}

// ========================
// Stock Types (NEW)
// ========================
export type MovementType = 'warehouse_to_event' | 'event_to_warehouse' | 'adjustment' | 'warehouse_to_branch';

export interface WarehouseStock {
  product_code: string;
  quantity: number;
  reserved_quantity: number; // Reserved for approved events
  updated_at: string;
}

export interface EventStock {
  event_id: string;
  product_code: string;
  quantity: number;
  sold_quantity: number;
  returned_quantity: number;
  updated_at: string;
}

export interface StockMovement {
  id: string;
  movement_type: MovementType;
  product_code: string;
  quantity: number;
  from_location: string;
  to_location: string;

  // Polymorphic References
  channel_type?: ChannelType; // 'event' or 'branch'
  event_id?: string;          // If channel_type === 'event'
  branch_id?: string;         // If channel_type === 'branch'

  notes?: string;
  created_by: string;
  created_at: string;
}

// ========================
// Summary Views (for reports)
// ========================
export interface EventProfitSummary {
  event_id: string;
  event_name: string;
  total_sales: number;
  total_expenses: number;
  staff_cost: number;
  net_profit: number;
}

export interface StaffPayoutSummary {
  staff_id: string;
  staff_name: string;
  event_id: string;
  event_name: string;
  days_worked: number;
  hours_worked: number;
  base_payout: number;
  commission_payout: number;
  total_payout: number;
}

