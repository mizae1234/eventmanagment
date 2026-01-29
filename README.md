# Event-based Stock & Sales Management System (Demo)

ระบบจัดการสต็อกและยอดขายสำหรับแบรนด์ยีนส์ (Pop-up Events)

## 🚀 Getting Started

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Run Development Server**
   ```bash
   npm run dev
   ```

3. **Open Browser**
   - http://localhost:3000

---

## 🎭 Simulation Guide (Demo Flow)

ระบบนี้ใช้ **Role-based** ในการทำงาน คุณสามารถเปลี่ยน Role ได้ที่มุมขวาบนของหน้าจอ

### 1. Create Event (Role: Event Coordinator)
1. เปลี่ยน Role เป็น **Event Coordinator**
2. ไปที่เมนู **Events** -> กด **Create Event**
3. กรอกข้อมูล (เลือกห้าง, วันที่) -> Event จะเป็นสถานะ "Draft"

### 2. Request Stock (Role: Event Coordinator)
1. เข้าไปที่หน้า **Details** ของ Event ที่เพิ่งสร้าง
2. กด **+ Request Stock**
3. เลือกสินค้าที่ต้องการ -> กด **Submit Request**
4. สถานะ Event จะเปลี่ยนเป็น "Pending Approval"

### 3. Approve Event (Role: Owner)
1. เปลี่ยน Role เป็น **Owner**
2. เข้าไปที่หน้า **Details** ของ Event นั้น
3. จะเห็นปุ่ม **Approve Event** -> กดเพื่ออนุมัติ
4. สถานะเปลี่ยนเป็น "Approved" -> งานถูกส่งไปที่ Warehouse

### 4. Packing (Role: Warehouse)
1. เปลี่ยน Role เป็น **Warehouse**
2. ไปที่เมนู **Warehouse**
3. จะเห็น Event ในรายการ "To Pack" -> กด **Start Packing**
4. ติ๊กรายการสินค้า -> กด **Confirm Packing Complete**
5. สถานะเปลี่ยนเป็น "Packed"

### 5. Delivery (Role: Warehouse)
1. ในหน้า Warehouse Dashboard จะเห็นรายการ "To Deliver"
2. กด **Create Delivery Note**
3. กรอกข้อมูลคนขับรถ / Tracking -> กด **Create & Dispatch**
4. สถานะเปลี่ยนเป็น "In Transit"

### 6. Receive Goods (Role: PC / Staff)
1. เปลี่ยน Role เป็น **PC (Staff)** (ใช้ Mobile View ได้)
2. ไปที่เมนู **POS** (หรือหน้าแรก Mobile) -> กด **Confirm Receive** (ถ้ามีปุ่มลัด) หรือเข้าไปหน้า **Receive Stock**
3. กด **Confirm Receipt**
4. สถานะ Event เปลี่ยนเป็น "Delivered" (พร้อมขาย)

### 7. POS / Selling (Role: PC)
1. เข้าเมนู **POS** -> เลือก Event
2. เลือกสินค้าลงตะกร้า -> กด **Charge**
3. รายการขายจะถูกบันทึก

### 8. View Reports (Role: Accounting / Owner)
1. เปลี่ยน Role เป็น **Accounting**
2. ไปที่เมนู **Accounting** เพื่อดูยอดขายรวมแต่ละ Event

---

## 🛠 Tech Stack
- **Next.js 15** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **SWR** (Data Fetching)

## 🔄 Switching to PostgREST
ปัจจุบันระบบใช้ **In-Memory Mock Data** (รีเซ็ตเมื่อ restart server)
หากต้องการต่อกับ Database จริง:
1. ตั้งค่า PostgREST ให้ชี้ไปที่ PostgreSQL Database
2. แก้ไขไฟล์ `src/lib/api-helpers.ts` หรือสร้าง `api-client.ts` เพื่อ fetch จาก PostgREST endpoint แทน
3. เปลี่ยน Logic ใน `src/app/api/*` ให้เป็นการ Proxy request ไปยัง PostgREST
