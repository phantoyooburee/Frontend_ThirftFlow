# ThriftFlow System - Frontend
> **Language:** [English](README-en.md) | [ภาษาไทย](README.md)

ระบบจัดการจุดขาย (POS) และคลังสินค้าสำหรับร้านขายของมือสอง (Second-hand Retail Store)  
Repository นี้เป็นส่วนของ **Frontend (Client-Side)** ที่ใช้เชื่อมต่อกับ 

**Backend repository:** [Backend_ThriftFlowSystem](https://github.com/phantoyooburee/Backend_ThriftFlowSystem.git)

**Live Demo:** [https://thriftflow.vercel.app](https://thriftflow.vercel.app)
---

![React](https://img.shields.io/badge/react-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB)
![TypeScript](https://img.shields.io/badge/typescript-%23007ACC.svg?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/vite-%23646CFF.svg?style=for-the-badge&logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/tailwindcss-%2338B2AC.svg?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Redux](https://img.shields.io/badge/redux-%23593d88.svg?style=for-the-badge&logo=redux&logoColor=white)
![MUI](https://img.shields.io/badge/MUI-%230081CB.svg?style=for-the-badge&logo=mui&logoColor=white)

## สารบัญ
- [Demo Access (บัญชีทดลองใช้งาน)](#demo-access-บัญชีทดลองใช้งาน)
- [คุณสมบัติเด่น (Key Features)](#คุณสมบัติเด่น)
- [สถาปัตยกรรมระบบ](#สถาปัตยกรรมระบบ)
- [โครงสร้างโปรเจกต์ (Folder Structure)](#โครงสร้างโปรเจกต์-folder-structure)
- [เทคโนโลยีที่ใช้ (Tech Stack)](#เทคโนโลยีที่ใช้)
- [การติดตั้งและตั้งค่า (Installation)](#การติดตั้งและตั้งค่า)
- [Architecture Decisions](#architecture-decisions)
- [ผู้พัฒนา](#ผู้พัฒนา)

---

## Demo Access (บัญชีทดลองใช้งาน)
สำหรับผู้ที่ต้องการทดลองเข้าใช้งานระบบ สามารถใช้บัญชีด้านล่างนี้เพื่อ Login ได้ทันที:

| Role | Username | Password | Manager PIN | สิทธิ์การใช้งาน |
| :--- | :--- | :--- | :--- | :--- |
| **Owner** | `demo_owner` | `password123` | `123456` | เข้าถึงได้ทุกเมนู, ดู Dashboard สรุปยอดขายได้, จัดการพนักงานได้ |
| **Manager** | `demo_manager` | `password123` | `654321` | เข้าถึงได้ทุกเมนู, ดู Dashboard , จัดการพนักงานได้ |
| **Staff** | `demo_staff` | `password123` | `121234` | เข้าถึงได้เฉพาะหน้า POS (ขายสินค้า), ไม่สามารถดู Dashboard หรือยกเลิกบิลเองได้ |

---

## คุณสมบัติเด่น

### Interactive Point of Sale (POS)
- ระบบ Checkout รวดเร็ว รองรับการแสกน Barcode/SKU สินค้าเพื่อเพิ่มลงตะกร้าทันที
- UI/UX ออกแบบมาให้ใช้งานง่ายสำหรับแคชเชียร์ ลดขั้นตอนการคลิก
- แสดงราคาสุทธิ ส่วนลด และโปรโมชั่นที่ถูกคำนวณจาก Backend แบบ Real-time

### Real-Time Analytics Dashboard
- แสดงผลกราฟยอดขายรายวัน/รายเดือน เปรียบเทียบเงินสดและเงินโอน (Recharts)
- ตรวจสอบยอดขายของแต่ละสาขา (Branch Performance) และกะที่กำลังทำงาน (Live Shifts) ได้แบบ Real-time
- แจ้งเตือนสินค้าสต๊อกต่ำและสินค้าค้างสต๊อก (Deadstock)

### Inventory Management
- ระบบดูสต็อกและจัดการสินค้าทั้งแบบ Unique (หัวผ้า) และ Bulk (หางผ้า)
- รองรับการทำ Stock Adjustment พร้อมบันทึกเหตุผล
- อัปโหลดรูปภาพสินค้าใหม่ขึ้น Supabase Storage ได้โดยตรงผ่านหน้า UI

### User & Access Management
- ซ่อน/แสดง เมนูตาม Role ของผู้ใช้งาน (Owner, Manager, Staff) โดยอัตโนมัติ
- ระบบ Login, Register และ Invite Staff ผ่าน Token
- แจ้งเตือน PIN Validation สำหรับการกระทำที่ต้องใช้สิทธิ์ Manager, Owner (เช่น ยกเลิกบิล)

---

## สถาปัตยกรรมระบบ
ระบบ Frontend ถูกออกแบบด้วยสถาปัตยกรรม **Component-Based** และใช้ **Global State Management** เพื่อให้ UI อัปเดตพร้อมกันอย่างมีประสิทธิภาพ:

```text
[ User Interface ]  (React Components / Material UI)
        │
        ▼
[ State Management ]  (Redux Toolkit)
        │
        ▼
[ API Services ]    (Axios Instances)
        │
        ▼
[ Backend Server ]  (ASP.NET Core API)
```

---

## โครงสร้างโปรเจกต์ (Folder Structure)
- `src/components/` - คอมโพเนนต์ที่ใช้ซ้ำได้ (Buttons, Inputs, Cards, Tables)
- `src/pages/` - หน้าจอหลักของระบบ (Dashboard, POS, Inventory, Settings)
- `src/modals/` - คอมโพเนนต์ประเภท Popup/Dialog สำหรับการกระทำต่างๆ
- `src/layouts/` - โครงสร้าง Layout หลัก (Sidebar, TopNavbar)
- `src/store/` - จัดการ Global State ด้วย Redux (auth, cart, pos)
- `src/services/` - จัดการการเชื่อมต่อ API (Axios calls) ไปยัง Backend
- `src/types/` - ประกาศ TypeScript Interfaces/Types ให้ตรงกับ Backend DTOs
- `src/utils/` - ฟังก์ชันช่วยเหลือทั่วไป (Format currency, date)

---

## เทคโนโลยีที่ใช้
**ทำไมถึงเลือกใช้เทคโนโลยีนี้:**
- **React (Vite)**: ต้องการความรวดเร็วในการ Build (Vite) และ Ecosystem ที่แข็งแกร่งของ React
- **TypeScript**: เพื่อ Type-Safety ป้องกันข้อผิดพลาดในการส่งข้อมูลระหว่าง Frontend กับ Backend
- **Redux Toolkit**: จัดการ State ที่ซับซ้อน เช่น ตะกร้าสินค้า และข้อมูล User ได้อย่างมีประสิทธิภาพ
- **Tailwind CSS & Material UI**: ใช้ผสมผสานกันเพื่อให้จัด Layout ได้เร็ว (Tailwind) และมี Component สำเร็จรูปที่สวยงาม (MUI)
- **Recharts**: สำหรับวาดกราฟและ Data Visualization บน Dashboard
- **Axios**: สำหรับจัดการ HTTP Requests พร้อม Interceptors จัดการเรื่อง JWT Token

---

## การติดตั้งและตั้งค่า

### 1. Clone Repository
```bash
git clone https://github.com/phantoyooburee/Frontend_ThirftFlow.git
cd frontend-thriftflow
```

### 2. ติดตั้ง Dependencies
```bash
npm install
```

### 3. ตั้งค่า Environment Variables
สร้างไฟล์ `.env` ที่ root ของโปรเจกต์:
```env
VITE_API_BASE_URL=http://localhost:5000/api
```

### 4. รัน Development Server
```bash
npm run dev
```
ระบบจะเปิดขึ้นมาที่ `http://localhost:5173`

### 5. Build สำหรับ Production
```bash
npm run build
```

---

## Architecture Decisions
- **Separation of API Layer**: ดึงโค้ดที่ติดต่อกับ Backend ออกมาไว้ที่โฟลเดอร์ `services/` แยกจาก UI Components อย่างเด็ดขาด ทำให้โค้ดสะอาดและเทสต์/เปลี่ยน Endpoint ได้ง่าย
- **Redux for POS State**: เลือกระบบ POS Cart ไว้ใน Redux Store แทนที่จะเป็น Local State เพื่อป้องกันข้อมูลตะกร้าหายเมื่อผู้ใช้กดเปลี่ยนหน้าต่าง (Navigation) โดยไม่ได้ตั้งใจ
- **TypeScript Interface Matching**: ออกแบบ Types ใน Frontend (`src/types/`) ให้มี Naming Convention ตรงกับ DTOs ของฝั่ง C# Backend เป๊ะๆ เพื่อให้การ Serialize/Deserialize JSON ราบรื่นที่สุด

---

## License
โปรเจกต์นี้ใช้สัญญาอนุญาตแบบ **MIT License** (ดูรายละเอียดเพิ่มเติมได้ที่ไฟล์ [LICENSE](LICENSE))

---

## ผู้พัฒนา
**Phanto Yooburee**
- GitHub: [phantoyooburee](https://github.com/phantoyooburee)
- LinkedIn: [Phanto Yooburee](https://www.linkedin.com/in/yooburee-phanto)

---
*ดูฝั่ง Backend ได้ที่ [ThriftFlow-Backend](https://github.com/phantoyooburee/Backend_ThriftFlowSystem)*
