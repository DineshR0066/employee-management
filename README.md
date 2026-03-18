# EmpManage SDK — Role-Based Employee Management System

A premium, enterprise-grade employee management system with complete HR, Admin, and Employee dashboards. Built using **Next.js 14**, **NestJS**, **MongoDB**, and **Socket.io**.

## ✨ Premium Features
- **Enterprise UI/UX**: State-of-the-art design with glassmorphism, smooth `framer-motion` transitions, and custom micro-animations.
- **Role-Based Intelligence**: Tailored workspaces for Admin, HR, and Employees with granular access control.
- **Real-Time Pulse**: Live notifications and attendance tracking powered by WebSockets.
- **Automated Payroll**: intelligent salary generation with tax and deduction logic.
- **Performance Hub**: Comprehensive review system with goal tracking and feedback loops.
- **Resilient Architecture**: Global error boundaries and polished loading states for maximum stability.

## 🛠️ Tech Stack
- **Frontend**: Next.js 14 (App Router), Tailwind CSS, **Base UI** (shadcn), Framer Motion.
- **Backend**: NestJS, Mongoose, Socket.io, Passport.js.
- **Database**: MongoDB.
- **Validation**: Zod & React Hook Form.

## 🚀 Getting Started

### 1. Prerequisites
- Node.js 18+
- MongoDB instance running on `localhost:27017`

### 2. Backend Setup
```bash
cd backend
npm install
npm run seed     # Essential: Creates Admin, HR, and Employee demo users
npm run start:dev
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### 🔐 Demo Accounts (Seeded)
| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@company.com` | `admin123` |
| **HR Manager** | `hr@company.com` | `user123` |
| **Employee** | `john@company.com` | `user123` |

---
*Developed with a focus on visual excellence and robust scalability.*
