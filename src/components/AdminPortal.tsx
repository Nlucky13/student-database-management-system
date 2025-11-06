import React, { useState, useEffect } from "react";
import { useStudents } from "../hooks/useStudents";
import { useCourses } from "../hooks/useCourses";
import { useGrades, Grade } from "../hooks/useGrades";
import { useAttendance, AttendanceRecord } from "../hooks/useAttendance";
import { useFees } from "../hooks/useFees";
import { enrollStudent, unenrollStudent, getStudentFees } from "../utils/api";

/* ----------------------- Types ----------------------- */
type Student = {
  id: string;
  name: string;
  email?: string;
  roll_number: string | null;
  course: string | null;
  dob?: string | null;
  contact?: string | null;
  attendancePercent?: number;
  feesDue?: number;
  marks?: Record<string, number>;
  created_at?: string;
  updated_at?: string;
  user_id?: string;
  semester?: string | null;
  total_attendance_percent?: number;
};

type Course = {
  id: string;
  title: string;
  seats: number;
};

type Exam = {
  id: string;
  title: string;
  courseId: string;
};

/* ----------------------- Mock Data ----------------------- */

interface AdminPortalProps {
  onLogout: () => void;
}

export function AdminPortal({
  onLogout,
}: AdminPortalProps): JSX.Element {
  const [activeSection, setActiveSection] =
    useState("dashboard");
  const { students, isLoading: studentsLoading, addStudent, editStudent, deleteStudent } = useStudents();
  const mappedStudents = students.map(s => ({
    ...s,
    roll_number: s.roll_number || '',
    course: s.course || '',
    attendancePercent: s.total_attendance_percent || 0,
  }));
  const { courses, isLoading: coursesLoading } = useCourses();
  const [exams] = useState<Exam[]>([]);

  // Student CRUD functions are now handled by useStudents hook

  /* ---------- enrollment ---------- */
  async function enrollStudentToCourse(
    studentId: string,
    courseTitle: string,
  ) {
    try {
      // Find course by title to get courseId
      const course = courses.find(c => c.title === courseTitle);
      if (!course) {
        alert('Course not found');
        return;
      }
      await enrollStudent({ studentId, courseId: course.id });
      // Refresh students data to show updated enrollment
      // Note: This might need adjustment based on how enrollment affects student display
    } catch (error) {
      console.error('Error enrolling student:', error);
      alert('Failed to enroll student');
    }
  }

  async function unenrollStudentFromCourse(
    studentId: string,
    courseTitle: string,
  ) {
    try {
      // Find course by title to get courseId
      const course = courses.find(c => c.title === courseTitle);
      if (!course) {
        alert('Course not found');
        return;
      }
      await unenrollStudent(studentId, course.id);
      // Refresh students data to show updated enrollment
    } catch (error) {
      console.error('Error unenrolling student:', error);
      alert('Failed to unenroll student');
    }
  }

  // Attendance functions are now handled by useAttendance hook
  const { markAttendance } = useAttendance();

  // Exam marks functions are now handled by useGrades hook
  const { addGrade } = useGrades();

  // Fees functions need to be updated to use API calls
  const { updateFee } = useFees();

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: "📊" },
    { id: "students", label: "Students", icon: "👥" },
    { id: "enrollment", label: "Enrollments", icon: "📝" },
    { id: "attendance", label: "Attendance", icon: "📅" },
    { id: "exams", label: "Exams", icon: "📋" },
    { id: "fees", label: "Fees", icon: "💰" },
    { id: "reports", label: "Reports", icon: "📈" },
  ];

  const renderContent = () => {
    switch (activeSection) {
      case "dashboard":
        return (
          <AdminDashboard
            students={mappedStudents}
            courses={courses}
            setActiveSection={setActiveSection}
          />
        );
      case "students":
        return (
          <StudentManagement
            students={mappedStudents}
            addStudent={addStudent}
            updateStudent={editStudent}
            deleteStudent={deleteStudent}
          />
        );
      case "enrollment":
        return (
          <CourseEnrollment
            students={mappedStudents}
            courses={courses}
            enroll={enrollStudentToCourse}
          />
        );
      case "attendance":
        return (
          <AttendanceManagement
            students={mappedStudents}
            markAttendance={markAttendance}
          />
        );
      case "exams":
        return (
          <ExamsManagement
            students={mappedStudents}
            exams={exams}
            uploadMark={addGrade}
          />
        );
      case "fees":
        return (
          <FeesManagement
            students={mappedStudents}
            payFees={updateFee}
          />
        );
      case "reports":
        return <ReportsSection students={mappedStudents} />;
      default:
        return (
          <AdminDashboard
            students={mappedStudents}
            courses={courses}
            setActiveSection={setActiveSection}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#000000] text-white">
      <div className="flex">
        {/* Sidebar */}
        <div className="w-64 min-h-screen bg-[#1F1F1F] border-r border-[#333333]">
          <div className="p-6">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-8 h-8 bg-[#2563EB] rounded-lg flex items-center justify-center">
                <span className="text-white text-sm font-bold">
                  A
                </span>
              </div>
              <div>
                <h1 className="font-semibold text-white">
                  Admin Portal
                </h1>
                <p className="text-sm text-gray-400">
                  Faculty Management
                </p>
              </div>
            </div>

            <nav className="space-y-2">
              {menuItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveSection(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors ${
                    activeSection === item.id
                      ? "bg-[#2563EB] text-white"
                      : "text-gray-300 hover:bg-[#333333] hover:text-white"
                  }`}
                >
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
          </div>

          <div className="absolute bottom-6 left-6 right-6">
            <button
              onClick={onLogout}
              className="w-full flex items-center gap-3 px-3 py-2 text-gray-300 hover:bg-[#333333] hover:text-white rounded-lg transition-colors"
            >
              <span>🚪</span>
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-6">{renderContent()}</div>
      </div>
    </div>
  );
}

/* ----------------------- Dashboard Component ----------------------- */
function AdminDashboard({
  students,
  courses,
  setActiveSection,
}: {
  students: Student[];
  courses: Course[];
  setActiveSection: (section: string) => void;
}) {
  const avgAttendance =
    students.length === 0
      ? 0
      : Math.round(
          students.reduce(
            (s, x) => s + (x.attendancePercent ?? 0),
            0,
          ) / students.length,
        );

  const dueCount = students.filter(
    (s) => (s.feesDue ?? 0) > 0,
  ).length;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-semibold text-white">
          Admin Dashboard
        </h2>
        <button
          onClick={() => setActiveSection("students")}
          className="px-4 py-2 bg-[#2563EB] text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          Add Student
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-6 mb-8">
        <div className="bg-[#1F1F1F] p-6 rounded-lg border border-[#333333]">
          <div className="text-sm text-gray-400 mb-2">
            Total Students
          </div>
          <div className="text-3xl font-bold text-white">
            {students.length}
          </div>
        </div>
        <div className="bg-[#1F1F1F] p-6 rounded-lg border border-[#333333]">
          <div className="text-sm text-gray-400 mb-2">
            Courses
          </div>
          <div className="text-3xl font-bold text-white">
            {courses.length}
          </div>
        </div>
        <div className="bg-[#1F1F1F] p-6 rounded-lg border border-[#333333]">
          <div className="text-sm text-gray-400 mb-2">
            Avg Attendance
          </div>
          <div className="text-3xl font-bold text-white">
            {avgAttendance}%
          </div>
        </div>
        <div className="bg-[#1F1F1F] p-6 rounded-lg border border-[#333333]">
          <div className="text-sm text-gray-400 mb-2">
            Pending Fees
          </div>
          <div className="text-3xl font-bold text-white">
            {dueCount}
          </div>
        </div>
      </div>

      {/* Quick Actions and Recent Students */}
      <div className="grid grid-cols-2 gap-6">
        <div className="bg-[#1F1F1F] p-6 rounded-lg border border-[#333333]">
          <h3 className="text-lg font-semibold text-white mb-4">
            Recent Students
          </h3>
          <div className="space-y-3">
            {students.slice(0, 5).map((student) => (
              <div
                key={student.id}
                className="flex justify-between items-center"
              >
                <div>
                  <div className="text-white font-medium">
                    {student.name}
                  </div>
                  <div className="text-sm text-gray-400">
                    {student.roll_number}
                  </div>
                </div>
                <div className="text-sm text-gray-400">
                  {student.course}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-[#1F1F1F] p-6 rounded-lg border border-[#333333]">
          <h3 className="text-lg font-semibold text-white mb-4">
            Quick Actions
          </h3>
          <div className="space-y-3">
            <button
              onClick={() => setActiveSection("enrollment")}
              className="w-full text-left px-4 py-3 bg-[#333333] hover:bg-[#404040] rounded-lg transition-colors"
            >
              <div className="text-white font-medium">
                Enroll Student
              </div>
              <div className="text-sm text-gray-400">
                Assign students to courses
              </div>
            </button>
            <button
              onClick={() => setActiveSection("attendance")}
              className="w-full text-left px-4 py-3 bg-[#333333] hover:bg-[#404040] rounded-lg transition-colors"
            >
              <div className="text-white font-medium">
                Mark Attendance
              </div>
              <div className="text-sm text-gray-400">
                Record class attendance
              </div>
            </button>
            <button
              onClick={() => setActiveSection("exams")}
              className="w-full text-left px-4 py-3 bg-[#333333] hover:bg-[#404040] rounded-lg transition-colors"
            >
              <div className="text-white font-medium">
                Upload Marks
              </div>
              <div className="text-sm text-gray-400">
                Enter exam results
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ----------------------- Student Management ----------------------- */
function StudentManagement({
  students,
  addStudent,
  updateStudent,
  deleteStudent,
}: {
  students: Student[];
  addStudent: (s: Omit<Student, "id">) => void;
  updateStudent: (id: string, p: Partial<Student>) => Promise<any>;
  deleteStudent: (id: string) => void;
}) {
  const [form, setForm] = useState<Omit<Student, "id">>({
    name: "",
    email: "",
    roll_number: "",
    course: "",
    dob: "",
    contact: "",
    feesDue: 0,
    attendancePercent: 0,
    marks: {},
  });

  async function onAdd() {
    if (!form.name || !form.roll_number || !form.email) {
      alert("Please enter name, roll number, and email");
      return;
    }
    try {
      await addStudent({
        ...form,
        user_id: '', // This should be generated by the backend
      });
      setForm({
        name: "",
        email: "",
        roll_number: "",
        course: "",
        dob: "",
        contact: "",
        feesDue: 0,
        attendancePercent: 0,
        marks: {},
      });
    } catch (error) {
      console.error('Error adding student:', error);
      alert('Failed to add student');
    }
  }

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-6 text-white">
        Student Management
      </h2>

      <div className="grid grid-cols-3 gap-6">
        {/* Add Student Form */}
        <div className="col-span-2 bg-[#1F1F1F] p-6 rounded-lg border border-[#333333]">
          <h3 className="text-lg font-semibold text-white mb-4">
            Add New Student
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-white mb-2">
                Name
              </label>
              <input
                className="w-full bg-[#333333] border border-[#555555] rounded-lg px-3 py-2 text-[#A1A1A1] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent"
                value={form.name}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    name: e.target.value,
                  }))
                }
              />
            </div>
            <div>
              <label className="block text-sm text-white mb-2">
                Roll Number
              </label>
              <input
                className="w-full bg-[#333333] border border-[#555555] rounded-lg px-3 py-2 text-[#A1A1A1] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent"
                value={form.roll_number}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    roll_number: e.target.value,
                  }))
                }
              />
            </div>
            <div>
              <label className="block text-sm text-white mb-2">
                Email
              </label>
              <input
                className="w-full bg-[#333333] border border-[#555555] rounded-lg px-3 py-2 text-[#A1A1A1] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent"
                type="email"
                value={form.email}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    email: e.target.value,
                  }))
                }
              />
            </div>
            <div>
              <label className="block text-sm text-white mb-2">
                Course
              </label>
              <input
                className="w-full bg-[#333333] border border-[#555555] rounded-lg px-3 py-2 text-[#A1A1A1] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent"
                placeholder="e.g. Computer Science"
                value={form.course}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    course: e.target.value,
                  }))
                }
              />
            </div>
            <div>
              <label className="block text-sm text-white mb-2">
                Contact
              </label>
              <input
                className="w-full bg-[#333333] border border-[#555555] rounded-lg px-3 py-2 text-[#A1A1A1] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent"
                value={form.contact}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    contact: e.target.value,
                  }))
                }
              />
            </div>
            <div>
              <label className="block text-sm text-white mb-2">
                Date of Birth
              </label>
              <input
                className="w-full bg-[#333333] border border-[#555555] rounded-lg px-3 py-2 text-[#A1A1A1] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent"
                type="date"
                value={form.dob}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    dob: e.target.value,
                  }))
                }
              />
            </div>
            <div>
              <label className="block text-sm text-white mb-2">
                Fees Due
              </label>
              <input
                className="w-full bg-[#333333] border border-[#555555] rounded-lg px-3 py-2 text-[#A1A1A1] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent"
                type="number"
                value={form.feesDue}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    feesDue: +e.target.value,
                  }))
                }
              />
            </div>
          </div>

          <div className="mt-6 flex gap-3">
            <button
              onClick={onAdd}
              className="px-4 py-2 bg-[#2563EB] text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              Add Student
            </button>
            <button
              onClick={() =>
                setForm({
                  name: "",
                  email: "",
                  roll_number: "",
                  course: "",
                  dob: "",
                  contact: "",
                  feesDue: 0,
                  attendancePercent: 0,
                  marks: {},
                })
              }
              className="px-4 py-2 bg-[#333333] text-white rounded-lg hover:bg-[#404040] transition-colors"
            >
              Clear Form
            </button>
          </div>
        </div>

        {/* Student List */}
        <div className="bg-[#1F1F1F] p-6 rounded-lg border border-[#333333]">
          <h3 className="text-lg font-semibold text-white mb-4">
            Student List
          </h3>
          <div className="max-h-[500px] overflow-y-auto">
            {students.length === 0 ? (
              <div className="text-center text-gray-400 py-8">
                No students registered
              </div>
            ) : (
              <div className="space-y-3">
                {students.map((student) => (
                  <div
                    key={student.id}
                    className="bg-[#333333] p-3 rounded-lg"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="text-white font-medium">
                          {student.name}
                        </div>
                        <div className="text-sm text-gray-400">
                          {student.roll_number}
                        </div>
                        <div className="text-sm text-gray-400">
                          {student.course}
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <button
                          onClick={() =>
                            updateStudent(student.id, {
                              name: student.name + " (edited)",
                            })
                          }
                          className="px-2 py-1 bg-[#2563EB] text-white text-xs rounded hover:bg-blue-600 transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() =>
                            deleteStudent(student.id)
                          }
                          className="px-2 py-1 bg-red-600 text-white text-xs rounded hover:bg-red-700 transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ----------------------- Course Enrollment ----------------------- */
function CourseEnrollment({
  students,
  courses,
  enroll,
}: {
  students: Student[];
  courses: Course[];
  enroll: (studentId: string, courseTitle: string) => void;
}) {
  const [selStudent, setSelStudent] = useState<string | null>(
    students[0]?.id ?? null,
  );
  const [selCourse, setSelCourse] = useState<string | null>(
    courses[0]?.title ?? null,
  );

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-6 text-white">
        Course Enrollment
      </h2>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 bg-[#1F1F1F] p-6 rounded-lg border border-[#333333]">
          <h3 className="text-lg font-semibold text-white mb-4">
            Enroll Student
          </h3>

          <div className="space-y-4">
            <div>
              <label className="block text-sm text-white mb-2">
                Select Student
              </label>
              <select
                className="w-full bg-[#333333] border border-[#555555] rounded-lg px-3 py-2 text-[#A1A1A1] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent"
                value={selStudent ?? ""}
                onChange={(e) => setSelStudent(e.target.value)}
              >
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} — {s.roll_number}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm text-white mb-2">
                Select Course
              </label>
              <select
                className="w-full bg-[#333333] border border-[#555555] rounded-lg px-3 py-2 text-[#A1A1A1] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent"
                value={selCourse ?? ""}
                onChange={(e) => setSelCourse(e.target.value)}
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.title}>
                    {c.title} ({c.seats} seats)
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={() => {
                if (!selStudent || !selCourse)
                  return alert(
                    "Select both student and course",
                  );
                enroll(selStudent, selCourse);
                alert("Student enrolled successfully!");
              }}
              className="px-4 py-2 bg-[#2563EB] text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              Enroll Student
            </button>
          </div>
        </div>

        <div className="bg-[#1F1F1F] p-6 rounded-lg border border-[#333333]">
          <h3 className="text-lg font-semibold text-white mb-4">
            Current Enrollments
          </h3>
          <div className="space-y-3">
            {students.map((student) => (
              <div
                key={student.id}
                className="bg-[#333333] p-3 rounded-lg"
              >
                <div className="text-white font-medium">
                  {student.name}
                </div>
                <div className="text-sm text-gray-400">
                  {student.course || "Not enrolled"}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ----------------------- Attendance Management ----------------------- */
function AttendanceManagement({
  students,
  markAttendance,
}: {
  students: Student[];
  markAttendance: (attendanceData: Omit<AttendanceRecord, 'id'>) => Promise<AttendanceRecord>;
}) {
  const [date, setDate] = useState<string>(() =>
    new Date().toISOString().slice(0, 10),
  );
  const [localMarks, setLocalMarks] = useState<
    Record<string, number>
  >(
    Object.fromEntries(
      students.map((s) => [s.id, s.attendancePercent ?? 0]),
    ),
  );

  async function onSave() {
    try {
      await Promise.all(
        Object.entries(localMarks).map(([id, p]) =>
          markAttendance({
            studentId: id,
            courseName: students.find(s => s.id === id)?.course || '',
            status: p >= 75 ? 'present' : 'absent',
            date: date
          })
        )
      );
      alert("Attendance saved successfully!");
    } catch (error) {
      console.error('Error saving attendance:', error);
      alert("Failed to save attendance");
    }
  }

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-6 text-white">
        Attendance Management
      </h2>

      <div className="bg-[#1F1F1F] p-6 rounded-lg border border-[#333333] mb-6">
        <div className="flex gap-4 items-center">
          <div>
            <label className="block text-sm text-white mb-2">
              Class/Section
            </label>
            <input
              className="bg-[#333333] border border-[#555555] rounded-lg px-3 py-2 text-[#A1A1A1] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent"
              placeholder="e.g. CS-A"
            />
          </div>
          <div>
            <label className="block text-sm text-white mb-2">
              Date
            </label>
            <input
              className="bg-[#333333] border border-[#555555] rounded-lg px-3 py-2 text-[#A1A1A1] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
          <button
            onClick={onSave}
            className="mt-6 px-4 py-2 bg-[#2563EB] text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            Save Attendance
          </button>
        </div>
      </div>

      <div className="bg-[#1F1F1F] rounded-lg border border-[#333333]">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b border-[#333333]">
              <tr>
                <th className="text-left px-6 py-4 text-white">
                  Student
                </th>
                <th className="text-left px-6 py-4 text-white">
                  Roll Number
                </th>
                <th className="text-left px-6 py-4 text-white">
                  Attendance %
                </th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => (
                <tr
                  key={student.id}
                  className="border-b border-[#333333]"
                >
                  <td className="px-6 py-4 text-white">
                    {student.name}
                  </td>
                  <td className="px-6 py-4 text-gray-400">
                    {student.roll_number}
                  </td>
                  <td className="px-6 py-4">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      className="w-24 bg-[#333333] border border-[#555555] rounded-lg px-3 py-2 text-[#A1A1A1] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent"
                      value={localMarks[student.id] ?? 0}
                      onChange={(e) =>
                        setLocalMarks((p) => ({
                          ...p,
                          [student.id]: Number(e.target.value),
                        }))
                      }
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ----------------------- Exams Management ----------------------- */
function ExamsManagement({
  students,
  exams,
  uploadMark,
}: {
  students: Student[];
  exams: Exam[];
  uploadMark: (
    gradeData: Omit<Grade, 'id'>,
  ) => Promise<Grade>;
}) {
  const [selExam, setSelExam] = useState<string>(
    exams[0]?.id ?? "",
  );
  const [marks, setMarks] = useState<Record<string, number>>(
    Object.fromEntries(
      students.map((s) => [s.id, s.marks?.[selExam] ?? 0]),
    ),
  );

  async function applyUpload() {
    try {
      const selectedExam = exams.find(ex => ex.id === selExam);
      if (!selectedExam) return;

      await Promise.all(
        Object.entries(marks).map(([sid, m]) =>
          uploadMark({
            studentId: sid,
            courseName: selectedExam.courseId,
            assignmentName: selectedExam.title,
            score: m ?? 0,
            maxScore: 100,
            grade: (m ?? 0) >= 90 ? 'A' : (m ?? 0) >= 80 ? 'B' : (m ?? 0) >= 70 ? 'C' : 'D',
            type: 'exam',
            date: new Date().toISOString().split('T')[0]
          })
        )
      );
      alert("Marks uploaded successfully!");
    } catch (error) {
      console.error('Error uploading marks:', error);
      alert("Failed to upload marks");
    }
  }

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-6 text-white">
        Exams & Results
      </h2>

      <div className="bg-[#1F1F1F] p-6 rounded-lg border border-[#333333] mb-6">
        <div className="flex gap-4 items-center">
          <div>
            <label className="block text-sm text-white mb-2">
              Select Exam
            </label>
            <select
              className="bg-[#333333] border border-[#555555] rounded-lg px-3 py-2 text-[#A1A1A1] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent"
              value={selExam}
              onChange={(e) => setSelExam(e.target.value)}
            >
              {exams.map((ex) => (
                <option key={ex.id} value={ex.id}>
                  {ex.title}
                </option>
              ))}
            </select>
          </div>
          <button
            onClick={() => {
              setMarks(
                Object.fromEntries(
                  students.map((s) => [
                    s.id,
                    s.marks?.[selExam] ?? 0,
                  ]),
                ),
              );
            }}
            className="mt-6 px-4 py-2 bg-[#333333] text-white rounded-lg hover:bg-[#404040] transition-colors"
          >
            Load Marks
          </button>
          <button
            onClick={() =>
              alert("Results published successfully!")
            }
            className="mt-6 px-4 py-2 bg-[#2563EB] text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            Publish Results
          </button>
        </div>
      </div>

      <div className="bg-[#1F1F1F] rounded-lg border border-[#333333]">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b border-[#333333]">
              <tr>
                <th className="text-left px-6 py-4 text-white">
                  Student
                </th>
                <th className="text-left px-6 py-4 text-white">
                  Roll Number
                </th>
                <th className="text-left px-6 py-4 text-white">
                  Marks
                </th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => (
                <tr
                  key={student.id}
                  className="border-b border-[#333333]"
                >
                  <td className="px-6 py-4 text-white">
                    {student.name}
                  </td>
                  <td className="px-6 py-4 text-gray-400">
                    {student.roll_number}
                  </td>
                  <td className="px-6 py-4">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      className="w-24 bg-[#333333] border border-[#555555] rounded-lg px-3 py-2 text-[#A1A1A1] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent"
                      value={marks[student.id] ?? 0}
                      onChange={(e) =>
                        setMarks((p) => ({
                          ...p,
                          [student.id]: Number(e.target.value),
                        }))
                      }
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-6 border-t border-[#333333]">
          <div className="flex gap-3">
            <button
              onClick={applyUpload}
              className="px-4 py-2 bg-[#2563EB] text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              Upload Marks
            </button>
            <button
              onClick={() => alert("Downloading marks CSV...")}
              className="px-4 py-2 bg-[#333333] text-white rounded-lg hover:bg-[#404040] transition-colors"
            >
              Download CSV
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ----------------------- Fees Management ----------------------- */
function FeesManagement({
  students,
  payFees,
}: {
  students: Student[];
  payFees: (feeId: string, updates: Record<string, any>) => Promise<any>;
}) {
  const [sel, setSel] = useState<string | null>(
    students[0]?.id ?? null,
  );
  const [amt, setAmt] = useState<number>(0);
  const [studentFees, setStudentFees] = useState<any[]>([]);
  const [loadingFees, setLoadingFees] = useState(false);

  // Fetch student fees when student is selected
  useEffect(() => {
    if (!sel) {
      setStudentFees([]);
      return;
    }

    const fetchFees = async () => {
      try {
        setLoadingFees(true);
        const fees = await getStudentFees(sel);
        setStudentFees(fees.fees || []);
      } catch (error) {
        console.error('Error fetching student fees:', error);
        setStudentFees([]);
      } finally {
        setLoadingFees(false);
      }
    };

    fetchFees();
  }, [sel]);

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-6 text-white">
        Fees Management
      </h2>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 bg-[#1F1F1F] p-6 rounded-lg border border-[#333333]">
          <h3 className="text-lg font-semibold text-white mb-4">
            Process Payment
          </h3>

          <div className="space-y-4">
            <div>
              <label className="block text-sm text-white mb-2">
                Select Student
              </label>
              <select
                className="w-full bg-[#333333] border border-[#555555] rounded-lg px-3 py-2 text-[#A1A1A1] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent"
                value={sel ?? ""}
                onChange={(e) => setSel(e.target.value)}
              >
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} — Due: ₹{s.feesDue ?? 0}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm text-white mb-2">
                Payment Amount
              </label>
              <input
                type="number"
                className="w-full bg-[#333333] border border-[#555555] rounded-lg px-3 py-2 text-[#A1A1A1] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent"
                value={amt}
                onChange={(e) => setAmt(Number(e.target.value))}
              />
            </div>

            <button
              onClick={async () => {
                if (!sel)
                  return alert("Please select a student");
                if (amt <= 0)
                  return alert("Please enter a valid amount");

                // Find pending fees for this student
                const pendingFees = studentFees.filter(fee => fee.status === 'pending');
                if (pendingFees.length === 0) {
                  alert("No pending fees for this student");
                  return;
                }

                try {
                  // Process payment for the first pending fee
                  const feeToPay = pendingFees[0];
                  await payFees(feeToPay.id, { status: 'paid', paidDate: new Date().toISOString() });
                  alert("Payment processed successfully!");
                  setAmt(0);
                  // Refresh fees list
                  const fees = await getStudentFees(sel);
                  setStudentFees(fees.fees || []);
                } catch (error) {
                  console.error('Error processing payment:', error);
                  alert("Failed to process payment");
                }
              }}
              className="px-4 py-2 bg-[#2563EB] text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              Process Payment
            </button>
          </div>
        </div>

        <div className="bg-[#1F1F1F] p-6 rounded-lg border border-[#333333]">
          <h3 className="text-lg font-semibold text-white mb-4">
            Pending Fees
          </h3>
          <div className="space-y-3">
            {students.filter((s) => (s.feesDue ?? 0) > 0)
              .length === 0 ? (
              <div className="text-center text-gray-400 py-4">
                No pending fees
              </div>
            ) : (
              students
                .filter((s) => (s.feesDue ?? 0) > 0)
                .map((student) => (
                  <div
                    key={student.id}
                    className="bg-[#333333] p-3 rounded-lg"
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="text-white font-medium">
                          {student.name}
                        </div>
                        <div className="text-sm text-gray-400">
                          {student.roll_number}
                        </div>
                      </div>
                      <div className="text-white font-medium">
                        ₹{student.feesDue}
                      </div>
                    </div>
                  </div>
                ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ----------------------- Reports Section ----------------------- */
function ReportsSection({ students }: { students: Student[] }) {
  const byCourse = students.reduce<Record<string, number>>(
    (acc, s) => {
      acc[s.course ?? "Unassigned"] =
        (acc[s.course ?? "Unassigned"] ?? 0) + 1;
      return acc;
    },
    {},
  );

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-6 text-white">
        Reports & Analytics
      </h2>

      <div className="grid grid-cols-2 gap-6">
        <div className="bg-[#1F1F1F] p-6 rounded-lg border border-[#333333]">
          <h3 className="text-lg font-semibold text-white mb-4">
            Students by Course
          </h3>
          <div className="space-y-3">
            {Object.entries(byCourse).map(([course, count]) => (
              <div
                key={course}
                className="flex justify-between items-center"
              >
                <span className="text-white">{course}</span>
                <span className="text-[#2563EB] font-semibold">
                  {count}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-[#1F1F1F] p-6 rounded-lg border border-[#333333]">
          <h3 className="text-lg font-semibold text-white mb-4">
            Attendance Overview
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-white">
                Average Attendance:
              </span>
              <span className="text-[#2563EB] font-semibold">
                {Math.round(
                  (students.reduce(
                    (s, x) => s + (x.attendancePercent ?? 0),
                    0,
                  ) /
                    Math.max(1, students.length)) *
                    100,
                ) / 100}
                %
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-white">
                Students Above 90%:
              </span>
              <span className="text-green-400 font-semibold">
                {
                  students.filter(
                    (s) => (s.attendancePercent ?? 0) >= 90,
                  ).length
                }
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-white">
                Students Below 75%:
              </span>
              <span className="text-red-400 font-semibold">
                {
                  students.filter(
                    (s) => (s.attendancePercent ?? 0) < 75,
                  ).length
                }
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6">
        <button
          onClick={() => alert("Exporting all data to CSV...")}
          className="px-4 py-2 bg-[#2563EB] text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          Export All Data
        </button>
      </div>
    </div>
  );
}