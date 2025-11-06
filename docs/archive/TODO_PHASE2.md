# Phase 2: Backend Migration - TODO List

## Information Gathered
- Current backend uses kv_store with keys like 'user:{userId}', 'course:{courseId}', 'grade:{studentId}:{date}', etc.
- New relational tables: Admin, Student, Teacher, Parent, Course, Enrollment, Grade, Attendance, Fees
- RLS policies are set up in SUPABASE_SETUP.sql for role-based access
- Authentication creates users in auth.users and stores metadata in user_metadata
- Current routes: auth (signup/signin/user/signout), students, courses, grades, attendance, fees

## Plan
1. **Rewrite authentication routes**:
   - Signup: Create user in auth.users, then insert into appropriate table (Admin/Student/Teacher/Parent) based on role
   - Signin: Authenticate with Supabase, fetch user data from table instead of kv_store
   - User: Fetch from table
   - Signout: No change needed

2. **Rewrite student routes**:
   - GET /students: Query Student table with JOINs for attendance percentage
   - GET /students/:id: Query Student table
   - PUT /students/:id: Update Student table

3. **Rewrite course routes**:
   - GET /courses: Query Course table
   - GET /courses/:id: Query Course table
   - POST /courses: Insert into Course table
   - PUT /courses/:id: Update Course table

4. **Rewrite grade routes**:
   - GET /grades/student/:studentId: Query Grade table
   - POST /grades: Insert into Grade table

5. **Rewrite attendance routes**:
   - GET /attendance/student/:studentId: Query Attendance table
   - POST /attendance: Insert into Attendance table

6. **Rewrite fee routes**:
   - GET /fees/student/:studentId: Query Fees table
   - POST /fees: Insert into Fees table
   - PUT /fees/:id: Update Fees table

7. **Update real-time subscriptions**: Change from kv_store changes to table changes (if any in index.tsx)

8. **Remove kv_store dependency**: Remove import and all kv.set/kv.get calls

9. **Remove kv_store.tsx file**

## Dependent Files to be edited
- src/supabase/functions/server/index.tsx (major rewrite)
- Remove src/supabase/functions/server/kv_store.tsx

## Followup steps
- Test all API endpoints with Postman or similar
- Update frontend hooks if API responses change
- Verify RLS policies work correctly (test with different roles)
- Check real-time subscriptions still work
- Run the app and test CRUD operations
