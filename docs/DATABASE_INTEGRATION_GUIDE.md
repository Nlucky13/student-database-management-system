# University Database Integration Guide

## Overview

Your Student Management System is now integrated with a Supabase backend database. This provides real authentication, persistent data storage, and role-based access control.

## Architecture

### Three-Tier Architecture
```
Frontend (React) → Server API (Hono) → Database (Supabase KV Store)
```

### Technology Stack
- **Frontend**: React + TypeScript + Tailwind CSS
- **Backend**: Supabase Edge Functions (Hono framework)
- **Database**: Supabase Key-Value Store
- **Authentication**: Supabase Auth

---

## Getting Started

### 1. First-Time Setup

When you first run the application, you'll see either:
- A setup wizard to create your first admin account (if no users exist)
- A login page (if admin account exists)

**Important**: The first account you create should be an administrator account with full permissions.

### 2. Creating the First Admin

Use the admin setup form to create your first administrator:
- **Name**: Full name of the administrator
- **Email**: University email address (e.g., admin@university.edu)
- **Password**: Secure password (minimum 6 characters)

---

## User Roles

The system supports four distinct user roles:

### 1. **Admin** (Faculty Management)
- Full system access
- Create and manage all user accounts
- Manage courses, fees, and system settings
- View all reports and analytics
- Configure academic programs

### 2. **Teacher**
- Manage assigned courses
- Enter and update student grades
- Mark student attendance
- View student records in their courses
- Send notifications to students

### 3. **Student**
- View personal academic information
- Check grades and GPA
- Monitor attendance records
- Register for courses
- Download academic reports

### 4. **Parent**
- View child's academic progress
- Monitor attendance
- Check fee status
- View school announcements
- Receive progress alerts

---

## API Endpoints

### Authentication Endpoints

#### Sign Up
```typescript
POST /auth/signup
Body: {
  email: string,
  password: string,
  role: 'admin' | 'student' | 'parent' | 'teacher',
  metadata: {
    name: string,
    // Additional role-specific fields
  }
}
```

#### Sign In
```typescript
POST /auth/signin
Body: {
  email: string,
  password: string
}
Response: {
  accessToken: string,
  user: { id, email, role, ... }
}
```

#### Get Current User
```typescript
GET /auth/user
Headers: { Authorization: 'Bearer <token>' }
```

#### Sign Out
```typescript
POST /auth/signout
Headers: { Authorization: 'Bearer <token>' }
```

---

### Student Endpoints

#### Get All Students (Admin/Teacher only)
```typescript
GET /students
```

#### Get Student by ID
```typescript
GET /students/:id
```

#### Update Student
```typescript
PUT /students/:id
Body: { ...updates }
```

---

### Course Endpoints

#### Get All Courses
```typescript
GET /courses
```

#### Get Course by ID
```typescript
GET /courses/:id
```

#### Create Course (Admin/Teacher only)
```typescript
POST /courses
Body: {
  name: string,
  code: string,
  department: string,
  credits: number,
  instructor: string,
  ...
}
```

#### Update Course
```typescript
PUT /courses/:id
Body: { ...updates }
```

---

### Grade Endpoints

#### Get Student Grades
```typescript
GET /grades/student/:studentId
```

#### Add Grade (Teacher/Admin only)
```typescript
POST /grades
Body: {
  studentId: string,
  courseName: string,
  assignmentName: string,
  score: number,
  maxScore: number,
  grade: string,
  type: 'assignment' | 'exam' | 'quiz'
}
```

---

### Attendance Endpoints

#### Get Student Attendance
```typescript
GET /attendance/student/:studentId
```

#### Mark Attendance (Teacher/Admin only)
```typescript
POST /attendance
Body: {
  studentId: string,
  courseName: string,
  status: 'present' | 'absent' | 'late',
  date?: string
}
```

---

### Fee Endpoints

#### Get Student Fees
```typescript
GET /fees/student/:studentId
```

#### Add Fee (Admin only)
```typescript
POST /fees
Body: {
  studentId: string,
  amount: number,
  description: string,
  dueDate: string,
  status: 'pending' | 'paid' | 'overdue'
}
```

#### Update Fee Status
```typescript
PUT /fees/:id
Body: { status: 'paid' }
```

---

## Frontend Integration

### Using the API Utility

The `/utils/api.ts` file provides convenient functions for all API calls:

```typescript
import { 
  signIn, 
  signUp, 
  getStudents, 
  addGrade,
  markAttendance,
  // ... more functions
} from './utils/api';

// Example: Sign in
const { user, accessToken } = await signIn('student@university.edu', 'password');

// Example: Get student grades
const { grades } = await getStudentGrades(studentId);

// Example: Mark attendance
await markAttendance({
  studentId: 'user-id',
  courseName: 'Computer Science 101',
  status: 'present'
});
```

### Authentication Flow

1. User enters credentials in Login component
2. Frontend calls `signIn()` API function
3. Server validates credentials with Supabase Auth
4. Server returns access token and user data
5. Token is stored in localStorage and memory
6. All subsequent API calls include the token
7. Logout clears the token

---

## Data Storage

### Key-Value Store Structure

Data is stored in Supabase's KV store with the following key patterns:

- **Users**: `user:{userId}` → User profile data
- **Courses**: `course:{courseId}` → Course information
- **Grades**: `grade:{studentId}:{timestamp}` → Grade records
- **Attendance**: `attendance:{studentId}:{date}:{courseName}` → Attendance records
- **Fees**: `fee:{studentId}:{timestamp}` → Fee records

### Data Models

#### Student User
```typescript
{
  id: string,
  email: string,
  role: 'student',
  name: string,
  enrollmentNumber: string,
  course: string,
  semester: string,
  totalAttendancePercent: number,
  createdAt: string
}
```

#### Teacher User
```typescript
{
  id: string,
  email: string,
  role: 'teacher',
  name: string,
  department: string,
  employeeId: string,
  courses: string[],
  createdAt: string
}
```

#### Course
```typescript
{
  id: string,
  name: string,
  code: string,
  department: string,
  credits: number,
  instructor: string,
  semester: string,
  capacity: number,
  enrolled: number,
  createdAt: string,
  createdBy: string
}
```

#### Grade
```typescript
{
  id: string,
  studentId: string,
  courseName: string,
  assignmentName: string,
  score: number,
  maxScore: number,
  grade: string,
  type: 'assignment' | 'exam' | 'quiz',
  date: string,
  createdBy: string
}
```

---

## Security

### Authentication
- All API endpoints (except signup/signin) require authentication
- Access tokens are verified on every request
- Tokens are stored securely and cleared on logout

### Authorization
- Role-based access control enforced at API level
- Students can only access their own data
- Teachers can access data for their courses
- Parents can access their children's data
- Admins have full access

### Best Practices
- Never expose the SUPABASE_SERVICE_ROLE_KEY in frontend code
- Always use the public anon key for client-side operations
- Validate all user inputs on the server
- Use HTTPS in production
- Implement rate limiting for API endpoints

---

## Common Use Cases

### Creating a New Student Account

```typescript
await signUp(
  'student@university.edu',
  'securePassword',
  'student',
  {
    name: 'John Doe',
    enrollmentNumber: '2024CS001',
    course: 'Computer Science',
    semester: '1st Semester'
  }
);
```

### Adding a Grade for a Student

```typescript
await addGrade({
  studentId: 'user-id-here',
  courseName: 'Data Structures',
  assignmentName: 'Midterm Exam',
  score: 85,
  maxScore: 100,
  grade: 'A',
  type: 'exam'
});
```

### Marking Daily Attendance

```typescript
await markAttendance({
  studentId: 'user-id-here',
  courseName: 'Database Systems',
  status: 'present',
  date: '2024-03-20'
});
```

### Creating a Course

```typescript
await createCourse({
  name: 'Introduction to AI',
  code: 'CS401',
  department: 'Computer Science',
  credits: 3,
  instructor: 'Dr. Smith',
  semester: 'Spring 2024',
  capacity: 50,
  enrolled: 0
});
```

---

## Troubleshooting

### Common Issues

1. **"Unauthorized" Error**
   - Check if user is logged in
   - Verify access token is valid
   - Re-login if session expired

2. **"Access Denied" Error**
   - Verify user has correct role
   - Check endpoint permissions
   - Ensure user is accessing their own data

3. **Data Not Appearing**
   - Check browser console for errors
   - Verify API responses in Network tab
   - Ensure data was created successfully

4. **Login Fails**
   - Verify email and password are correct
   - Check if account exists
   - Ensure account was created with email_confirm: true

---

## Development Tips

1. **Testing Different Roles**
   - Create test accounts for each role
   - Sign out and sign in with different accounts
   - Test permissions and data access

2. **Debugging API Calls**
   - Check browser console for detailed logs
   - All errors are logged with context
   - Server logs available in Supabase dashboard

3. **Adding New Features**
   - Create new API endpoints in `/supabase/functions/server/index.tsx`
   - Add corresponding functions in `/utils/api.ts`
   - Update components to use new API functions

---

## Important Notes

⚠️ **Production Considerations**:
- This is a prototype system suitable for development and testing
- For production use, implement additional security measures
- Add email verification for new accounts
- Implement password reset functionality
- Add audit logging for sensitive operations
- Set up proper backup and recovery procedures
- Comply with data privacy regulations (GDPR, FERPA, etc.)

⚠️ **Data Privacy**:
- Figma Make is not designed for storing sensitive PII or educational records
- For production deployment, use a dedicated secure environment
- Ensure compliance with educational data privacy laws
- Implement proper consent mechanisms for data collection

---

## Next Steps

1. ✅ Create your first administrator account
2. ✅ Sign in with admin credentials
3. ⬜ Create test accounts for other roles
4. ⬜ Add sample courses and academic programs
5. ⬜ Test grade entry and attendance tracking
6. ⬜ Explore reporting and analytics features
7. ⬜ Customize the system for your university's needs

---

## Support

For technical questions or issues:
- Check the browser console for error messages
- Review the server logs in Supabase dashboard
- Verify all API endpoints are functioning
- Ensure environment variables are set correctly

**API Base URL**: `https://{projectId}.supabase.co/functions/v1/make-server-3655f26e`

All routes are prefixed with `/make-server-3655f26e/`
