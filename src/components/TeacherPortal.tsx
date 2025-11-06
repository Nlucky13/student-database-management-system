import React, { useState } from "react";
import { User, Menu, X, BookOpen, Users, GraduationCap, Calendar, Bell, Search, Edit, Plus, Send, Loader2 } from "lucide-react";
import { useStudents } from "../hooks/useStudents";
import { useCourses } from "../hooks/useCourses";
import { useGrades } from "../hooks/useGrades";
import { useAttendance } from "../hooks/useAttendance";

// Teacher-specific types
type Teacher = {
  id: string;
  name: string;
  employeeId: string;
  department: string;
  email: string;
  phone: string;
};

type StudentRecord = {
  id: string;
  name: string;
  enrollmentNumber: string;
  course: string;
  semester: string;
  email: string;
  phone: string;
  currentGPA: number;
  attendancePercent: number;
  enrolledCourses: string[];
};

type Course = {
  id: string;
  name: string;
  code: string;
  credits: number;
  schedule: string;
  room: string;
  enrolledStudents: number;
  capacity: number;
  semester: string;
};

type Assignment = {
  id: string;
  courseId: string;
  name: string;
  type: "assignment" | "exam" | "quiz";
  maxScore: number;
  dueDate: string;
};

type Grade = {
  id: string;
  studentId: string;
  assignmentId: string;
  score: number;
  submittedDate: string;
};

// Mock teacher data
const mockTeacher: Teacher = {
  id: "T001",
  name: "Dr. Sarah Wilson",
  employeeId: "EMP2024001",
  department: "Computer Science",
  email: "sarah.wilson@university.edu",
  phone: "+1 (555) 123-4567"
};

const mockAssignments: Assignment[] = [
  {
    id: "A001",
    courseId: "CS301",
    name: "Binary Trees Implementation",
    type: "assignment",
    maxScore: 100,
    dueDate: "2024-03-25"
  },
  {
    id: "A002",
    courseId: "CS301",
    name: "Midterm Exam",
    type: "exam",
    maxScore: 100,
    dueDate: "2024-03-20"
  },
  {
    id: "A003",
    courseId: "CS302",
    name: "SQL Query Assignment",
    type: "assignment",
    maxScore: 100,
    dueDate: "2024-03-22"
  }
];

interface TeacherPortalProps {
  onLogout: () => void;
}

export function TeacherPortal({ onLogout }: TeacherPortalProps): JSX.Element {
  const [currentRoute, setCurrentRoute] = useState<"dashboard" | "students" | "grades" | "courses" | "notifications">("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { students, isLoading: studentsLoading } = useStudents();
  const { courses, isLoading: coursesLoading } = useCourses();
  const { grades, isLoading: gradesLoading } = useGrades();
  const { attendance, isLoading: attendanceLoading } = useAttendance();

  // Fallback data for when hooks return empty arrays
  const displayStudents = students.length > 0 ? students : [];
  const displayCourses = courses.length > 0 ? courses : [];

  return (
    <div className="min-h-screen bg-black">
      {/* Header */}
      <TeacherHeader 
        teacher={mockTeacher} 
        onLogout={onLogout}
        onMenuToggle={() => setSidebarOpen(!sidebarOpen)}
        sidebarOpen={sidebarOpen}
      />

      <div className="flex">
        {/* Sidebar */}
        <TeacherSidebar 
          currentRoute={currentRoute}
          setCurrentRoute={setCurrentRoute}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        {/* Main Content */}
        <main className={`flex-1 p-6 transition-all duration-300 ${sidebarOpen ? 'lg:ml-64' : 'ml-0'}`}>
          <div className="max-w-7xl mx-auto">
            {(studentsLoading || coursesLoading || gradesLoading || attendanceLoading) ? (
              <div className="flex items-center justify-center h-64">
                <Loader2 className="h-8 w-8 animate-spin" />
                <span className="ml-2 text-white">Loading teacher data...</span>
              </div>
            ) : (
              <>
                {currentRoute === "dashboard" && (
                  <TeacherDashboard
                    teacher={mockTeacher}
                    students={displayStudents}
                    courses={displayCourses}
                  />
                )}
                {currentRoute === "students" && <StudentRecords students={displayStudents} />}
                {currentRoute === "grades" && <GradeEntry students={displayStudents} courses={displayCourses} assignments={mockAssignments} />}
                {currentRoute === "courses" && <CourseInformation courses={displayCourses} students={displayStudents} />}
                {currentRoute === "notifications" && <SendNotifications students={displayStudents} courses={displayCourses} />}
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

function TeacherHeader({ 
  teacher, 
  onLogout, 
  onMenuToggle, 
  sidebarOpen 
}: { 
  teacher: Teacher; 
  onLogout: () => void;
  onMenuToggle: () => void;
  sidebarOpen: boolean;
}) {
  return (
    <header className="bg-[#1F1F1F] border-b border-gray-800 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={onMenuToggle}
            className="lg:hidden p-2 rounded-md text-white hover:bg-gray-700 transition-colors"
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-[#2563EB] flex items-center justify-center">
              <User className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-white font-semibold">{teacher.name}</h1>
              <p className="text-[#AAAAAA] text-sm">{teacher.department} • {teacher.employeeId}</p>
            </div>
          </div>
        </div>

        <button
          onClick={onLogout}
          className="px-4 py-2 bg-[#EF4444] hover:bg-red-600 text-white rounded-md transition-colors"
        >
          Logout
        </button>
      </div>
    </header>
  );
}

function TeacherSidebar({ 
  currentRoute, 
  setCurrentRoute, 
  isOpen, 
  onClose 
}: { 
  currentRoute: string;
  setCurrentRoute: (route: "dashboard" | "students" | "grades" | "courses" | "notifications") => void;
  isOpen: boolean;
  onClose: () => void;
}) {
  const navItems = [
    { key: "dashboard", label: "Dashboard", icon: BookOpen },
    { key: "students", label: "View Student Records", icon: Users },
    { key: "grades", label: "Enter Grades", icon: GraduationCap },
    { key: "courses", label: "View Course Information", icon: Calendar },
    { key: "notifications", label: "Send Notifications", icon: Bell },
  ];

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed top-[73px] left-0 z-50 w-64 h-[calc(100vh-73px)] bg-[#1F1F1F] border-r border-gray-800 transform transition-transform duration-300
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        lg:static lg:transform-none
      `}>
        <nav className="p-4 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.key}
              onClick={() => {
                setCurrentRoute(item.key as any);
                onClose();
              }}
              className={`
                w-full flex items-center gap-3 px-4 py-3 rounded-md text-left transition-colors
                ${currentRoute === item.key 
                  ? 'bg-[#2563EB] text-white' 
                  : 'text-[#AAAAAA] hover:bg-gray-700 hover:text-white'
                }
              `}
            >
              <item.icon size={20} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      </aside>
    </>
  );
}

function TeacherDashboard({ 
  teacher, 
  students, 
  courses 
}: { 
  teacher: Teacher;
  students: StudentRecord[];
  courses: Course[];
}) {
  const totalStudents = students.length;
  const averageGPA = students.reduce((sum, student) => sum + student.currentGPA, 0) / students.length;
  const averageAttendance = students.reduce((sum, student) => sum + student.attendancePercent, 0) / students.length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Welcome, {teacher.name.split(' ')[1]}!</h1>
        <p className="text-[#AAAAAA]">{teacher.department} Department</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard
          title="Active Courses"
          value={`${courses.length}`}
          subtitle="This semester"
          color="blue"
        />
        <StatCard
          title="Total Students"
          value={`${totalStudents}`}
          subtitle="Across all courses"
          color="green"
        />
        <StatCard
          title="Average GPA"
          value={`${averageGPA.toFixed(1)}`}
          subtitle="Class performance"
          color="purple"
        />
        <StatCard
          title="Avg Attendance"
          value={`${averageAttendance.toFixed(0)}%`}
          subtitle="Overall attendance"
          color="yellow"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* My Courses */}
        <div className="bg-[#1F1F1F] rounded-lg p-6">
          <h2 className="text-xl font-semibold text-white mb-4">My Courses</h2>
          <div className="space-y-3">
            {courses.map((course) => (
              <div key={course.id} className="p-3 bg-gray-800 rounded-md">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-white font-medium">{course.name}</h3>
                  <span className="text-[#AAAAAA] text-sm">{course.code}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-[#AAAAAA]">{course.schedule}</span>
                  <span className="text-[#AAAAAA]">{course.enrolledStudents}/{course.capacity} students</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Student Activity */}
        <div className="bg-[#1F1F1F] rounded-lg p-6">
          <h2 className="text-xl font-semibold text-white mb-4">Top Performing Students</h2>
          <div className="space-y-3">
            {students
              .sort((a, b) => b.currentGPA - a.currentGPA)
              .slice(0, 4)
              .map((student) => (
                <div key={student.id} className="flex justify-between items-center p-3 bg-gray-800 rounded-md">
                  <div>
                    <p className="text-white font-medium">{student.name}</p>
                    <p className="text-[#AAAAAA] text-sm">{student.enrollmentNumber}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-white font-bold">GPA: {student.currentGPA}</p>
                    <p className="text-[#AAAAAA] text-sm">{student.attendancePercent}% attendance</p>
                  </div>
                </div>
              ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-[#1F1F1F] rounded-lg p-6">
          <h2 className="text-xl font-semibold text-white mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3">
            <button className="p-3 bg-[#2563EB] hover:bg-[#1E40AF] text-white rounded-md transition-colors">
              <GraduationCap size={20} className="mx-auto mb-2" />
              <span className="text-sm">Enter Grades</span>
            </button>
            <button className="p-3 bg-green-600 hover:bg-green-700 text-white rounded-md transition-colors">
              <Bell size={20} className="mx-auto mb-2" />
              <span className="text-sm">Send Notice</span>
            </button>
            <button className="p-3 bg-purple-600 hover:bg-purple-700 text-white rounded-md transition-colors">
              <Users size={20} className="mx-auto mb-2" />
              <span className="text-sm">View Students</span>
            </button>
            <button className="p-3 bg-yellow-600 hover:bg-yellow-700 text-white rounded-md transition-colors">
              <Calendar size={20} className="mx-auto mb-2" />
              <span className="text-sm">Course Info</span>
            </button>
          </div>
        </div>

        {/* Today's Schedule */}
        <div className="bg-[#1F1F1F] rounded-lg p-6">
          <h2 className="text-xl font-semibold text-white mb-4">Today's Schedule</h2>
          <div className="space-y-3">
            <div className="p-3 bg-gray-800 rounded-md border-l-4 border-[#2563EB]">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-white font-medium">Advanced Data Structures</p>
                  <p className="text-[#AAAAAA] text-sm">CS 301 • Room 205</p>
                </div>
                <span className="text-[#AAAAAA] text-sm">10:00 AM</span>
              </div>
            </div>
            <div className="p-3 bg-gray-800 rounded-md border-l-4 border-green-500">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-white font-medium">Web Development</p>
                  <p className="text-[#AAAAAA] text-sm">CS 303 • Lab 205</p>
                </div>
                <span className="text-[#AAAAAA] text-sm">1:00 PM</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StudentRecords({ students }: { students: StudentRecord[] }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState<"name" | "gpa" | "attendance">("name");

  const filteredStudents = students
    .filter(student => 
      student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.enrollmentNumber.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      switch (sortBy) {
        case "gpa":
          return b.currentGPA - a.currentGPA;
        case "attendance":
          return b.attendancePercent - a.attendancePercent;
        default:
          return a.name.localeCompare(b.name);
      }
    });

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white">Student Records</h1>

      {/* Search and Filter */}
      <div className="bg-[#1F1F1F] rounded-lg p-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#AAAAAA]" size={20} />
            <input
              type="text"
              placeholder="Search by name or enrollment number..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-600 rounded-md text-white placeholder-[#AAAAAA]"
            />
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-4 py-2 bg-gray-800 border border-gray-600 rounded-md text-white"
          >
            <option value="name">Sort by Name</option>
            <option value="gpa">Sort by GPA</option>
            <option value="attendance">Sort by Attendance</option>
          </select>
        </div>
      </div>

      {/* Student Table */}
      <div className="bg-[#1F1F1F] rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-800">
              <tr>
                <th className="px-6 py-4 text-left text-white">Student</th>
                <th className="px-6 py-4 text-left text-white">Enrollment</th>
                <th className="px-6 py-4 text-left text-white">Course</th>
                <th className="px-6 py-4 text-left text-white">GPA</th>
                <th className="px-6 py-4 text-left text-white">Attendance</th>
                <th className="px-6 py-4 text-left text-white">Contact</th>
                <th className="px-6 py-4 text-left text-white">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map((student) => (
                <tr key={student.id} className="border-b border-gray-700 hover:bg-gray-800">
                  <td className="px-6 py-4">
                    <div>
                      <p className="text-white font-medium">{student.name}</p>
                      <p className="text-[#AAAAAA] text-sm">{student.semester}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-white">{student.enrollmentNumber}</td>
                  <td className="px-6 py-4 text-[#AAAAAA]">{student.course}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded font-medium ${
                      student.currentGPA >= 3.7 ? 'bg-green-900 text-green-200' :
                      student.currentGPA >= 3.0 ? 'bg-blue-900 text-blue-200' :
                      'bg-red-900 text-red-200'
                    }`}>
                      {student.currentGPA.toFixed(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded font-medium ${
                      student.attendancePercent >= 90 ? 'bg-green-900 text-green-200' :
                      student.attendancePercent >= 80 ? 'bg-yellow-900 text-yellow-200' :
                      'bg-red-900 text-red-200'
                    }`}>
                      {student.attendancePercent}%
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-[#AAAAAA] text-sm">
                      <p>{student.email}</p>
                      <p>{student.phone}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <button className="px-3 py-1 bg-[#2563EB] hover:bg-[#1E40AF] text-white rounded text-sm transition-colors">
                      View Details
                    </button>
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

function GradeEntry({ 
  students, 
  courses, 
  assignments 
}: { 
  students: StudentRecord[];
  courses: Course[];
  assignments: Assignment[];
}) {
  const [selectedCourse, setSelectedCourse] = useState(courses[0]?.id || "");
  const [selectedAssignment, setSelectedAssignment] = useState("");
  const [grades, setGrades] = useState<Record<string, number>>({});
  const [newAssignment, setNewAssignment] = useState({
    name: "",
    type: "assignment" as "assignment" | "exam" | "quiz",
    maxScore: 100,
    dueDate: ""
  });
  const [showNewAssignment, setShowNewAssignment] = useState(false);

  const courseAssignments = assignments.filter(a => a.courseId === selectedCourse);
  const enrolledStudents = students.filter(s => s.enrolledCourses.includes(selectedCourse));

  const handleGradeChange = (studentId: string, score: number) => {
    setGrades(prev => ({ ...prev, [studentId]: score }));
  };

  const handleSaveGrades = () => {
    if (!selectedAssignment) {
      alert("Please select an assignment");
      return;
    }
    alert(`Grades saved for ${Object.keys(grades).length} students`);
    setGrades({});
  };

  const handleCreateAssignment = () => {
    if (!newAssignment.name || !newAssignment.dueDate) {
      alert("Please fill in all assignment details");
      return;
    }
    alert(`Assignment "${newAssignment.name}" created successfully`);
    setNewAssignment({ name: "", type: "assignment", maxScore: 100, dueDate: "" });
    setShowNewAssignment(false);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white">Enter Grades</h1>

      {/* Course and Assignment Selection */}
      <div className="bg-[#1F1F1F] rounded-lg p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-white mb-2">Select Course</label>
            <select
              value={selectedCourse}
              onChange={(e) => setSelectedCourse(e.target.value)}
              className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white"
            >
              {courses.map(course => (
                <option key={course.id} value={course.id}>{course.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-white mb-2">Select Assignment</label>
            <select
              value={selectedAssignment}
              onChange={(e) => setSelectedAssignment(e.target.value)}
              className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white"
            >
              <option value="">Choose Assignment</option>
              {courseAssignments.map(assignment => (
                <option key={assignment.id} value={assignment.id}>
                  {assignment.name} ({assignment.type})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={() => setShowNewAssignment(true)}
              className="w-full px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md transition-colors flex items-center justify-center gap-2"
            >
              <Plus size={16} />
              New Assignment
            </button>
          </div>
        </div>

        {showNewAssignment && (
          <div className="border border-gray-600 rounded-lg p-4 mb-4">
            <h3 className="text-white font-medium mb-3">Create New Assignment</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <input
                type="text"
                placeholder="Assignment Name"
                value={newAssignment.name}
                onChange={(e) => setNewAssignment(prev => ({ ...prev, name: e.target.value }))}
                className="px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white placeholder-[#AAAAAA]"
              />
              <select
                value={newAssignment.type}
                onChange={(e) => setNewAssignment(prev => ({ ...prev, type: e.target.value as any }))}
                className="px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white"
              >
                <option value="assignment">Assignment</option>
                <option value="exam">Exam</option>
                <option value="quiz">Quiz</option>
              </select>
              <input
                type="number"
                placeholder="Max Score"
                value={newAssignment.maxScore}
                onChange={(e) => setNewAssignment(prev => ({ ...prev, maxScore: Number(e.target.value) }))}
                className="px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white placeholder-[#AAAAAA]"
              />
              <input
                type="date"
                value={newAssignment.dueDate}
                onChange={(e) => setNewAssignment(prev => ({ ...prev, dueDate: e.target.value }))}
                className="px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white"
              />
            </div>
            <div className="flex gap-3 mt-3">
              <button
                onClick={handleCreateAssignment}
                className="px-4 py-2 bg-[#2563EB] hover:bg-[#1E40AF] text-white rounded-md transition-colors"
              >
                Create Assignment
              </button>
              <button
                onClick={() => setShowNewAssignment(false)}
                className="px-4 py-2 border border-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Grade Entry Table */}
      {selectedCourse && selectedAssignment && (
        <div className="bg-[#1F1F1F] rounded-lg p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-white">
              Enter Grades - {courseAssignments.find(a => a.id === selectedAssignment)?.name}
            </h2>
            <button
              onClick={handleSaveGrades}
              className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md transition-colors"
            >
              Save All Grades
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-800">
                <tr>
                  <th className="px-6 py-3 text-left text-white">Student Name</th>
                  <th className="px-6 py-3 text-left text-white">Enrollment</th>
                  <th className="px-6 py-3 text-left text-white">Score</th>
                  <th className="px-6 py-3 text-left text-white">Grade</th>
                  <th className="px-6 py-3 text-left text-white">Status</th>
                </tr>
              </thead>
              <tbody>
                {enrolledStudents.map((student) => {
                  const score = grades[student.id] || 0;
                  const maxScore = courseAssignments.find(a => a.id === selectedAssignment)?.maxScore || 100;
                  const percentage = maxScore > 0 ? (score / maxScore) * 100 : 0;
                  
                  const getGrade = (percentage: number) => {
                    if (percentage >= 90) return 'A';
                    if (percentage >= 80) return 'B';
                    if (percentage >= 70) return 'C';
                    if (percentage >= 60) return 'D';
                    return 'F';
                  };

                  return (
                    <tr key={student.id} className="border-b border-gray-700 hover:bg-gray-800">
                      <td className="px-6 py-4 text-white">{student.name}</td>
                      <td className="px-6 py-4 text-[#AAAAAA]">{student.enrollmentNumber}</td>
                      <td className="px-6 py-4">
                        <input
                          type="number"
                          min="0"
                          max={maxScore}
                          value={score}
                          onChange={(e) => handleGradeChange(student.id, Number(e.target.value))}
                          className="w-20 px-2 py-1 bg-gray-800 border border-gray-600 rounded text-white"
                          placeholder="0"
                        />
                        <span className="text-[#AAAAAA] ml-2">/ {maxScore}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded font-medium ${
                          getGrade(percentage) === 'A' ? 'bg-green-900 text-green-200' :
                          getGrade(percentage) === 'B' ? 'bg-blue-900 text-blue-200' :
                          getGrade(percentage) === 'C' ? 'bg-yellow-900 text-yellow-200' :
                          'bg-red-900 text-red-200'
                        }`}>
                          {getGrade(percentage)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded text-xs ${
                          score > 0 ? 'bg-green-900 text-green-200' : 'bg-gray-800 text-gray-400'
                        }`}>
                          {score > 0 ? 'Graded' : 'Pending'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function CourseInformation({ courses, students }: { courses: Course[]; students: StudentRecord[] }) {
  const [selectedCourse, setSelectedCourse] = useState(courses[0]?.id || "");

  const courseDetails = courses.find(c => c.id === selectedCourse);
  const enrolledStudents = students.filter(s => s.enrolledCourses.includes(selectedCourse));

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white">Course Information</h1>

      {/* Course Selection */}
      <div className="bg-[#1F1F1F] rounded-lg p-6">
        <label className="block text-white mb-2">Select Course</label>
        <select
          value={selectedCourse}
          onChange={(e) => setSelectedCourse(e.target.value)}
          className="w-full md:w-1/3 px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white"
        >
          {courses.map(course => (
            <option key={course.id} value={course.id}>{course.name}</option>
          ))}
        </select>
      </div>

      {courseDetails && (
        <>
          {/* Course Details */}
          <div className="bg-[#1F1F1F] rounded-lg p-6">
            <h2 className="text-2xl font-semibold text-white mb-4">{courseDetails.name}</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div>
                <h3 className="text-[#AAAAAA] text-sm font-medium">Course Code</h3>
                <p className="text-xl font-bold text-white">{courseDetails.code}</p>
              </div>
              <div>
                <h3 className="text-[#AAAAAA] text-sm font-medium">Credits</h3>
                <p className="text-xl font-bold text-white">{courseDetails.credits}</p>
              </div>
              <div>
                <h3 className="text-[#AAAAAA] text-sm font-medium">Schedule</h3>
                <p className="text-xl font-bold text-white">{courseDetails.schedule}</p>
              </div>
              <div>
                <h3 className="text-[#AAAAAA] text-sm font-medium">Room</h3>
                <p className="text-xl font-bold text-white">{courseDetails.room}</p>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-gray-600">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <h3 className="text-[#AAAAAA] text-sm font-medium">Enrollment</h3>
                  <p className="text-2xl font-bold text-white">
                    {courseDetails.enrolledStudents}/{courseDetails.capacity}
                  </p>
                  <div className="w-full bg-gray-700 rounded-full h-2 mt-2">
                    <div 
                      className="bg-[#2563EB] h-2 rounded-full"
                      style={{ width: `${(courseDetails.enrolledStudents / courseDetails.capacity) * 100}%` }}
                    />
                  </div>
                </div>
                <div>
                  <h3 className="text-[#AAAAAA] text-sm font-medium">Semester</h3>
                  <p className="text-2xl font-bold text-white">{courseDetails.semester}</p>
                </div>
                <div>
                  <h3 className="text-[#AAAAAA] text-sm font-medium">Available Seats</h3>
                  <p className="text-2xl font-bold text-white">
                    {courseDetails.capacity - courseDetails.enrolledStudents}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Enrolled Students */}
          <div className="bg-[#1F1F1F] rounded-lg p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Enrolled Students</h2>
            
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-800">
                  <tr>
                    <th className="px-6 py-3 text-left text-white">Student Name</th>
                    <th className="px-6 py-3 text-left text-white">Enrollment Number</th>
                    <th className="px-6 py-3 text-left text-white">GPA</th>
                    <th className="px-6 py-3 text-left text-white">Attendance</th>
                    <th className="px-6 py-3 text-left text-white">Contact</th>
                  </tr>
                </thead>
                <tbody>
                  {enrolledStudents.map((student) => (
                    <tr key={student.id} className="border-b border-gray-700 hover:bg-gray-800">
                      <td className="px-6 py-4 text-white">{student.name}</td>
                      <td className="px-6 py-4 text-[#AAAAAA]">{student.enrollmentNumber}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded font-medium ${
                          student.currentGPA >= 3.7 ? 'bg-green-900 text-green-200' :
                          student.currentGPA >= 3.0 ? 'bg-blue-900 text-blue-200' :
                          'bg-red-900 text-red-200'
                        }`}>
                          {student.currentGPA.toFixed(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded font-medium ${
                          student.attendancePercent >= 90 ? 'bg-green-900 text-green-200' :
                          student.attendancePercent >= 80 ? 'bg-yellow-900 text-yellow-200' :
                          'bg-red-900 text-red-200'
                        }`}>
                          {student.attendancePercent}%
                        </span>
                      </td>
                      <td className="px-6 py-4 text-[#AAAAAA] text-sm">{student.email}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function SendNotifications({ students, courses }: { students: StudentRecord[]; courses: Course[] }) {
  const [notification, setNotification] = useState({
    subject: "",
    message: "",
    type: "general" as "general" | "urgent" | "academic",
    recipients: "all" as "all" | "course" | "individual",
    selectedCourse: "",
    selectedStudents: [] as string[]
  });

  const handleSendNotification = () => {
    if (!notification.subject || !notification.message) {
      alert("Please fill in subject and message");
      return;
    }

    let recipientCount = 0;
    if (notification.recipients === "all") {
      recipientCount = students.length;
    } else if (notification.recipients === "course") {
      recipientCount = students.filter(s => s.enrolledCourses.includes(notification.selectedCourse)).length;
    } else {
      recipientCount = notification.selectedStudents.length;
    }

    alert(`Notification sent to ${recipientCount} students successfully!`);
    setNotification({
      subject: "",
      message: "",
      type: "general",
      recipients: "all",
      selectedCourse: "",
      selectedStudents: []
    });
  };

  const handleStudentToggle = (studentId: string) => {
    setNotification(prev => ({
      ...prev,
      selectedStudents: prev.selectedStudents.includes(studentId)
        ? prev.selectedStudents.filter(id => id !== studentId)
        : [...prev.selectedStudents, studentId]
    }));
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white">Send Notifications</h1>

      {/* Notification Form */}
      <div className="bg-[#1F1F1F] rounded-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4">Compose Notification</h2>
        
        <div className="space-y-4">
          {/* Subject and Type */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-white mb-2">Subject</label>
              <input
                type="text"
                placeholder="Enter notification subject"
                value={notification.subject}
                onChange={(e) => setNotification(prev => ({ ...prev, subject: e.target.value }))}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white placeholder-[#AAAAAA]"
              />
            </div>
            <div>
              <label className="block text-white mb-2">Type</label>
              <select
                value={notification.type}
                onChange={(e) => setNotification(prev => ({ ...prev, type: e.target.value as any }))}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white"
              >
                <option value="general">General</option>
                <option value="academic">Academic</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
          </div>

          {/* Message */}
          <div>
            <label className="block text-white mb-2">Message</label>
            <textarea
              rows={6}
              placeholder="Enter your message here..."
              value={notification.message}
              onChange={(e) => setNotification(prev => ({ ...prev, message: e.target.value }))}
              className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white placeholder-[#AAAAAA] resize-none"
            />
          </div>

          {/* Recipients */}
          <div>
            <label className="block text-white mb-2">Send To</label>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <input
                  type="radio"
                  id="all"
                  name="recipients"
                  checked={notification.recipients === "all"}
                  onChange={() => setNotification(prev => ({ ...prev, recipients: "all" }))}
                  className="text-[#2563EB]"
                />
                <label htmlFor="all" className="text-white">All Students ({students.length})</label>
              </div>
              
              <div className="flex items-center gap-3">
                <input
                  type="radio"
                  id="course"
                  name="recipients"
                  checked={notification.recipients === "course"}
                  onChange={() => setNotification(prev => ({ ...prev, recipients: "course" }))}
                  className="text-[#2563EB]"
                />
                <label htmlFor="course" className="text-white">Specific Course</label>
              </div>
              
              {notification.recipients === "course" && (
                <div className="ml-6">
                  <select
                    value={notification.selectedCourse}
                    onChange={(e) => setNotification(prev => ({ ...prev, selectedCourse: e.target.value }))}
                    className="w-full md:w-1/2 px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white"
                  >
                    <option value="">Select Course</option>
                    {courses.map(course => (
                      <option key={course.id} value={course.id}>
                        {course.name} ({students.filter(s => s.enrolledCourses.includes(course.id)).length} students)
                      </option>
                    ))}
                  </select>
                </div>
              )}
              
              <div className="flex items-center gap-3">
                <input
                  type="radio"
                  id="individual"
                  name="recipients"
                  checked={notification.recipients === "individual"}
                  onChange={() => setNotification(prev => ({ ...prev, recipients: "individual" }))}
                  className="text-[#2563EB]"
                />
                <label htmlFor="individual" className="text-white">Select Individual Students</label>
              </div>
            </div>
          </div>

          {/* Individual Student Selection */}
          {notification.recipients === "individual" && (
            <div className="border border-gray-600 rounded-lg p-4">
              <h3 className="text-white font-medium mb-3">Select Students</h3>
              <div className="max-h-60 overflow-y-auto space-y-2">
                {students.map(student => (
                  <div key={student.id} className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      id={student.id}
                      checked={notification.selectedStudents.includes(student.id)}
                      onChange={() => handleStudentToggle(student.id)}
                      className="text-[#2563EB]"
                    />
                    <label htmlFor={student.id} className="text-white">
                      {student.name} ({student.enrollmentNumber})
                    </label>
                  </div>
                ))}
              </div>
              <p className="text-[#AAAAAA] text-sm mt-2">
                {notification.selectedStudents.length} students selected
              </p>
            </div>
          )}

          {/* Send Button */}
          <div className="flex justify-end pt-4">
            <button
              onClick={handleSendNotification}
              className="px-6 py-2 bg-[#2563EB] hover:bg-[#1E40AF] text-white rounded-md transition-colors flex items-center gap-2"
            >
              <Send size={16} />
              Send Notification
            </button>
          </div>
        </div>
      </div>

      {/* Recent Notifications */}
      <div className="bg-[#1F1F1F] rounded-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4">Recent Notifications</h2>
        
        <div className="space-y-3">
          <div className="border-l-4 border-[#2563EB] bg-gray-800 rounded-lg p-4">
            <div className="flex justify-between items-start mb-2">
              <h3 className="text-white font-medium">Assignment Reminder</h3>
              <span className="px-2 py-1 bg-blue-900 text-blue-200 text-xs rounded">Academic</span>
            </div>
            <p className="text-[#AAAAAA] text-sm mb-2">Reminder: Binary Trees assignment is due tomorrow.</p>
            <div className="flex justify-between items-center text-xs text-gray-500">
              <span>Sent to: CS 301 students (28 recipients)</span>
              <span>2 hours ago</span>
            </div>
          </div>

          <div className="border-l-4 border-red-500 bg-gray-800 rounded-lg p-4">
            <div className="flex justify-between items-start mb-2">
              <h3 className="text-white font-medium">Class Cancelled</h3>
              <span className="px-2 py-1 bg-red-900 text-red-200 text-xs rounded">Urgent</span>
            </div>
            <p className="text-[#AAAAAA] text-sm mb-2">Today's Database Systems class is cancelled due to technical issues.</p>
            <div className="flex justify-between items-center text-xs text-gray-500">
              <span>Sent to: CS 302 students (25 recipients)</span>
              <span>1 day ago</span>
            </div>
          </div>

          <div className="border-l-4 border-green-500 bg-gray-800 rounded-lg p-4">
            <div className="flex justify-between items-start mb-2">
              <h3 className="text-white font-medium">Excellent Performance</h3>
              <span className="px-2 py-1 bg-green-900 text-green-200 text-xs rounded">General</span>
            </div>
            <p className="text-[#AAAAAA] text-sm mb-2">Congratulations on your outstanding midterm results!</p>
            <div className="flex justify-between items-center text-xs text-gray-500">
              <span>Sent to: All students (4 recipients)</span>
              <span>3 days ago</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ 
  title, 
  value, 
  subtitle, 
  color 
}: { 
  title: string; 
  value: string; 
  subtitle: string; 
  color: string; 
}) {
  const colorClasses = {
    blue: 'border-[#2563EB] bg-blue-900/20',
    green: 'border-green-500 bg-green-900/20',
    purple: 'border-purple-500 bg-purple-900/20',
    yellow: 'border-yellow-500 bg-yellow-900/20',
  };

  return (
    <div className={`bg-[#1F1F1F] border-2 rounded-lg p-6 ${colorClasses[color as keyof typeof colorClasses]}`}>
      <h3 className="text-[#AAAAAA] text-sm font-medium">{title}</h3>
      <p className="text-3xl font-bold text-white mt-2">{value}</p>
      <p className="text-gray-500 text-sm mt-1">{subtitle}</p>
    </div>
  );
}