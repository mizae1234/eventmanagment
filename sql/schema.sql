-- ================================================================
-- Jeans Pop-up Management System
-- PostgreSQL Schema for PostgREST
-- Updated for Sales Channel Architecture (Event + Branch)
-- ================================================================

-- ========================
-- Core Tables
-- ========================

-- Events
CREATE TABLE events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    location VARCHAR(255) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'draft',
    -- Statuses: draft, pending_approval, approved, packed, in_transit, delivered, returned, closed, rejected
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by UUID,
    responsible_person_id UUID,
    responsible_person_name VARCHAR(255),
    
    CONSTRAINT valid_status CHECK (status IN (
        'draft', 'pending_approval', 'approved', 'packed', 
        'in_transit', 'delivered', 'returned', 'closed', 'rejected'
    ))
);

CREATE INDEX idx_events_status ON events(status);
CREATE INDEX idx_events_start_date ON events(start_date);
CREATE INDEX idx_events_responsible_person ON events(responsible_person_id);

-- Products (Master)
CREATE TABLE products (
    code VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    size VARCHAR(20),
    price DECIMAL(10,2) NOT NULL DEFAULT 0,
    category VARCHAR(50),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    status VARCHAR(20) NOT NULL DEFAULT 'active'
);

-- ========================
-- Branch Tables (NEW)
-- ========================

CREATE TABLE branches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    location VARCHAR(255) NOT NULL,
    manager_id UUID,        -- Reference to staff (optional)
    manager_name VARCHAR(255),
    phone VARCHAR(50),
    status VARCHAR(50) NOT NULL DEFAULT 'active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT valid_branch_status CHECK (status IN ('active', 'inactive', 'renovating'))
);

CREATE TABLE branch_stock (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    branch_id UUID NOT NULL REFERENCES branches(id),
    product_code VARCHAR(50) NOT NULL REFERENCES products(code),
    quantity INTEGER NOT NULL DEFAULT 0,
    last_updated TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE(branch_id, product_code),
    CONSTRAINT positive_branch_quantity CHECK (quantity >= 0)
);

CREATE TABLE branch_stock_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    branch_id UUID NOT NULL REFERENCES branches(id),
    status VARCHAR(50) NOT NULL DEFAULT 'pending',
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    request_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    approved_at TIMESTAMPTZ,
    approved_by VARCHAR(100),
    rejected_at TIMESTAMPTZ,
    rejected_by VARCHAR(100),

    CONSTRAINT valid_branch_req_status CHECK (status IN ('pending', 'approved', 'rejected'))
);

-- Note: We can reuse stock_request_items table if we make request_id generic, 
-- or create a specific one. For simplicity in PostgREST, we'll create a dedicated one
-- or duplicate the structure. Let's create a dedicated one for clarity in Phase 1.

CREATE TABLE branch_stock_request_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_id UUID NOT NULL REFERENCES branch_stock_requests(id) ON DELETE CASCADE,
    product_code VARCHAR(50) NOT NULL REFERENCES products(code),
    product_name VARCHAR(255),
    size VARCHAR(20),
    quantity INTEGER NOT NULL
);

-- ========================
-- Stock Tables
-- ========================

-- Warehouse Stock
CREATE TABLE warehouse_stock (
    product_code VARCHAR(50) PRIMARY KEY REFERENCES products(code),
    quantity INTEGER NOT NULL DEFAULT 0,
    reserved_quantity INTEGER NOT NULL DEFAULT 0,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    CONSTRAINT positive_quantity CHECK (quantity >= 0),
    CONSTRAINT positive_reserved CHECK (reserved_quantity >= 0)
);

-- Event Stock (per event)
CREATE TABLE event_stock (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES events(id),
    product_code VARCHAR(50) NOT NULL REFERENCES products(code),
    quantity INTEGER NOT NULL DEFAULT 0,
    sold_quantity INTEGER NOT NULL DEFAULT 0,
    returned_quantity INTEGER NOT NULL DEFAULT 0,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    UNIQUE(event_id, product_code)
);

CREATE INDEX idx_event_stock_event ON event_stock(event_id);

-- Stock Movements (Audit Log)
CREATE TABLE stock_movements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    movement_type VARCHAR(50) NOT NULL,
    -- Types: warehouse_to_event, event_to_warehouse, adjustment
    product_code VARCHAR(50) NOT NULL REFERENCES products(code),
    quantity INTEGER NOT NULL,
    from_location VARCHAR(100),
    to_location VARCHAR(100),
    -- Polymorphic Reference
    channel_type VARCHAR(20) DEFAULT 'event', -- 'event' or 'branch'
    event_id UUID REFERENCES events(id),
    branch_id UUID REFERENCES branches(id),
    
    notes TEXT,
    created_by VARCHAR(100),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    CONSTRAINT valid_movement_type CHECK (movement_type IN (
        'warehouse_to_event', 'event_to_warehouse', 'adjustment',
        'warehouse_to_branch', 'branch_to_warehouse'
    ))
);

CREATE INDEX idx_stock_movements_event ON stock_movements(event_id);
CREATE INDEX idx_stock_movements_product ON stock_movements(product_code);
CREATE INDEX idx_stock_movements_created ON stock_movements(created_at DESC);

-- Stock Requests
CREATE TABLE stock_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES events(id),
    status VARCHAR(50) NOT NULL DEFAULT 'pending',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    approved_at TIMESTAMPTZ,
    approved_by VARCHAR(100),
    rejected_at TIMESTAMPTZ,
    rejected_by VARCHAR(100),
    
    CONSTRAINT valid_status CHECK (status IN ('pending', 'approved', 'rejected'))
);

-- Stock Request Items
CREATE TABLE stock_request_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_id UUID NOT NULL REFERENCES stock_requests(id) ON DELETE CASCADE,
    product_code VARCHAR(50) NOT NULL REFERENCES products(code),
    product_name VARCHAR(255),
    size VARCHAR(20),
    quantity INTEGER NOT NULL,
    packed_quantity INTEGER DEFAULT 0
);

CREATE INDEX idx_stock_request_items_request ON stock_request_items(request_id);

-- ========================
-- Sales Tables
-- ========================

CREATE TABLE sales (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES events(id),
    product_code VARCHAR(50) NOT NULL REFERENCES products(code),
    quantity INTEGER NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    sold_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_sales_event ON sales(event_id);
CREATE INDEX idx_sales_sold_at ON sales(sold_at DESC);

-- ========================
-- Expense Tables
-- ========================

CREATE TABLE event_expenses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES events(id),
    category VARCHAR(50) NOT NULL,
    -- Categories: travel, accommodation, food, allowance, other
    amount DECIMAL(10,2) NOT NULL,
    description TEXT,
    receipt_url TEXT,
    created_by VARCHAR(100),
    status VARCHAR(50) NOT NULL DEFAULT 'draft',
    -- Statuses: draft, submitted, approved, rejected
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    CONSTRAINT valid_category CHECK (category IN (
        'travel', 'accommodation', 'food', 'allowance', 'other'
    )),
    CONSTRAINT valid_status CHECK (status IN (
        'draft', 'submitted', 'approved', 'rejected'
    ))
);

CREATE INDEX idx_event_expenses_event ON event_expenses(event_id);
CREATE INDEX idx_event_expenses_status ON event_expenses(status);

-- ========================
-- HR Tables
-- ========================

CREATE TABLE staff (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'PC',
    -- Roles: PC, Supervisor, Temp
    phone VARCHAR(50),
    payment_type VARCHAR(50) NOT NULL DEFAULT 'daily',
    -- Types: daily, commission
    daily_rate DECIMAL(10,2),
    commission_amount DECIMAL(10,2),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    status VARCHAR(20) NOT NULL DEFAULT 'active',
    
    CONSTRAINT valid_role CHECK (role IN ('PC', 'Supervisor', 'Temp')),
    CONSTRAINT valid_payment_type CHECK (payment_type IN ('daily', 'commission'))
);

CREATE INDEX idx_staff_status ON staff(status);

-- Event Staff Assignments
CREATE TABLE event_staff (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES events(id),
    staff_id UUID NOT NULL REFERENCES staff(id),
    assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    commission_override DECIMAL(10,2),
    
    UNIQUE(event_id, staff_id)
);

CREATE INDEX idx_event_staff_event ON event_staff(event_id);
CREATE INDEX idx_event_staff_staff ON event_staff(staff_id);

-- Attendance
CREATE TABLE attendance (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES events(id),
    staff_id UUID NOT NULL REFERENCES staff(id),
    date DATE NOT NULL,
    hours_worked DECIMAL(4,2) NOT NULL DEFAULT 8,
    notes TEXT,
    
    UNIQUE(event_id, staff_id, date)
);

CREATE INDEX idx_attendance_event ON attendance(event_id);

-- ========================
-- Delivery Tables
-- ========================

CREATE TABLE delivery_notes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES events(id),
    stock_request_id UUID REFERENCES stock_requests(id),
    delivery_note_number VARCHAR(100) NOT NULL UNIQUE,
    prepared_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    prepared_by VARCHAR(100),
    tracking_number VARCHAR(100),
    transport_provider VARCHAR(255),
    vehicle_plate VARCHAR(50),
    driver_name VARCHAR(255),
    driver_phone VARCHAR(50),
    status VARCHAR(50) NOT NULL DEFAULT 'pending',
    dispatched_at TIMESTAMPTZ,
    delivered_at TIMESTAMPTZ,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    CONSTRAINT valid_status CHECK (status IN ('pending', 'in_transit', 'delivered'))
);

CREATE INDEX idx_delivery_notes_event ON delivery_notes(event_id);
CREATE INDEX idx_delivery_notes_status ON delivery_notes(status);

-- Return Summaries
CREATE TABLE return_summaries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES events(id),
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    confirmed_at TIMESTAMPTZ,
    confirmed_by VARCHAR(100)
);

CREATE TABLE return_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    return_summary_id UUID NOT NULL REFERENCES return_summaries(id) ON DELETE CASCADE,
    product_code VARCHAR(50) NOT NULL REFERENCES products(code),
    sold_quantity INTEGER NOT NULL DEFAULT 0,
    remaining_quantity INTEGER NOT NULL DEFAULT 0,
    damaged_quantity INTEGER NOT NULL DEFAULT 0,
    missing_quantity INTEGER NOT NULL DEFAULT 0
);

-- ========================
-- Views for Reports
-- ========================

-- Event Profit Summary View
CREATE OR REPLACE VIEW event_profit_summary AS
SELECT 
    e.id AS event_id,
    e.name AS event_name,
    e.location,
    e.start_date,
    e.end_date,
    e.status,
    COALESCE(s.total_sales, 0) AS total_sales,
    COALESCE(ex.total_expenses, 0) AS total_expenses,
    COALESCE(sc.staff_cost, 0) AS staff_cost,
    COALESCE(s.total_sales, 0) - COALESCE(ex.total_expenses, 0) - COALESCE(sc.staff_cost, 0) AS net_profit
FROM events e
LEFT JOIN (
    SELECT event_id, SUM(total_amount) AS total_sales
    FROM sales
    GROUP BY event_id
) s ON e.id = s.event_id
LEFT JOIN (
    SELECT event_id, SUM(amount) AS total_expenses
    FROM event_expenses
    WHERE status = 'approved'
    GROUP BY event_id
) ex ON e.id = ex.event_id
LEFT JOIN (
    SELECT 
        es.event_id,
        SUM(
            CASE 
                WHEN st.payment_type = 'daily' THEN 
                    COALESCE(st.daily_rate, 0) * (ev.end_date - ev.start_date + 1)
                ELSE 
                    COALESCE(es.commission_override, st.commission_amount, 0)
            END
        ) AS staff_cost
    FROM event_staff es
    JOIN staff st ON es.staff_id = st.id
    JOIN events ev ON es.event_id = ev.id
    GROUP BY es.event_id
) sc ON e.id = sc.event_id;

-- Staff Payout Summary View
CREATE OR REPLACE VIEW staff_payout_summary AS
SELECT 
    st.id AS staff_id,
    st.name AS staff_name,
    st.role AS staff_role,
    e.id AS event_id,
    e.name AS event_name,
    (e.end_date - e.start_date + 1) AS days_worked,
    COALESCE(att.total_hours, (e.end_date - e.start_date + 1) * 8) AS hours_worked,
    CASE 
        WHEN st.payment_type = 'daily' THEN 
            COALESCE(st.daily_rate, 0) * (e.end_date - e.start_date + 1)
        ELSE 0
    END AS base_payout,
    CASE 
        WHEN st.payment_type = 'commission' THEN 
            COALESCE(es.commission_override, st.commission_amount, 0)
        ELSE 0
    END AS commission_payout,
    CASE 
        WHEN st.payment_type = 'daily' THEN 
            COALESCE(st.daily_rate, 0) * (e.end_date - e.start_date + 1)
        ELSE 
            COALESCE(es.commission_override, st.commission_amount, 0)
    END AS total_payout
FROM event_staff es
JOIN staff st ON es.staff_id = st.id
JOIN events e ON es.event_id = e.id
LEFT JOIN (
    SELECT event_id, staff_id, SUM(hours_worked) AS total_hours
    FROM attendance
    GROUP BY event_id, staff_id
) att ON es.event_id = att.event_id AND es.staff_id = att.staff_id;

-- ========================
-- PostgREST Example Queries
-- ========================

-- Get events with status filter:
-- GET /events?status=eq.pending_approval

-- Get event expenses by event:
-- GET /event_expenses?event_id=eq.{uuid}

-- Get staff assigned to event:
-- GET /event_staff?event_id=eq.{uuid}&select=*,staff(*)

-- Get warehouse stock with product info:
-- GET /warehouse_stock?select=*,products(name,size,price)

-- Get stock movements for event:
-- GET /stock_movements?event_id=eq.{uuid}&order=created_at.desc

-- Get profit summary for all events:
-- GET /event_profit_summary?order=start_date.desc

-- Get payout summary by staff:
-- GET /staff_payout_summary?staff_id=eq.{uuid}
