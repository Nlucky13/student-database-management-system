# Sample Data Guide

This guide provides information about the sample data populated in the database for testing purposes.

## Test User Accounts

### Admin Account
- **Email**: `admin@university.edu`
- **Password**: `Admin123!` (needs to be set via Supabase Auth)
- **Name**: Dr. Sarah Johnson
- **Role**: Administrator

### Teacher Accounts

| Name | Email | Subject | Contact |
|------|-------|---------|---------|
| Prof. John Smith | john.smith@university.edu | Computer Science | +1-555-0101 |
| Dr. Mary Williams | mary.williams@university.edu | Mathematics | +1-555-0102 |
| Prof. Robert Brown | robert.brown@university.edu | Physics | +1-555-0103 |
| Dr. Jennifer Davis | jennifer.davis@university.edu | Chemistry | +1-555-0104 |

**Password for all teachers**: `Teacher123!` (needs to be set via Supabase Auth)

### Student Accounts

| Name | Email | Roll Number | DOB | Contact |
|------|-------|-------------|-----|---------|
| Alice Chen | alice.chen@student.edu | CS2024001 | 2002-03-15 | +1-555-1001 |
| Bob Martinez | bob.martinez@student.edu | CS2024002 | 2002-07-22 | +1-555-1002 |
| Carol Anderson | carol.anderson@student.edu | CS2024003 | 2002-11-08 | +1-555-1003 |
| David Lee | david.lee@student.edu | CS2024004 | 2002-05-30 | +1-555-1004 |
| Emma Wilson | emma.wilson@student.edu | CS2024005 | 2002-09-12 | +1-555-1005 |
| Frank Taylor | frank.taylor@student.edu | CS2024006 | 2002-01-25 | +1-555-1006 |
| Grace Thomas | grace.thomas@student.edu | CS2024007 | 2002-12-18 | +1-555-1007 |
| Henry Moore | henry.moore@student.edu | CS2024008 | 2002-04-07 | +1-555-1008 |

**Password for all students**: `Student123!` (needs to be set via Supabase Auth)

### Parent Accounts

| Name | Email | Contact | Child |
|------|-------|---------|-------|
| Michael Chen | parent.chen@email.com | +1-555-2001 | Alice Chen |
| Maria Martinez | parent.martinez@email.com | +1-555-2002 | Bob Martinez |
| James Anderson | parent.anderson@email.com | +1-555-2003 | Carol Anderson |

**Password for all parents**: `Parent123!` (needs to be set via Supabase Auth)

## Available Courses

1. **Introduction to Computer Science** - 4 credits (Max: 50 students)
2. **Data Structures and Algorithms** - 4 credits (Max: 45 students)
3. **Database Management Systems** - 3 credits (Max: 40 students)
4. **Web Development** - 3 credits (Max: 40 students)
5. **Calculus I** - 4 credits (Max: 60 students)
6. **Linear Algebra** - 3 credits (Max: 50 students)
7. **General Physics I** - 4 credits (Max: 55 students)
8. **Organic Chemistry** - 4 credits (Max: 40 students)

## Student Enrollments

### Alice Chen (CS2024001)
- Introduction to Computer Science
- Calculus I
- General Physics I
- Web Development

**Grades**:
- Midterm Exam (CS): 85/100 (B+)
- Programming Assignment 1: 92/100 (A-)
- Quiz 1 (Calculus): 78/80 (B+)

### Bob Martinez (CS2024002)
- Data Structures and Algorithms
- Linear Algebra
- Database Management Systems

**Grades**:
- Data Structures Project: 95/100 (A)
- Midterm Exam (DBMS): 88/100 (B+)

### Carol Anderson (CS2024003)
- Introduction to Computer Science
- Calculus I
- Organic Chemistry

**Grades**:
- Lab Report 1 (Chemistry): 90/100 (A-)
- Programming Quiz (CS): 82/100 (B)

### David Lee (CS2024004)
- Data Structures and Algorithms
- Database Management Systems
- Linear Algebra
- Web Development

### Emma Wilson (CS2024005)
- Introduction to Computer Science
- General Physics I
- Calculus I

### Frank Taylor (CS2024006)
- Web Development
- Database Management Systems
- Introduction to Computer Science

### Grace Thomas & Henry Moore
- Not yet enrolled in courses (can be used for testing enrollment functionality)

## Attendance Data

- **Period**: Last 30 days (excluding weekends)
- **Attendance Pattern**:
  - 85% present
  - 10% late
  - 5% absent
- **Marked By**: Prof. John Smith (for all records)

## Fee Records

### Tuition Fees
- **Amount**: $5,000.00
- **Description**: Fall 2024 Tuition Fee
- **Due Date**: 30 days from now
- **Status**: Randomly assigned (60% paid, 30% pending, 10% overdue)

### Lab Fees
- **Amount**: $250.00
- **Courses**: General Physics I, Organic Chemistry
- **Status**: Pending
- **Due Date**: 15 days from now

### Library Fees
- **Amount**: $50.00
- **Students**: Alice Chen, Carol Anderson, Emma Wilson
- **Status**: Pending
- **Due Date**: 60 days from now

## Announcements

### General Announcements (All Users)
1. **Welcome to Fall 2024 Semester** (10 days ago)
2. **Library Hours Extended During Finals** (2 days ago)

### Academic Announcements
1. **Midterm Exam Schedule Released** (5 days ago)
2. **Registration for Spring 2025 Opens Soon** (Today)

### Event Announcements
1. **Campus Career Fair - October 25** (3 days ago)
2. **Student Research Symposium - Call for Papers** (Today)

### Urgent Announcements
1. **Class Cancellation - CS101** (1 day ago)

### Student-Specific Announcements
- **Alice Chen**: Grade Posted (2 days ago)
- **Carol Anderson**: Outstanding Fee Payment (1 day ago)
- **Bob Martinez**: Meeting Request from Advisor (Today)

## Setting Up Authentication

The SQL script creates user records in the database tables, but **authentication must be set up separately** in Supabase Auth:

### Method 1: Via Supabase Dashboard
1. Go to Authentication → Users in your Supabase dashboard
2. Click "Add User"
3. Enter the email and password from the tables above
4. Set `user_metadata` with `role` field (e.g., `{"role": "student"}`)

### Method 2: Via Signup API
Use the `/auth/signup` endpoint from your application:

```typescript
// Example: Creating a student account
await signUp(
  'alice.chen@student.edu',
  'Student123!',
  'student',
  {
    name: 'Alice Chen',
    rollNumber: 'CS2024001',
    dateOfBirth: '2002-03-15',
    contact: '+1-555-1001'
  }
);
```

### Method 3: Using Supabase CLI
```bash
# Example for creating admin user
supabase auth users create admin@university.edu \
  --password Admin123! \
  --user-metadata '{"role":"admin"}'
```

## Testing Scenarios

### Scenario 1: Student Login & View Dashboard
1. Login as `alice.chen@student.edu`
2. View enrolled courses
3. Check grades and attendance
4. Review announcements
5. Check fee status

### Scenario 2: Teacher Login & Grade Management
1. Login as `john.smith@university.edu`
2. View assigned courses
3. Mark attendance for students
4. Add grades for assignments
5. Create announcements

### Scenario 3: Admin Management
1. Login as `admin@university.edu`
2. View all students
3. Enroll Grace Thomas in courses
4. Create new courses
5. Add fee records
6. Create system-wide announcements

### Scenario 4: Parent Access
1. Login as `parent.chen@email.com`
2. View child's (Alice Chen) information
3. Check grades and attendance
4. View fee status
5. Read announcements

## Data Statistics

After running `sample_data.sql`, you should have:

- **1** Admin
- **4** Teachers
- **8** Students
- **3** Parents
- **8** Courses
- **~20** Enrollments
- **~7** Grade records
- **~500+** Attendance records (30 days × students × courses)
- **~15** Fee records
- **10** Announcements (7 general + 3 student-specific)

## Cleanup

To remove all sample data and start fresh:

```sql
-- WARNING: This will delete ALL data
TRUNCATE TABLE announcements CASCADE;
TRUNCATE TABLE fee CASCADE;
TRUNCATE TABLE attendance CASCADE;
TRUNCATE TABLE grade CASCADE;
TRUNCATE TABLE enrollment CASCADE;
TRUNCATE TABLE course CASCADE;
TRUNCATE TABLE parent CASCADE;
TRUNCATE TABLE student CASCADE;
TRUNCATE TABLE teacher CASCADE;
TRUNCATE TABLE admin CASCADE;

-- Also clean up Supabase Auth users via dashboard or API
```

## Notes

- All UUIDs in the sample data are deterministic for easy reference
- Attendance records are generated probabilistically (85% present rate)
- Fee statuses are randomly assigned to simulate real-world scenarios
- All dates are relative to the current date for relevance
- Phone numbers use the format +1-555-XXXX (fictional)

## Support

For issues with sample data:
1. Ensure `SUPABASE_SETUP.sql` was run first
2. Check for constraint violations in Supabase logs
3. Verify authentication users match database records
4. Clear browser cache if login issues occur
