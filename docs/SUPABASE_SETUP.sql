-- ============================================================
-- STUDENT MANAGEMENT SYSTEM - SUPABASE DATABASE SETUP
-- ============================================================
--
-- Instructions:
-- 1. Open your Supabase Dashboard
-- 2. Go to SQL Editor
-- 3. Create a new query
-- 4. Paste this entire file
-- 5. Click "Run" to execute
--
-- This will create all necessary tables, indexes, RLS policies,
-- and functions for your Student Management System.
-- ============================================================

-- ============================================================
-- 1. CREATE TABLES
-- ============================================================

-- Admin table
CREATE TABLE IF NOT EXISTS admin (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  permissions JSONB DEFAULT '["all"]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Student table
CREATE TABLE IF NOT EXISTS student (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  roll_number TEXT UNIQUE,
  course TEXT,
  semester TEXT,
  total_attendance_percent NUMERIC DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Teacher table
CREATE TABLE IF NOT EXISTS teacher (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  department TEXT,
  employee_id TEXT UNIQUE,
  courses JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Parent table
CREATE TABLE IF NOT EXISTS parent (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT,
  child_ids JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Course table
CREATE TABLE IF NOT EXISTS course (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  code TEXT UNIQUE NOT NULL,
  department TEXT,
  credits INTEGER DEFAULT 3,
  instructor TEXT,
  semester TEXT,
  max_students INTEGER DEFAULT 50,
  enrolled INTEGER DEFAULT 0,
  schedule JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enrollment table (junction table for students and courses)
CREATE TABLE IF NOT EXISTS enrollment (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID REFERENCES student(id) ON DELETE CASCADE,
  course_id UUID REFERENCES course(id) ON DELETE CASCADE,
  enrollment_date DATE DEFAULT CURRENT_DATE,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(student_id, course_id)
);

-- Grade table
CREATE TABLE IF NOT EXISTS grade (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID REFERENCES student(id) ON DELETE CASCADE,
  course_id UUID REFERENCES course(id) ON DELETE CASCADE,
  assignment_name TEXT NOT NULL,
  score NUMERIC NOT NULL,
  max_score NUMERIC NOT NULL,
  grade TEXT NOT NULL,
  type TEXT DEFAULT 'assignment',
  date DATE DEFAULT CURRENT_DATE,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Attendance table
CREATE TABLE IF NOT EXISTS attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID REFERENCES student(id) ON DELETE CASCADE,
  course_id UUID REFERENCES course(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('present', 'absent', 'late')),
  date DATE DEFAULT CURRENT_DATE,
  marked_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(student_id, course_id, date)
);

-- Fees table
CREATE TABLE IF NOT EXISTS fee (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID REFERENCES student(id) ON DELETE CASCADE,
  amount NUMERIC NOT NULL,
  description TEXT NOT NULL,
  due_date DATE NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'overdue')),
  paid_date DATE,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================================
-- 2. CREATE INDEXES FOR PERFORMANCE
-- ============================================================

-- Admin indexes
CREATE INDEX IF NOT EXISTS idx_admin_user_id ON admin(user_id);
CREATE INDEX IF NOT EXISTS idx_admin_email ON admin(email);

-- Student indexes
CREATE INDEX IF NOT EXISTS idx_student_user_id ON student(user_id);
CREATE INDEX IF NOT EXISTS idx_student_email ON student(email);
CREATE INDEX IF NOT EXISTS idx_student_roll_number ON student(roll_number);
CREATE INDEX IF NOT EXISTS idx_student_course ON student(course);

-- Teacher indexes
CREATE INDEX IF NOT EXISTS idx_teacher_user_id ON teacher(user_id);
CREATE INDEX IF NOT EXISTS idx_teacher_email ON teacher(email);
CREATE INDEX IF NOT EXISTS idx_teacher_employee_id ON teacher(employee_id);

-- Parent indexes
CREATE INDEX IF NOT EXISTS idx_parent_user_id ON parent(user_id);
CREATE INDEX IF NOT EXISTS idx_parent_email ON parent(email);

-- Course indexes
CREATE INDEX IF NOT EXISTS idx_course_code ON course(code);
CREATE INDEX IF NOT EXISTS idx_course_department ON course(department);
CREATE INDEX IF NOT EXISTS idx_course_semester ON course(semester);

-- Enrollment indexes
CREATE INDEX IF NOT EXISTS idx_enrollment_student_id ON enrollment(student_id);
CREATE INDEX IF NOT EXISTS idx_enrollment_course_id ON enrollment(course_id);
CREATE INDEX IF NOT EXISTS idx_enrollment_status ON enrollment(status);

-- Grade indexes
CREATE INDEX IF NOT EXISTS idx_grade_student_id ON grade(student_id);
CREATE INDEX IF NOT EXISTS idx_grade_course_id ON grade(course_id);
CREATE INDEX IF NOT EXISTS idx_grade_type ON grade(type);
CREATE INDEX IF NOT EXISTS idx_grade_date ON grade(date);

-- Attendance indexes
CREATE INDEX IF NOT EXISTS idx_attendance_student_id ON attendance(student_id);
CREATE INDEX IF NOT EXISTS idx_attendance_course_id ON attendance(course_id);
CREATE INDEX IF NOT EXISTS idx_attendance_date ON attendance(date);
CREATE INDEX IF NOT EXISTS idx_attendance_status ON attendance(status);

-- Fees indexes
CREATE INDEX IF NOT EXISTS idx_fees_student_id ON fee(student_id);
CREATE INDEX IF NOT EXISTS idx_fees_status ON fee(status);
CREATE INDEX IF NOT EXISTS idx_fees_due_date ON fee(due_date);

-- ============================================================
-- 3. CREATE TRIGGER FOR UPDATED_AT TIMESTAMP
-- ============================================================

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for all tables
CREATE TRIGGER update_admin_updated_at BEFORE UPDATE ON admin FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_student_updated_at BEFORE UPDATE ON student FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_teacher_updated_at BEFORE UPDATE ON teacher FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_parent_updated_at BEFORE UPDATE ON parent FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_course_updated_at BEFORE UPDATE ON course FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_enrollment_updated_at BEFORE UPDATE ON enrollment FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_grade_updated_at BEFORE UPDATE ON grade FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_attendance_updated_at BEFORE UPDATE ON attendance FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_fees_updated_at BEFORE UPDATE ON fee FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- 4. ENABLE ROW LEVEL SECURITY (RLS)
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE admin ENABLE ROW LEVEL SECURITY;
ALTER TABLE student ENABLE ROW LEVEL SECURITY;
ALTER TABLE teacher ENABLE ROW LEVEL SECURITY;
ALTER TABLE parent ENABLE ROW LEVEL SECURITY;
ALTER TABLE course ENABLE ROW LEVEL SECURITY;
ALTER TABLE enrollment ENABLE ROW LEVEL SECURITY;
ALTER TABLE grade ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE fee ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- 5. CREATE RLS POLICIES
-- ============================================================

-- Admin policies
DROP POLICY IF EXISTS "Admins can view own record" ON admin;
CREATE POLICY "Admins can view own record" ON admin
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins can update own record" ON admin;
CREATE POLICY "Admins can update own record" ON admin
  FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Service role can manage admins" ON admin;
CREATE POLICY "Service role can manage admins" ON admin
  FOR ALL TO service_role USING (true);

-- Student policies
DROP POLICY IF EXISTS "Students can view own record" ON student;
CREATE POLICY "Students can view own record" ON student
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Students can update own record" ON student;
CREATE POLICY "Students can update own record" ON student
  FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins and teachers can view all students" ON student;
CREATE POLICY "Admins and teachers can view all students" ON student
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE id = auth.uid()
      AND raw_user_meta_data->>'role' IN ('admin', 'teacher')
    )
  );

DROP POLICY IF EXISTS "Admins can manage students" ON student;
CREATE POLICY "Admins can manage students" ON student
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE id = auth.uid()
      AND raw_user_meta_data->>'role' = 'admin'
    )
  );

DROP POLICY IF EXISTS "Service role can manage students" ON student;
CREATE POLICY "Service role can manage students" ON student
  FOR ALL TO service_role USING (true);

-- Teacher policies
DROP POLICY IF EXISTS "Teachers can view own record" ON teacher;
CREATE POLICY "Teachers can view own record" ON teacher
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Teachers can update own record" ON teacher;
CREATE POLICY "Teachers can update own record" ON teacher
  FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins can view all teachers" ON teacher;
CREATE POLICY "Admins can view all teachers" ON teacher
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE id = auth.uid()
      AND raw_user_meta_data->>'role' = 'admin'
    )
  );

DROP POLICY IF EXISTS "Admins can manage teachers" ON teacher;
CREATE POLICY "Admins can manage teachers" ON teacher
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE id = auth.uid()
      AND raw_user_meta_data->>'role' = 'admin'
    )
  );

DROP POLICY IF EXISTS "Service role can manage teachers" ON teacher;
CREATE POLICY "Service role can manage teachers" ON teacher
  FOR ALL TO service_role USING (true);

-- Parent policies
DROP POLICY IF EXISTS "Parents can view own record" ON parent;
CREATE POLICY "Parents can view own record" ON parent
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Parents can update own record" ON parent;
CREATE POLICY "Parents can update own record" ON parent
  FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins can view all parents" ON parent;
CREATE POLICY "Admins can view all parents" ON parent
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE id = auth.uid()
      AND raw_user_meta_data->>'role' = 'admin'
    )
  );

DROP POLICY IF EXISTS "Admins can manage parents" ON parent;
CREATE POLICY "Admins can manage parents" ON parent
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE id = auth.uid()
      AND raw_user_meta_data->>'role' = 'admin'
    )
  );

DROP POLICY IF EXISTS "Service role can manage parents" ON parent;
CREATE POLICY "Service role can manage parents" ON parent
  FOR ALL TO service_role USING (true);

-- Course policies
DROP POLICY IF EXISTS "Authenticated users can view courses" ON course;
CREATE POLICY "Authenticated users can view courses" ON course
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Admins and teachers can manage courses" ON course;
CREATE POLICY "Admins and teachers can manage courses" ON course
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE id = auth.uid()
      AND raw_user_meta_data->>'role' IN ('admin', 'teacher')
    )
  );

DROP POLICY IF EXISTS "Service role can manage courses" ON course;
CREATE POLICY "Service role can manage courses" ON course
  FOR ALL TO service_role USING (true);

-- Enrollment policies
DROP POLICY IF EXISTS "Students can view own enrollments" ON enrollment;
CREATE POLICY "Students can view own enrollments" ON enrollment
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM student
      WHERE id = enrollment.student_id
      AND user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Admins and teachers can view all enrollments" ON enrollment;
CREATE POLICY "Admins and teachers can view all enrollments" ON enrollment
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE id = auth.uid()
      AND raw_user_meta_data->>'role' IN ('admin', 'teacher')
    )
  );

DROP POLICY IF EXISTS "Admins can manage enrollments" ON enrollment;
CREATE POLICY "Admins can manage enrollments" ON enrollment
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE id = auth.uid()
      AND raw_user_meta_data->>'role' = 'admin'
    )
  );

DROP POLICY IF EXISTS "Service role can manage enrollments" ON enrollment;
CREATE POLICY "Service role can manage enrollments" ON enrollment
  FOR ALL TO service_role USING (true);

-- Grade policies
DROP POLICY IF EXISTS "Students can view own grades" ON grade;
CREATE POLICY "Students can view own grades" ON grade
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM student
      WHERE id = grade.student_id
      AND user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Admins and teachers can view all grades" ON grade;
CREATE POLICY "Admins and teachers can view all grades" ON grade
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE id = auth.uid()
      AND raw_user_meta_data->>'role' IN ('admin', 'teacher')
    )
  );

DROP POLICY IF EXISTS "Admins and teachers can manage grades" ON grade;
CREATE POLICY "Admins and teachers can manage grades" ON grade
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE id = auth.uid()
      AND raw_user_meta_data->>'role' IN ('admin', 'teacher')
    )
  );

DROP POLICY IF EXISTS "Service role can manage grades" ON grade;
CREATE POLICY "Service role can manage grades" ON grade
  FOR ALL TO service_role USING (true);

-- Attendance policies
DROP POLICY IF EXISTS "Students can view own attendance" ON attendance;
CREATE POLICY "Students can view own attendance" ON attendance
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM student
      WHERE id = attendance.student_id
      AND user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Admins and teachers can view all attendance" ON attendance;
CREATE POLICY "Admins and teachers can view all attendance" ON attendance
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE id = auth.uid()
      AND raw_user_meta_data->>'role' IN ('admin', 'teacher')
    )
  );

DROP POLICY IF EXISTS "Admins and teachers can manage attendance" ON attendance;
CREATE POLICY "Admins and teachers can manage attendance" ON attendance
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE id = auth.uid()
      AND raw_user_meta_data->>'role' IN ('admin', 'teacher')
    )
  );

DROP POLICY IF EXISTS "Service role can manage attendance" ON attendance;
CREATE POLICY "Service role can manage attendance" ON attendance
  FOR ALL TO service_role USING (true);

-- Fees policies
DROP POLICY IF EXISTS "Students can view own fees" ON fee;
CREATE POLICY "Students can view own fees" ON fee
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM student
      WHERE id = fee.student_id
      AND user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Parents can view children's fees" ON fee;
CREATE POLICY "Parents can view children's fees" ON fee
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM parent
      WHERE user_id = auth.uid()
      AND fee.student_id = ANY((parent.child_ids)::uuid[])
    )
  );

DROP POLICY IF EXISTS "Admins can view all fees" ON fee;
CREATE POLICY "Admins can view all fees" ON fee
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE id = auth.uid()
      AND raw_user_meta_data->>'role' = 'admin'
    )
  );

DROP POLICY IF EXISTS "Admins can manage fees" ON fee;
CREATE POLICY "Admins can manage fees" ON fee
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE id = auth.uid()
      AND raw_user_meta_data->>'role' = 'admin'
    )
  );

DROP POLICY IF EXISTS "Service role can manage fees" ON fee;
CREATE POLICY "Service role can manage fees" ON fee
  FOR ALL TO service_role USING (true);

-- ============================================================
-- 6. HELPER FUNCTIONS
-- ============================================================

-- Function to get student with attendance percentage
CREATE OR REPLACE FUNCTION get_student_with_attendance(student_uuid UUID)
RETURNS TABLE (
  id UUID,
  name TEXT,
  email TEXT,
  roll_number TEXT,
  course TEXT,
  semester TEXT,
  attendance_percentage NUMERIC
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    s.id,
    s.name,
    s.email,
    s.roll_number,
    s.course,
    s.semester,
    COALESCE(
      ROUND(
        (COUNT(CASE WHEN a.status = 'present' THEN 1 END)::NUMERIC /
         NULLIF(COUNT(a.*), 0)::NUMERIC) * 100,
        2
      ),
      0
    ) as attendance_percentage
  FROM student s
  LEFT JOIN attendance a ON s.id = a.student_id
  WHERE s.id = student_uuid
  GROUP BY s.id, s.name, s.email, s.roll_number, s.course, s.semester;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to calculate course enrollment count
CREATE OR REPLACE FUNCTION update_course_enrollment_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE course SET enrolled = enrolled + 1 WHERE id = NEW.course_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE course SET enrolled = enrolled - 1 WHERE id = OLD.course_id;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update course enrollment count
DROP TRIGGER IF EXISTS trigger_update_course_enrollment ON enrollment;
CREATE TRIGGER trigger_update_course_enrollment
  AFTER INSERT OR DELETE ON enrollment
  FOR EACH ROW
  EXECUTE FUNCTION update_course_enrollment_count();

-- ============================================================
-- 7. GRANT PERMISSIONS
-- ============================================================

-- Grant permissions to authenticated users
GRANT SELECT ON admin, student, teacher, parent, course, enrollment, grade, attendance, fee TO authenticated;
GRANT INSERT ON admin, student, teacher, parent, course, enrollment, grade, attendance, fee TO authenticated;
GRANT UPDATE ON admin, student, teacher, parent, course, enrollment, grade, attendance, fee TO authenticated;
GRANT DELETE ON admin, student, teacher, parent, course, enrollment, grade, attendance, fee TO authenticated;

-- Grant full permissions to service role
GRANT ALL ON admin, student, teacher, parent, course, enrollment, grade, attendance, fee TO service_role;

-- Grant execute permissions on functions
GRANT EXECUTE ON FUNCTION get_student_with_attendance(UUID) TO authenticated;

-- ============================================================
-- 8. CREATE VIEWS FOR EASY DATA ACCESS
-- ============================================================

-- View for students with attendance
CREATE OR REPLACE VIEW view_students_detailed AS
SELECT
  s.*,
  COALESCE(
    ROUND(
      (COUNT(CASE WHEN a.status = 'present' THEN 1 END)::NUMERIC /
       NULLIF(COUNT(a.*), 0)::NUMERIC) * 100,
      2
    ),
    0
  ) as calculated_attendance_percent
FROM student s
LEFT JOIN attendance a ON s.id = a.student_id
GROUP BY s.id;

-- View for courses with enrollment info
CREATE OR REPLACE VIEW view_courses_detailed AS
SELECT
  c.*,
  (c.max_students - c.enrolled) as available_seats
FROM course c;

-- View for grades with student and course info
CREATE OR REPLACE VIEW view_grades_detailed AS
SELECT
  g.*,
  s.name as student_name,
  s.roll_number,
  c.title as course_name,
  c.code as course_code
FROM grade g
JOIN student s ON g.student_id = s.id
JOIN course c ON g.course_id = c.id;

-- View for attendance with student and course info
CREATE OR REPLACE VIEW view_attendance_detailed AS
SELECT
  a.*,
  s.name as student_name,
  s.roll_number,
  c.title as course_name,
  c.code as course_code
FROM attendance a
JOIN student s ON a.student_id = s.id
JOIN course c ON a.course_id = c.id;

-- View for fees with student info
CREATE OR REPLACE VIEW view_fees_detailed AS
SELECT
  f.*,
  s.name as student_name,
  s.roll_number
FROM fee f
JOIN student s ON f.student_id = s.id;

-- Grant permissions on views
GRANT SELECT ON view_students_detailed TO authenticated;
GRANT SELECT ON view_courses_detailed TO authenticated;
GRANT SELECT ON view_grades_detailed TO authenticated;
GRANT SELECT ON view_attendance_detailed TO authenticated;
