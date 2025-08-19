<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->

# UniBridge - University Communication Platform

This is a React.js application built with Vite, Tailwind CSS, and React Router for a university communication platform.

## Architecture
- **Frontend**: React.js with functional components and hooks
- **Styling**: Tailwind CSS with custom design system
- **Routing**: React Router v6
- **State Management**: React Context API
- **Icons**: Heroicons
- **Build Tool**: Vite

## User Roles
1. **Student**: Dashboard, messaging, forum, tickets, appointments, timetable, resources, announcements
2. **Lecturer**: Dashboard, timetable management, messaging, forum moderation, ticket management, appointments, resource uploads, announcements
3. **Admin**: User management, batch management, global oversight, analytics, system administration

## Design Guidelines
- Use Notion/Vercel-inspired clean, modern design
- Fully responsive with mobile-first approach
- Consistent color scheme with primary (blue) and secondary (gray) colors
- Use Tailwind utility classes and custom components defined in index.css
- Icons from Heroicons with consistent sizing (h-5 w-5 for small, h-6 w-6 for medium)

## Component Structure
- Layouts: Separate layouts for each user role
- Pages: Organized by user role in folders
- Components: Reusable components in components/common
- Contexts: Authentication and notification management
- Data: Mock data for development and prototyping

## Key Features to Remember
- Real-time messaging simulation with local state
- Forum with Q&A threads, replies, and moderation
- Ticketing system with status tracking
- Appointment booking with calendar integration
- Resource center for file uploads/downloads
- Announcement system with targeting
- Private alerts and warnings
- Mobile responsive design
- Accessibility considerations
