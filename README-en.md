# ThriftFlow System - Frontend

> **Language:** [English](README-en.md) | [ภาษาไทย](README.md)



Point of Sale (POS) and Inventory Management System for Second-hand Retail Stores.  
This repository contains the **Frontend (Client-Side)** which connects to the 

**Backend repository:** [Backend_ThriftFlowSystem](https://github.com/phantoyooburee/Backend_ThriftFlowSystem.git)

**Live Demo:** [https://thriftflow.vercel.app](https://thriftflow.vercel.app)
---
![React](https://img.shields.io/badge/react-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB)
![TypeScript](https://img.shields.io/badge/typescript-%23007ACC.svg?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/vite-%23646CFF.svg?style=for-the-badge&logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/tailwindcss-%2338B2AC.svg?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Redux](https://img.shields.io/badge/redux-%23593d88.svg?style=for-the-badge&logo=redux&logoColor=white)
![MUI](https://img.shields.io/badge/MUI-%230081CB.svg?style=for-the-badge&logo=mui&logoColor=white)

## Table of Contents
- [Demo Access](#demo-access)
- [Key Features](#key-features)
- [System Architecture](#system-architecture)
- [Folder Structure](#folder-structure)
- [Tech Stack](#tech-stack)
- [Installation](#installation)
- [Architecture Decisions](#architecture-decisions)
- [Developer](#developer)

---

## Demo Access
For those who want to test the system, you can use the accounts below to login immediately:

| Role | Username | Password | Manager PIN | Permissions |
| :--- | :--- | :--- | :--- | :--- |
| **Owner** | `demo_owner` | `password123` | `123456` | Full access, view Sales Dashboard, manage employees |
| **Manager** | `demo_manager` | `password123` | `654321` | Full access, view Dashboard, manage employees |
| **Staff** | `demo_staff` | `password123` | `123456` | Access restricted to POS (sales) only, cannot view Dashboard or void bills |

---

## Key Features

### Interactive Point of Sale (POS)
- Fast Checkout system supporting Barcode/SKU scanning to instantly add items to the cart.
- UI/UX designed to be user-friendly for cashiers, minimizing clicks.
- Displays real-time net prices, discounts, and promotions calculated from the Backend.

### Real-Time Analytics Dashboard
- Visualizes daily/monthly sales charts comparing cash and transfer payments (Recharts).
- Real-time monitoring of Branch Performance and Live Shifts.
- Alerts for low stock and deadstock items.

### Inventory Management
- Stock viewing and management for both Unique and Bulk items.
- Supports Stock Adjustments with reason logging.
- Direct upload of new product images to Supabase Storage via the UI.

### User & Access Management
- Automatically hides/shows menus based on the user's Role (Owner, Manager, Staff).
- Login, Register, and Invite Staff via Tokens.
- Prompts for PIN Validation for actions requiring Manager or Owner privileges (e.g., voiding bills).

---

## System Architecture
The Frontend is designed using a **Component-Based** architecture and utilizes **Global State Management** to efficiently synchronize UI updates:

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

## Folder Structure
- `src/components/` - Reusable UI components (Buttons, Inputs, Cards, Tables)
- `src/pages/` - Main system views (Dashboard, POS, Inventory, Settings)
- `src/modals/` - Popup/Dialog components for various actions
- `src/layouts/` - Main layout structures (Sidebar, TopNavbar)
- `src/store/` - Global State Management via Redux (auth, cart, pos)
- `src/services/` - API connection management (Axios calls) to the Backend
- `src/types/` - TypeScript Interfaces/Types declarations matching Backend DTOs
- `src/utils/` - General helper functions (Currency/Date formatting)

---

## Tech Stack
**Why this tech stack was chosen:**
- **React (Vite)**: Fast build times (Vite) and React's robust ecosystem.
- **TypeScript**: Ensures Type-Safety, preventing data mismatch errors between Frontend and Backend.
- **Redux Toolkit**: Efficiently manages complex states like the shopping cart and user data.
- **Tailwind CSS & Material UI**: Combined for rapid layout styling (Tailwind) and beautiful pre-built components (MUI).
- **Recharts**: For drawing charts and Data Visualization on the Dashboard.
- **Axios**: Handles HTTP Requests along with Interceptors for JWT Token management.

---

## Installation

### 1. Clone the Repository
```bash
git clone https://github.com/phantoyooburee/Frontend_ThirftFlow.git
cd frontend-thriftflow
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Create a `.env` file at the root of the project:
```env
VITE_API_BASE_URL=http://localhost:5000/api
```

### 4. Run Development Server
```bash
npm run dev
```
The system will start at `http://localhost:5173`

### 5. Build for Production
```bash
npm run build
```

---

## Architecture Decisions
- **Separation of API Layer**: API interaction code is strictly extracted into the `services/` folder, separating it from UI Components. This keeps the code clean and makes endpoints easy to test and change.
- **Redux for POS State**: The POS Cart system is placed in the Redux Store instead of Local State to prevent accidental cart data loss when a user navigates between pages.
- **TypeScript Interface Matching**: Types in the Frontend (`src/types/`) are designed with naming conventions that exactly match the C# Backend DTOs, ensuring seamless JSON Serialization/Deserialization.

---

## License
This project is licensed under the **MIT License** (See the [LICENSE](LICENSE) file for more details).

---

## Developer
**Phanto Yooburee**
- GitHub: [phantoyooburee](https://github.com/phantoyooburee)
- LinkedIn: [Phanto Yooburee](https://www.linkedin.com/in/yooburee-phanto)

---
*View Backend at [ThriftFlow-Backend](https://github.com/phantoyooburee/Backend_ThriftFlowSystem)*
