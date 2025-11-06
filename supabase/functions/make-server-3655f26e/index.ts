import { Hono } from "npm:hono@4";
import { cors } from "npm:hono@4/cors";
import { logger } from "npm:hono@4/logger";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.0";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// Create Supabase client for admin operations
const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
);

// Enable logger
app.use('*', logger());

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// ============================================================
// HELPER FUNCTIONS
// ============================================================

// Verify user authorization
async function verifyAuth(authHeader: string | null) {
  if (!authHeader) {
    return { error: 'No authorization header provided', user: null };
  }

  const accessToken = authHeader.split(' ')[1];
  if (!accessToken) {
    return { error: 'Invalid authorization header format', user: null };
  }

  const { data: { user }, error } = await supabase.auth.getUser(accessToken);

  if (error || !user) {
    return { error: 'Unauthorized - invalid or expired token', user: null };
  }

  return { error: null, user };
}

// Get user role from user_metadata
function getUserRole(user: any) {
  return user?.user_metadata?.role;
}

// ============================================================
// AUTHENTICATION ROUTES
// ============================================================

// Sign up new user
app.post("/make-server-3655f26e/auth/signup", async (c) => {
  try {
    const body = await c.req.json();
    const { email, password, role, metadata = {} } = body;

    if (!email || !password || !role) {
      return c.json({ error: 'Email, password, and role are required' }, 400);
    }

    // Validate role
    const validRoles = ['admin', 'student', 'parent', 'teacher'];
    if (!validRoles.includes(role)) {
      return c.json({ error: 'Invalid role specified' }, 400);
    }

    // Create user with Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: {
        role,
        ...metadata
      },
      email_confirm: true
    });

    if (authError) {
      console.log(`Error creating user during signup: ${authError.message}`);
      return c.json({ error: authError.message }, 400);
    }

    // Insert user data into appropriate table based on role
    try {
      if (role === 'admin') {
        const { error: insertError } = await supabase
          .from('admin')
          .insert({
            id: authData.user.id,
            email,
            name: metadata.name || email.split('@')[0],
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          });
        if (insertError) throw insertError;
      } else if (role === 'student') {
        const { error: insertError } = await supabase
          .from('student')
          .insert({
            id: authData.user.id,
            email,
            name: metadata.name || email.split('@')[0],
            roll_number: metadata.rollNumber || '',
            date_of_birth: metadata.dateOfBirth || null,
            contact: metadata.contact || null,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          });
        if (insertError) throw insertError;
      } else if (role === 'teacher') {
        const { error: insertError } = await supabase
          .from('teacher')
          .insert({
            id: authData.user.id,
            email,
            name: metadata.name || email.split('@')[0],
            subject: metadata.subject || '',
            contact: metadata.contact || null,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          });
        if (insertError) throw insertError;
      } else if (role === 'parent') {
        const { error: insertError } = await supabase
          .from('parent')
          .insert({
            id: authData.user.id,
            email,
            name: metadata.name || email.split('@')[0],
            contact: metadata.contact || null,
            student_id: metadata.studentId || null,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          });
        if (insertError) throw insertError;
      }
    } catch (insertError: any) {
      console.log(`Error inserting user data: ${insertError.message}`);
      // Clean up auth user if table insert fails
      await supabase.auth.admin.deleteUser(authData.user.id);
      return c.json({ error: 'Failed to create user profile' }, 500);
    }

    return c.json({
      message: 'User created successfully',
      user: {
        id: authData.user.id,
        email: authData.user.email,
        role
      }
    }, 201);

  } catch (error: any) {
    console.log(`Error in signup: ${error.message}`);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Sign in user
app.post("/make-server-3655f26e/auth/signin", async (c) => {
  try {
    const body = await c.req.json();
    const { email, password } = body;

    if (!email || !password) {
      return c.json({ error: 'Email and password are required' }, 400);
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      console.log(`Error signing in: ${error.message}`);
      return c.json({ error: 'Invalid credentials' }, 401);
    }

    return c.json({
      accessToken: data.session?.access_token,
      user: {
        id: data.user?.id,
        email: data.user?.email,
        role: getUserRole(data.user)
      }
    });

  } catch (error: any) {
    console.log(`Error in signin: ${error.message}`);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Get current user
app.get("/make-server-3655f26e/auth/user", async (c) => {
  try {
    const authResult = await verifyAuth(c.req.header('Authorization'));

    if (authResult.error || !authResult.user) {
      return c.json({ error: authResult.error }, 401);
    }

    const role = getUserRole(authResult.user);
    let userData = null;

    // Fetch user data from appropriate table
    try {
      if (role === 'admin') {
        const { data, error } = await supabase
          .from('admin')
          .select('*')
          .eq('id', authResult.user.id)
          .single();
        if (!error) userData = data;
      } else if (role === 'student') {
        const { data, error } = await supabase
          .from('student')
          .select('*')
          .eq('id', authResult.user.id)
          .single();
        if (!error) userData = data;
      } else if (role === 'teacher') {
        const { data, error } = await supabase
          .from('teacher')
          .select('*')
          .eq('id', authResult.user.id)
          .single();
        if (!error) userData = data;
      } else if (role === 'parent') {
        const { data, error } = await supabase
          .from('parent')
          .select('*')
          .eq('id', authResult.user.id)
          .single();
        if (!error) userData = data;
      }
    } catch (fetchError) {
      console.log(`Error fetching user data: ${fetchError}`);
    }

    return c.json({
      user: {
        id: authResult.user.id,
        email: authResult.user.email,
        role,
        ...userData
      }
    });

  } catch (error: any) {
    console.log(`Error getting user: ${error.message}`);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Sign out user
app.post("/make-server-3655f26e/auth/signout", async (c) => {
  try {
    const authResult = await verifyAuth(c.req.header('Authorization'));

    if (authResult.error || !authResult.user) {
      return c.json({ error: authResult.error }, 401);
    }

    const { error } = await supabase.auth.admin.signOut(authResult.user.id);

    if (error) {
      console.log(`Error signing out: ${error.message}`);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ message: 'Signed out successfully' });

  } catch (error: any) {
    console.log(`Error in signout: ${error.message}`);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// ============================================================
// STUDENT ROUTES
// ============================================================

// Get all students (admin only)
app.get("/students", async (c) => {
  try {
    const authResult = await verifyAuth(c.req.header('Authorization'));

    if (authResult.error || !authResult.user) {
      return c.json({ error: authResult.error }, 401);
    }

    const role = getUserRole(authResult.user);
    if (role !== 'admin') {
      return c.json({ error: 'Access denied - admin role required' }, 403);
    }

    // Get students with enrollment and attendance data
    const { data: students, error } = await supabase
      .from('student')
      .select(`
        *,
        enrollment (
          course_id,
          course (
            title
          )
        ),
        attendance (
          status
        )
      `);

    if (error) {
      console.log(`Error fetching students: ${error.message}`);
      return c.json({ error: 'Failed to fetch students' }, 500);
    }

    // Calculate attendance percentage for each student
    const studentsWithStats = students.map(student => {
      const totalAttendance = student.attendance?.length || 0;
      const presentCount = student.attendance?.filter((a: any) => a.status === 'present').length || 0;
      const attendancePercent = totalAttendance > 0 ? (presentCount / totalAttendance) * 100 : 0;

      return {
        id: student.id,
        name: student.name,
        roll: student.roll_number,
        course: student.enrollment?.[0]?.course?.title || '',
        dob: student.date_of_birth,
        contact: student.contact,
        attendancePercent: Math.round(attendancePercent),
        created_at: student.created_at,
        updated_at: student.updated_at
      };
    });

    return c.json({ students: studentsWithStats });

  } catch (error: any) {
    console.log(`Error in students route: ${error.message}`);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Get student by ID
app.get("/students/:id", async (c) => {
  try {
    const authResult = await verifyAuth(c.req.header('Authorization'));

    if (authResult.error || !authResult.user) {
      return c.json({ error: authResult.error }, 401);
    }

    const studentId = c.req.param('id');
    const role = getUserRole(authResult.user);

    // Allow access if admin or the student themselves
    if (role !== 'admin' && authResult.user.id !== studentId) {
      return c.json({ error: 'Access denied' }, 403);
    }

    const { data: student, error } = await supabase
      .from('student')
      .select(`
        *,
        enrollment (
          course_id,
          course (
            title
          )
        )
      `)
      .eq('id', studentId)
      .single();

    if (error) {
      console.log(`Error fetching student: ${error.message}`);
      return c.json({ error: 'Student not found' }, 404);
    }

    return c.json({ student });

  } catch (error: any) {
    console.log(`Error in student route: ${error.message}`);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Update student
app.put("/students/:id", async (c) => {
  try {
    const authResult = await verifyAuth(c.req.header('Authorization'));

    if (authResult.error || !authResult.user) {
      return c.json({ error: authResult.error }, 401);
    }

    const studentId = c.req.param('id');
    const role = getUserRole(authResult.user);

    // Allow access if admin or the student themselves
    if (role !== 'admin' && authResult.user.id !== studentId) {
      return c.json({ error: 'Access denied' }, 403);
    }

    const updates = await c.req.json();

    const { data: student, error } = await supabase
      .from('student')
      .update({
        ...updates,
        updated_at: new Date().toISOString()
      })
      .eq('id', studentId)
      .select()
      .single();

    if (error) {
      console.log(`Error updating student: ${error.message}`);
      return c.json({ error: 'Failed to update student' }, 500);
    }

    return c.json({ student });

  } catch (error: any) {
    console.log(`Error in update student route: ${error.message}`);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// ============================================================
// COURSE ROUTES
// ============================================================

// Get all courses
app.get("/courses", async (c) => {
  try {
    const authResult = await verifyAuth(c.req.header('Authorization'));

    if (authResult.error || !authResult.user) {
      return c.json({ error: authResult.error }, 401);
    }

    const { data: courses, error } = await supabase
      .from('course')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.log(`Error fetching courses: ${error.message}`);
      return c.json({ error: 'Failed to fetch courses' }, 500);
    }

    return c.json({ courses });

  } catch (error: any) {
    console.log(`Error in courses route: ${error.message}`);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Get course by ID
app.get("/courses/:id", async (c) => {
  try {
    const authResult = await verifyAuth(c.req.header('Authorization'));

    if (authResult.error || !authResult.user) {
      return c.json({ error: authResult.error }, 401);
    }

    const courseId = c.req.param('id');

    const { data: course, error } = await supabase
      .from('course')
      .select('*')
      .eq('id', courseId)
      .single();

    if (error) {
      console.log(`Error fetching course: ${error.message}`);
      return c.json({ error: 'Course not found' }, 404);
    }

    return c.json({ course });

  } catch (error: any) {
    console.log(`Error in course route: ${error.message}`);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Create course (admin only)
app.post("/courses", async (c) => {
  try {
    const authResult = await verifyAuth(c.req.header('Authorization'));

    if (authResult.error || !authResult.user) {
      return c.json({ error: authResult.error }, 401);
    }

    const role = getUserRole(authResult.user);
    if (role !== 'admin') {
      return c.json({ error: 'Access denied - admin role required' }, 403);
    }

    const courseData = await c.req.json();
    const { title, description, credits, max_students } = courseData;

    if (!title) {
      return c.json({ error: 'Course title is required' }, 400);
    }

    const { data: course, error } = await supabase
      .from('course')
      .insert({
        title,
        description,
        credits: credits || 3,
        max_students: max_students || 50,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) {
      console.log(`Error creating course: ${error.message}`);
      return c.json({ error: 'Failed to create course' }, 500);
    }

    return c.json({ course }, 201);

  } catch (error: any) {
    console.log(`Error in create course route: ${error.message}`);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Update course (admin only)
app.put("/courses/:id", async (c) => {
  try {
    const authResult = await verifyAuth(c.req.header('Authorization'));

    if (authResult.error || !authResult.user) {
      return c.json({ error: authResult.error }, 401);
    }

    const role = getUserRole(authResult.user);
    if (role !== 'admin') {
      return c.json({ error: 'Access denied - admin role required' }, 403);
    }

    const courseId = c.req.param('id');
    const updates = await c.req.json();

    const { data: course, error } = await supabase
      .from('course')
      .update({
        ...updates,
        updated_at: new Date().toISOString()
      })
      .eq('id', courseId)
      .select()
      .single();

    if (error) {
      console.log(`Error updating course: ${error.message}`);
      return c.json({ error: 'Failed to update course' }, 500);
    }

    return c.json({ course });

  } catch (error: any) {
    console.log(`Error in update course route: ${error.message}`);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// ============================================================
// GRADE ROUTES
// ============================================================

// Get student grades
app.get("/grades/student/:studentId", async (c) => {
  try {
    const authResult = await verifyAuth(c.req.header('Authorization'));

    if (authResult.error || !authResult.user) {
      return c.json({ error: authResult.error }, 401);
    }

    const studentId = c.req.param('studentId');
    const role = getUserRole(authResult.user);

    // Allow access if admin, teacher, or the student themselves
    if (role !== 'admin' && role !== 'teacher' && authResult.user.id !== studentId) {
      return c.json({ error: 'Access denied' }, 403);
    }

    const { data: grades, error } = await supabase
      .from('grade')
      .select(`
        *,
        course (
          title
        )
      `)
      .eq('student_id', studentId)
      .order('date', { ascending: false });

    if (error) {
      console.log(`Error fetching grades: ${error.message}`);
      return c.json({ error: 'Failed to fetch grades' }, 500);
    }

    const formattedGrades = grades.map(grade => ({
      id: grade.id,
      studentId: grade.student_id,
      courseName: grade.course?.title || '',
      assignmentName: grade.assignment_name,
      score: grade.score,
      maxScore: grade.max_score,
      grade: grade.grade,
      type: grade.type,
      date: grade.date
    }));

    return c.json({ grades: formattedGrades });

  } catch (error: any) {
    console.log(`Error in grades route: ${error.message}`);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Add grade (admin/teacher only)
app.post("/grades", async (c) => {
  try {
    const authResult = await verifyAuth(c.req.header('Authorization'));

    if (authResult.error || !authResult.user) {
      return c.json({ error: authResult.error }, 401);
    }

    const role = getUserRole(authResult.user);
    if (role !== 'admin' && role !== 'teacher') {
      return c.json({ error: 'Access denied - admin or teacher role required' }, 403);
    }

    const gradeData = await c.req.json();
    const { studentId, courseName, assignmentName, score, maxScore, grade, type, date } = gradeData;

    if (!studentId || !courseName || !assignmentName || score === undefined || !maxScore) {
      return c.json({ error: 'Missing required grade fields' }, 400);
    }

    // Get course ID from course name
    const { data: course, error: courseError } = await supabase
      .from('course')
      .select('id')
      .eq('title', courseName)
      .single();

    if (courseError || !course) {
      return c.json({ error: 'Course not found' }, 404);
    }

    const { data: newGrade, error } = await supabase
      .from('grade')
      .insert({
        student_id: studentId,
        course_id: course.id,
        assignment_name: assignmentName,
        score,
        max_score: maxScore,
        grade: grade || '',
        type: type || 'assignment',
        date: date || new Date().toISOString().split('T')[0],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) {
      console.log(`Error adding grade: ${error.message}`);
      return c.json({ error: 'Failed to add grade' }, 500);
    }

    return c.json({ grade: newGrade }, 201);

  } catch (error: any) {
    console.log(`Error in add grade route: ${error.message}`);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// ============================================================
// ATTENDANCE ROUTES
// ============================================================

// Get student attendance
app.get("/attendance/student/:studentId", async (c) => {
  try {
    const authResult = await verifyAuth(c.req.header('Authorization'));

    if (authResult.error || !authResult.user) {
      return c.json({ error: authResult.error }, 401);
    }

    const studentId = c.req.param('studentId');
    const role = getUserRole(authResult.user);

    // Allow access if admin, teacher, or the student themselves
    if (role !== 'admin' && role !== 'teacher' && authResult.user.id !== studentId) {
      return c.json({ error: 'Access denied' }, 403);
    }

    const { data: attendance, error } = await supabase
      .from('attendance')
      .select(`
        *,
        course (
          title
        )
      `)
      .eq('student_id', studentId)
      .order('date', { ascending: false });

    if (error) {
      console.log(`Error fetching attendance: ${error.message}`);
      return c.json({ error: 'Failed to fetch attendance' }, 500);
    }

    const formattedAttendance = attendance.map(record => ({
      id: record.id,
      studentId: record.student_id,
      courseName: record.course?.title || '',
      status: record.status,
      date: record.date,
      markedBy: record.marked_by,
      createdAt: record.created_at
    }));

    return c.json({ attendance: formattedAttendance });

  } catch (error: any) {
    console.log(`Error in attendance route: ${error.message}`);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Mark attendance (admin/teacher only)
app.post("/attendance", async (c) => {
  try {
    const authResult = await verifyAuth(c.req.header('Authorization'));

    if (authResult.error || !authResult.user) {
      return c.json({ error: authResult.error }, 401);
    }

    const role = getUserRole(authResult.user);
    if (role !== 'admin' && role !== 'teacher') {
      return c.json({ error: 'Access denied - admin or teacher role required' }, 403);
    }

    const attendanceData = await c.req.json();
    const { studentId, courseName, status, date } = attendanceData;

    if (!studentId || !courseName || !status) {
      return c.json({ error: 'Missing required attendance fields' }, 400);
    }

    // Get course ID from course name
    const { data: course, error: courseError } = await supabase
      .from('course')
      .select('id')
      .eq('title', courseName)
      .single();

    if (courseError || !course) {
      return c.json({ error: 'Course not found' }, 404);
    }

    const recordDate = date || new Date().toISOString().split('T')[0];

    const { data: newRecord, error } = await supabase
      .from('attendance')
      .insert({
        student_id: studentId,
        course_id: course.id,
        status,
        date: recordDate,
        marked_by: authResult.user.id,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) {
      console.log(`Error marking attendance: ${error.message}`);
      return c.json({ error: 'Failed to mark attendance' }, 500);
    }

    return c.json({ attendance: newRecord }, 201);

  } catch (error: any) {
    console.log(`Error in mark attendance route: ${error.message}`);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// ============================================================
// ENROLLMENT ROUTES
// ============================================================

// Enroll student in course (admin only)
app.post("/enrollments", async (c) => {
  try {
    const authResult = await verifyAuth(c.req.header('Authorization'));

    if (authResult.error || !authResult.user) {
      return c.json({ error: authResult.error }, 401);
    }

    const role = getUserRole(authResult.user);
    if (role !== 'admin') {
      return c.json({ error: 'Access denied - admin role required' }, 403);
    }

    const enrollmentData = await c.req.json();
    const { studentId, courseId, status } = enrollmentData;

    if (!studentId || !courseId) {
      return c.json({ error: 'Student ID and Course ID are required' }, 400);
    }

    const { data: enrollment, error } = await supabase
      .from('enrollment')
      .insert({
        student_id: studentId,
        course_id: courseId,
        status: status || 'active',
        enrolled_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) {
      console.log(`Error enrolling student: ${error.message}`);
      return c.json({ error: 'Failed to enroll student' }, 500);
    }

    return c.json({ enrollment }, 201);

  } catch (error: any) {
    console.log(`Error in enroll student route: ${error.message}`);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Unenroll student from course (admin only)
app.delete("/enrollments/:studentId/:courseId", async (c) => {
  try {
    const authResult = await verifyAuth(c.req.header('Authorization'));

    if (authResult.error || !authResult.user) {
      return c.json({ error: authResult.error }, 401);
    }

    const role = getUserRole(authResult.user);
    if (role !== 'admin') {
      return c.json({ error: 'Access denied - admin role required' }, 403);
    }

    const studentId = c.req.param('studentId');
    const courseId = c.req.param('courseId');

    const { error } = await supabase
      .from('enrollment')
      .delete()
      .eq('student_id', studentId)
      .eq('course_id', courseId);

    if (error) {
      console.log(`Error unenrolling student: ${error.message}`);
      return c.json({ error: 'Failed to unenroll student' }, 500);
    }

    return c.json({ message: 'Student unenrolled successfully' });

  } catch (error: any) {
    console.log(`Error in unenroll student route: ${error.message}`);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Get student enrollments
app.get("/enrollments/student/:studentId", async (c) => {
  try {
    const authResult = await verifyAuth(c.req.header('Authorization'));

    if (authResult.error || !authResult.user) {
      return c.json({ error: authResult.error }, 401);
    }

    const studentId = c.req.param('studentId');
    const role = getUserRole(authResult.user);

    // Allow access if admin or the student themselves
    if (role !== 'admin' && authResult.user.id !== studentId) {
      return c.json({ error: 'Access denied' }, 403);
    }

    const { data: enrollments, error } = await supabase
      .from('enrollment')
      .select(`
        *,
        course (
          title
        )
      `)
      .eq('student_id', studentId);

    if (error) {
      console.log(`Error fetching enrollments: ${error.message}`);
      return c.json({ error: 'Failed to fetch enrollments' }, 500);
    }

    return c.json({ enrollments });

  } catch (error: any) {
    console.log(`Error in enrollments route: ${error.message}`);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Get course enrollments
app.get("/enrollments/course/:courseId", async (c) => {
  try {
    const authResult = await verifyAuth(c.req.header('Authorization'));

    if (authResult.error || !authResult.user) {
      return c.json({ error: authResult.error }, 401);
    }

    const courseId = c.req.param('courseId');

    const { data: enrollments, error } = await supabase
      .from('enrollment')
      .select(`
        *,
        student (
          name,
          roll_number
        )
      `)
      .eq('course_id', courseId);

    if (error) {
      console.log(`Error fetching course enrollments: ${error.message}`);
      return c.json({ error: 'Failed to fetch enrollments' }, 500);
    }

    return c.json({ enrollments });

  } catch (error: any) {
    console.log(`Error in course enrollments route: ${error.message}`);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// ============================================================
// FEE ROUTES
// ============================================================

// Get student fees
app.get("/fees/student/:studentId", async (c) => {
  try {
    const authResult = await verifyAuth(c.req.header('Authorization'));

    if (authResult.error || !authResult.user) {
      return c.json({ error: authResult.error }, 401);
    }

    const studentId = c.req.param('studentId');
    const role = getUserRole(authResult.user);

    // Allow access if admin, teacher, or the student themselves
    if (role !== 'admin' && role !== 'teacher' && authResult.user.id !== studentId) {
      return c.json({ error: 'Access denied' }, 403);
    }

    const { data: fees, error } = await supabase
      .from('fee')
      .select('*')
      .eq('student_id', studentId)
      .order('due_date', { ascending: false });

    if (error) {
      console.log(`Error fetching fees: ${error.message}`);
      return c.json({ error: 'Failed to fetch fees' }, 500);
    }

    return c.json({ fees });

  } catch (error: any) {
    console.log(`Error in fees route: ${error.message}`);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Add fee record (admin only)
app.post("/fees", async (c) => {
  try {
    const authResult = await verifyAuth(c.req.header('Authorization'));

    if (authResult.error || !authResult.user) {
      return c.json({ error: authResult.error }, 401);
    }

    const role = getUserRole(authResult.user);
    if (role !== 'admin') {
      return c.json({ error: 'Access denied - admin role required' }, 403);
    }

    const feeData = await c.req.json();
    const { studentId, amount, description, dueDate, status } = feeData;

    if (!studentId || !amount || !description) {
      return c.json({ error: 'Missing required fee fields' }, 400);
    }

    const { data: newFee, error } = await supabase
      .from('fee')
      .insert({
        student_id: studentId,
        amount,
        description,
        due_date: dueDate || new Date().toISOString().split('T')[0],
        status: status || 'pending',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) {
      console.log(`Error adding fee: ${error.message}`);
      return c.json({ error: 'Failed to add fee' }, 500);
    }

    return c.json({ fee: newFee }, 201);

  } catch (error: any) {
    console.log(`Error in add fee route: ${error.message}`);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Update fee status (admin only)
app.put("/fees/:id", async (c) => {
  try {
    const authResult = await verifyAuth(c.req.header('Authorization'));

    if (authResult.error || !authResult.user) {
      return c.json({ error: authResult.error }, 401);
    }

    const role = getUserRole(authResult.user);
    if (role !== 'admin') {
      return c.json({ error: 'Access denied - admin role required' }, 403);
    }

    const feeId = c.req.param('id');
    const updates = await c.req.json();

    const { data: fee, error } = await supabase
      .from('fee')
      .update({
        ...updates,
        updated_at: new Date().toISOString()
      })
      .eq('id', feeId)
      .select()
      .single();

    if (error) {
      console.log(`Error updating fee: ${error.message}`);
      return c.json({ error: 'Failed to update fee' }, 500);
    }

    return c.json({ fee });

  } catch (error: any) {
    console.log(`Error in update fee route: ${error.message}`);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// ============================================================
// ANNOUNCEMENT ROUTES
// ============================================================

// Get all announcements (optionally filter by studentId)
app.get("/announcements", async (c) => {
  try {
    const authResult = await verifyAuth(c.req.header('Authorization'));

    if (authResult.error || !authResult.user) {
      return c.json({ error: authResult.error }, 401);
    }

    const studentId = c.req.query('studentId');

    let query = supabase
      .from('announcements')
      .select('*')
      .order('date', { ascending: false });

    // Filter by student if provided
    if (studentId) {
      query = query.or(`student_id.is.null,student_id.eq.${studentId}`);
    }

    const { data: announcements, error } = await query;

    if (error) {
      console.log(`Error fetching announcements: ${error.message}`);
      return c.json({ error: 'Failed to fetch announcements' }, 500);
    }

    return c.json(announcements);

  } catch (error: any) {
    console.log(`Error in announcements route: ${error.message}`);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Create announcement (admin/teacher only)
app.post("/announcements", async (c) => {
  try {
    const authResult = await verifyAuth(c.req.header('Authorization'));

    if (authResult.error || !authResult.user) {
      return c.json({ error: authResult.error }, 401);
    }

    const role = getUserRole(authResult.user);
    if (role !== 'admin' && role !== 'teacher') {
      return c.json({ error: 'Access denied - admin or teacher role required' }, 403);
    }

    const announcementData = await c.req.json();
    const { title, content, type, studentId } = announcementData;

    if (!title || !content || !type) {
      return c.json({ error: 'Title, content, and type are required' }, 400);
    }

    const { data: announcement, error } = await supabase
      .from('announcements')
      .insert({
        title,
        content,
        type,
        student_id: studentId || null,
        date: new Date().toISOString(),
        is_read: false,
        created_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) {
      console.log(`Error creating announcement: ${error.message}`);
      return c.json({ error: 'Failed to create announcement' }, 500);
    }

    return c.json(announcement, 201);

  } catch (error: any) {
    console.log(`Error in create announcement route: ${error.message}`);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Update announcement (admin/teacher only)
app.put("/announcements/:id", async (c) => {
  try {
    const authResult = await verifyAuth(c.req.header('Authorization'));

    if (authResult.error || !authResult.user) {
      return c.json({ error: authResult.error }, 401);
    }

    const role = getUserRole(authResult.user);
    if (role !== 'admin' && role !== 'teacher') {
      return c.json({ error: 'Access denied - admin or teacher role required' }, 403);
    }

    const announcementId = c.req.param('id');
    const updates = await c.req.json();

    const { data: announcement, error } = await supabase
      .from('announcements')
      .update(updates)
      .eq('id', announcementId)
      .select()
      .single();

    if (error) {
      console.log(`Error updating announcement: ${error.message}`);
      return c.json({ error: 'Failed to update announcement' }, 500);
    }

    return c.json(announcement);

  } catch (error: any) {
    console.log(`Error in update announcement route: ${error.message}`);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Delete announcement (admin only)
app.delete("/announcements/:id", async (c) => {
  try {
    const authResult = await verifyAuth(c.req.header('Authorization'));

    if (authResult.error || !authResult.user) {
      return c.json({ error: authResult.error }, 401);
    }

    const role = getUserRole(authResult.user);
    if (role !== 'admin') {
      return c.json({ error: 'Access denied - admin role required' }, 403);
    }

    const announcementId = c.req.param('id');

    const { error } = await supabase
      .from('announcements')
      .delete()
      .eq('id', announcementId);

    if (error) {
      console.log(`Error deleting announcement: ${error.message}`);
      return c.json({ error: 'Failed to delete announcement' }, 500);
    }

    return c.json({ message: 'Announcement deleted successfully' });

  } catch (error: any) {
    console.log(`Error in delete announcement route: ${error.message}`);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Mark announcement as read
app.patch("/announcements/:id/read", async (c) => {
  try {
    const authResult = await verifyAuth(c.req.header('Authorization'));

    if (authResult.error || !authResult.user) {
      return c.json({ error: authResult.error }, 401);
    }

    const announcementId = c.req.param('id');

    const { data: announcement, error } = await supabase
      .from('announcements')
      .update({ is_read: true })
      .eq('id', announcementId)
      .select()
      .single();

    if (error) {
      console.log(`Error marking announcement as read: ${error.message}`);
      return c.json({ error: 'Failed to mark announcement as read' }, 500);
    }

    return c.json(announcement);

  } catch (error: any) {
    console.log(`Error in mark as read route: ${error.message}`);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Health check endpoint
app.get("/make-server-3655f26e/health", (c) => {
  return c.json({ status: "ok", message: "University Management System API is running" });
});

Deno.serve(app.fetch);