-- Add missing columns to student table
ALTER TABLE student ADD COLUMN IF NOT EXISTS dob DATE;
ALTER TABLE student ADD COLUMN IF NOT EXISTS contact TEXT;

-- Update indexes if needed
CREATE INDEX IF NOT EXISTS idx_student_dob ON student(dob);
CREATE INDEX IF NOT EXISTS idx_student_contact ON student(contact);
