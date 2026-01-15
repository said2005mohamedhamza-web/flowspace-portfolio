# 🚀 FlowSpace - Ultimate Task Management Platform

FlowSpace is a modern, full-stack task and project management application built with the latest technologies. It provides a seamless experience for teams and individuals to organize their work, track progress, and collaborate in real-time.

![FlowSpace Dashboard](https://images.unsplash.com/photo-1540350394557-8d14678e7f91?auto=format&fit=crop&q=80&w=2000)

## ✨ Features

- **Personal Dashboard**: Real-time statistics of your tasks, projects, and productivity metrics.
- **Project Management**: Create, update, and manage multiple projects with custom branding and status tracking.
- **Task Orchestration**: Detailed task management with priorities (Urgent to Low), due dates, and status workflows.
- **Robust Authentication**: Secure JWT-based authentication system with persistent sessions.
- **Modern UI/UX**: Stunning "Glassmorphism" design using Tailwind CSS and smooth animations with Framer Motion.
- **Responsive Design**: Fully optimized for Desktop, Tablet, and Mobile devices.
- **Real-time Updates**: Integrated with Socket.io for live notifications and collaboration (Infrastructure ready).

## 🛠️ Tech Stack

### Frontend
- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **State Management**: Zustand
- **Form Handling**: React Hook Form + Zod
- **Icons**: Lucide React

### Backend
- **Runtime**: Node.js & Express.js
- **Database**: SQLite (Development) with Prisma ORM
- **Authentication**: JSON Web Tokens (JWT) & Bcrypt
- **Validation**: Zod
- **Real-time**: Socket.io

## 🚦 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/flowspace.git
   cd flowspace
   ```

2. **Setup Backend**
   ```bash
   cd backend
   npm install
   # Create .env file and add your JWT_SECRET
   npx prisma migrate dev --name init
   npm run dev
   ```

3. **Setup Frontend**
   ```bash
   cd ../frontend
   npm install
   npm run dev
   ```

4. **Open the app**
   Navigate to `http://localhost:3000`

## 🏗️ System Architecture

FlowSpace follows a clean client-server architecture. The backend acts as a RESTful API serving data to the Next.js frontend, while Prisma ensures type-safety across the database layer.

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---
Built with ❤️ by [Your Name]
