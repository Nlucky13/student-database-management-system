# Student Database Management System

A comprehensive student database management system built with React, TypeScript, Vite, and Supabase.

## Features

- **Role-based Access**: Separate portals for Admin, Teacher, Student, and Parent
- **Student Management**: Complete CRUD operations for student records
- **Course Management**: Create and manage courses
- **Attendance Tracking**: Mark and monitor student attendance
- **Grade Management**: Record and view student grades
- **Fee Management**: Track and process student fees
- **Announcements**: Create and manage system-wide or student-specific announcements
- **Real-time Updates**: Live data synchronization using Supabase

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite
- **UI Components**: Radix UI, Tailwind CSS
- **Backend**: Supabase (PostgreSQL database + Edge Functions)
- **API Framework**: Hono (for Supabase Edge Functions)
- **Authentication**: Supabase Auth

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Supabase account

## Setup Instructions

### 1. Clone the Repository

```bash
git clone <repository-url>
cd student-database-management-system
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the root directory:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

You can use `.env.example` as a template.

### 4. Set Up Supabase

1. Create a new Supabase project at [supabase.com](https://supabase.com)
2. Run the database setup script located in `docs/SUPABASE_SETUP.sql`
3. (Optional) Run `docs/sample_data.sql` to populate the database with test data
4. Deploy the Supabase Edge Function from `supabase/functions/make-server-3655f26e/`

See [docs/SAMPLE_DATA_GUIDE.md](docs/SAMPLE_DATA_GUIDE.md) for test account credentials and sample data details.

### 5. Run the Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run type-check` - Run TypeScript type checking

## Project Structure

```
├── src/
│   ├── components/         # Reusable UI components
│   ├── hooks/             # Custom React hooks
│   ├── utils/             # Utility functions and API client
│   │   ├── api.ts         # Centralized API client
│   │   └── supabase/      # Supabase client configuration
│   ├── types/             # TypeScript type definitions
│   └── App.tsx            # Main application component
├── supabase/
│   └── functions/         # Supabase Edge Functions
│       └── make-server-3655f26e/
│           └── index.ts   # Main API endpoints
├── docs/                  # Documentation and SQL scripts
├── build/                 # Production build output
└── .env.local            # Environment variables (not in git)
```

## API Endpoints

All API endpoints are hosted on Supabase Edge Functions:

- **Authentication**: `/auth/signup`, `/auth/signin`, `/auth/signout`, `/auth/user`
- **Students**: `/students`, `/students/:id`
- **Courses**: `/courses`, `/courses/:id`
- **Grades**: `/grades/student/:studentId`, `/grades`
- **Attendance**: `/attendance/student/:studentId`, `/attendance`
- **Enrollments**: `/enrollments`, `/enrollments/:studentId/:courseId`
- **Fees**: `/fees/student/:studentId`, `/fees/:id`
- **Announcements**: `/announcements`, `/announcements/:id`

## Security

- API keys are stored in environment variables (`.env.local`)
- `.env.local` is git-ignored for security
- All API requests require authentication via Bearer tokens
- Row-Level Security (RLS) policies are configured in Supabase

## Documentation

Additional documentation is available in the `docs/` folder:

- `SUPABASE_SETUP.sql` - Database schema and initial setup
- `DATABASE_INTEGRATION_GUIDE.md` - Guide for database integration
- `archive/` - Archived TODO and migration notes

## Original Design

The original project design is available at: https://www.figma.com/design/lbuGyv6nNT2bgseU7xkT47/PSE-miniproject

## License

This project is private and intended for educational purposes.