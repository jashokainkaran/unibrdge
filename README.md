# UniBridge - University Communication Platform

<div align="center">
  <img src="public/graduation-hero.jpg" alt="UniBridge" width="600" style="border-radius: 10px"/>
  
  <h3>🎓 Revolutionizing University Communication</h3>
  <p>A modern, integrated platform connecting students, lecturers, and administrators</p>
  
  [![React](https://img.shields.io/badge/React-19.1.0-blue.svg)](https://reactjs.org/)
  [![Vite](https://img.shields.io/badge/Vite-7.0.4-brightgreen.svg)](https://vitejs.dev/)
  [![Tailwind](https://img.shields.io/badge/Tailwind-3.4.17-blue.svg)](https://tailwindcss.com/)
  [![Supabase](https://img.shields.io/badge/Supabase-Backend-green.svg)](https://supabase.com/)
</div>

## ✨ Features

### 🎯 **For Students**
- 📊 **Smart Dashboard** - Personalized overview with today's schedule, announcements, and quick stats
- 💬 **Real-time Messaging** - Instant communication with peers and faculty
- 🎓 **Academic Forum** - Q&A discussions, peer support, and knowledge sharing
- 🎫 **Support Tickets** - Easy issue reporting with priority tracking
- 📅 **Appointment Booking** - Schedule meetings with lecturers via Zoom integration
- ⏰ **Interactive Timetable** - Visual schedule with room locations and lecturer info
- 📚 **Resource Center** - Access to course materials and study resources
- 📢 **Announcements** - Stay updated with university and course notifications

### 👨‍🏫 **For Lecturers**
- 📈 **Analytics Dashboard** - Student engagement and performance insights
- 📅 **Timetable Management** - Create and modify class schedules
- � **Ticket Management** - Handle student queries and issues efficiently
- 🗣️ **Forum Moderation** - Manage discussions and provide expert guidance
- 📤 **Resource Uploads** - Share materials with specific batches or publicly
- 🎯 **Targeted Announcements** - Communicate with specific groups
- 📱 **Appointment Management** - Manage student meeting requests

### 🛡️ **For Administrators**
- 👥 **User Management** - Comprehensive control over all platform users
- 🏫 **Batch Management** - Organize students by departments and years
- 📊 **System Analytics** - Platform usage and performance metrics
- 🎯 **Global Oversight** - Monitor all activities across the platform
- ⚙️ **System Administration** - Configure platform settings and permissions

## 🚀 Technology Stack

### **Frontend**
- **React 19.1.0** - Modern UI with hooks and functional components
- **Vite** - Lightning-fast build tool and development server
- **Tailwind CSS** - Utility-first CSS framework for rapid UI development
- **Framer Motion** - Smooth animations and transitions
- **React Router** - Client-side routing and navigation
- **Heroicons** - Beautiful SVG icons
- **React Hot Toast** - Elegant notification system
- **Date-fns** - Modern date utility library

### **Backend & Database**
- **Supabase** - Backend-as-a-Service with PostgreSQL
- **Supabase Auth** - User authentication and authorization
- **Row Level Security** - Database-level security policies
- **Real-time Subscriptions** - Live updates across the platform

### **Integrations**
- **Zoom API** - Video meeting integration for appointments
- **File Storage** - Supabase storage for resources and attachments

## 🛠️ Quick Start

### Prerequisites
- Node.js 16.x or higher
- npm or yarn package manager
- Supabase account

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/unibridge.git
cd unibridge
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Setup
Create a `.env` file in the root directory:
```env
VITE_SUPABASE_URL=https://dfgcsjnpvpjdvkgseqln.supabase.co
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
VITE_ZOOM_CLIENT_ID=your_zoom_client_id
VITE_ZOOM_CLIENT_SECRET=your_zoom_client_secret
VITE_ZOOM_REDIRECT_URI=http://localhost:3000/api/auth/callback/zoom
```

### 4. Database Setup
Execute the SQL schema in your Supabase dashboard:
```bash
# Copy the contents of supabase-schema.sql
# Paste and run in Supabase SQL Editor
```

### 5. Run the Development Server
```bash
npm run dev
```

Visit `http://localhost:5173` to see the application.
- Password: `demo123`

## 🌟 Features

### 🎓 Student Features (✅ Complete)
- **Dashboard**: Today's timetable, upcoming appointments, announcements, and private warnings
- **Real-time Messaging**: Chat with lecturers and peers
- **Doubt Forum**: Post questions, get answers, and engage in academic discussions
- **Ticketing System**: Create and track academic/technical support requests
- **Appointment Booking**: Schedule meetings with lecturers (online/in-person)
- **Live Timetable**: View class schedules with notes and updates
- **Resource Center**: Access and download course materials
- **Announcements**: Receive institution-wide and subject-specific announcements
- **Private Alerts**: View attendance warnings and academic alerts

### 👨‍🏫 Lecturer Features (🟡 Dashboard Complete)
- **Dashboard**: Teaching schedule, pending tickets, forum activity, appointments overview
- **Timetable Manager**: Update, cancel, and reschedule classes
- **Student Communication**: Real-time messaging with students
- **Forum Management**: Answer questions, pin replies, moderate discussions
- **Ticket Management**: View and respond to student support requests
- **Appointment Scheduling**: Set availability and manage student appointments
- **Resource Upload**: Share lecture slides, notes, and course materials
- **Announcement System**: Send targeted announcements to batches/subjects

### 👔 Admin Features (🟡 Dashboard Complete)
- **Dashboard**: System overview, batch statistics, critical alerts
- **User Management**: Manage students and lecturers
- **Batch Management**: Organize and oversee academic batches
- **Global Timetable**: View schedules across all batches and lecturers
- **System Oversight**: Monitor tickets, forum activity, and platform health
- **Analytics**: Platform usage statistics and insights
- **Global Announcements**: Send institution-wide communications

## �️ Tech Stack

- **Frontend**: React.js 18+ with Functional Components and Hooks
- **Styling**: Tailwind CSS with custom design system
- **Routing**: React Router v6
- **State Management**: React Context API
- **Icons**: Heroicons
- **Date Handling**: date-fns
- **UI Components**: Headless UI
- **Build Tool**: Vite

## 📁 Project Structure

```
src/
├── components/           # Reusable UI components
│   └── common/          # Shared components
├── contexts/            # React contexts for global state
├── data/               # Mock data and constants
├── layouts/            # Layout components for different user roles
├── pages/              # Page components organized by user role
│   ├── Student/        # Student-specific pages
│   ├── Lecturer/       # Lecturer-specific pages
│   └── Admin/          # Admin-specific pages
└── App.jsx             # Main application component
```

## 🎨 Design System

The application uses a modern, clean design inspired by platforms like Notion and Vercel Dashboard:

- **Primary Colors**: Blue palette for main actions and branding
- **Secondary Colors**: Gray palette for text and subtle elements
- **Typography**: Inter font family for modern readability
- **Components**: Custom Tailwind classes for consistency
- **Responsive**: Mobile-first design approach

## 🔧 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd hackathon_lms
```

2. Install dependencies
```bash
npm install
```

3. Start the development server
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

### Demo Credentials

The application includes demo login credentials for testing:

**Student Account:**
- Email: alex.johnson@university.edu
- Password: demo123

**Lecturer Account:**
- Email: sarah.martinez@university.edu
- Password: demo123

**Admin Account:**
- Email: michael.chen@university.edu
- Password: demo123

## 🎯 Key Features Implementation

### Authentication System
- Role-based access control
- Persistent login sessions
- Protected routes for each user type

### Real-time Simulation
- Mock real-time messaging with local state
- Simulated notifications and updates
- Dynamic content updates

### Responsive Design
- Mobile-first approach
- Adaptive navigation
- Touch-friendly interfaces

### User Experience
- Intuitive navigation
- Consistent design patterns
- Accessible components
- Loading states and error handling

## 🔄 State Management

- **AuthContext**: User authentication and session management
- **NotificationContext**: Toast notifications and alerts
- **Local State**: Component-specific state with React hooks
- **Mock Data**: Realistic data simulation for all features

## 📱 Mobile Responsiveness

The application is fully responsive with:
- Collapsible sidebars on mobile
- Touch-friendly buttons and inputs
- Optimized layouts for different screen sizes
- Mobile-first CSS approach

## 🛠 Development Guidelines

- Use functional components with hooks
- Follow the established file structure
- Maintain consistent styling with Tailwind
- Implement proper error boundaries
- Write accessible HTML
- Use semantic markup

## 🚀 Deployment

The application is built with Vite and can be deployed to any static hosting service:

```bash
npm run build
```

This creates a `dist` folder with the production build.

## 📄 License

This project is built for educational and demonstration purposes.

## 🤝 Contributing

This is a prototype project. For improvements or modifications, please follow the established code patterns and maintain the design consistency.

## ⚡ Performance

- Code splitting with React Router
- Optimized bundle size with Vite
- Efficient re-renders with React.memo
- Lazy loading for images and components
- Minimal dependencies for fast loading

---

Built with ❤️ for modern university communication+ Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
