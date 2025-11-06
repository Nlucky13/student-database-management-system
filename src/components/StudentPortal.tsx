import React, { useState } from "react";
import { Calendar, BookOpen, FileText, User, Menu, X, Download, TrendingUp, CheckCircle, Loader2 } from "lucide-react";
import { useStudentData } from "../hooks/useStudentData";

// Student-specific types
type StudentGrade = {
  id: string;
  courseName: string;
  assignmentName: string;
  score: number;
  maxScore: number;
  grade: string;
  date: string;
  type: "assignment" | "exam" | "quiz";
};

type AttendanceRecord = {
  date: string;
  status: "present" | "absent" | "late";
  courseName: string;
};

type StudentData = {
  id: string;
  name: string;
  enrollmentNumber: string;
  course: string;
  semester: string;
  email: string;
  avatar?: string;
  totalAttendancePercent: number;
};

interface StudentPortalProps {
  onLogout: () => void;
}

export function StudentPortal({ onLogout }: StudentPortalProps): JSX.Element {
  const [currentRoute, setCurrentRoute] = useState<"dashboard" | "grades" | "attendance" | "reports" | "register">("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { student, grades, attendance, isLoading, error } = useStudentData("current-student-id"); // TODO: Get actual student ID from auth context

  // Fallback data for when hooks return empty arrays
  const displayGrades = grades.length > 0 ? grades : [];
  const displayAttendance = attendance.length > 0 ? attendance : [];

  return (
    <div className="min-h-screen bg-black">
      {/* Header */}
      <StudentHeader
        student={student}
        onLogout={onLogout}
        onMenuToggle={() => setSidebarOpen(!sidebarOpen)}
        sidebarOpen={sidebarOpen}
      />

      <div className="flex">
        {/* Sidebar */}
        <StudentSidebar 
          currentRoute={currentRoute}
          setCurrentRoute={setCurrentRoute}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        {/* Main Content */}
        <main className={`flex-1 p-6 transition-all duration-300 ${sidebarOpen ? 'lg:ml-64' : 'ml-0'}`}>
          <div className="max-w-7xl mx-auto">
            {isLoading ? (
              <div className="flex items-center justify-center h-64">
                <Loader2 className="h-8 w-8 animate-spin" />
                <span className="ml-2 text-white">Loading student data...</span>
              </div>
            ) : error ? (
              <div className="flex items-center justify-center h-64">
                <div className="text-center">
                  <p className="text-red-500 mb-2">Error loading student data</p>
                  <p className="text-gray-400 text-sm">{error}</p>
                </div>
              </div>
            ) : student ? (
              <>
                {currentRoute === "dashboard" && (
                  <StudentDashboard
                    student={student}
                    grades={displayGrades}
                    attendance={displayAttendance}
                  />
                )}
                {currentRoute === "grades" && <StudentGrades grades={displayGrades} />}
                {currentRoute === "attendance" && <StudentAttendance attendance={displayAttendance} student={student} />}
                {currentRoute === "register" && <CourseRegistration student={student} />}
                {currentRoute === "reports" && <StudentReports student={student} grades={displayGrades} />}
              </>
            ) : (
              <div className="flex items-center justify-center h-64">
                <p className="text-gray-400">No student data available</p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

function StudentHeader({ 
  student, 
  onLogout, 
  onMenuToggle, 
  sidebarOpen 
}: { 
  student: StudentData; 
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
            <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center">
              <User className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-white font-semibold">{student.name}</h1>
              <p className="text-gray-400 text-sm">{student.enrollmentNumber} • {student.course}</p>
            </div>
          </div>
        </div>

        <button
          onClick={onLogout}
          className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md transition-colors"
        >
          Logout
        </button>
      </div>
    </header>
  );
}

function StudentSidebar({ 
  currentRoute, 
  setCurrentRoute, 
  isOpen, 
  onClose 
}: { 
  currentRoute: string;
  setCurrentRoute: (route: "dashboard" | "grades" | "attendance" | "reports" | "register") => void;
  isOpen: boolean;
  onClose: () => void;
}) {
  const navItems = [
    { key: "dashboard", label: "Dashboard", icon: BookOpen },
    { key: "grades", label: "My Grades", icon: TrendingUp },
    { key: "attendance", label: "Attendance", icon: Calendar },
    { key: "register", label: "Register for Courses", icon: User },
    { key: "reports", label: "Reports", icon: FileText },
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
                  ? 'bg-blue-600 text-white' 
                  : 'text-gray-300 hover:bg-gray-700 hover:text-white'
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

function StudentDashboard({ 
  student, 
  grades, 
  attendance 
}: { 
  student: StudentData;
  grades: StudentGrade[];
  attendance: AttendanceRecord[];
}) {
  const recentGrades = grades.slice(0, 3);
  const averageGrade = grades.reduce((sum, grade) => sum + (grade.score / grade.maxScore), 0) / grades.length * 100;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Welcome back, {student.name.split(' ')[0]}!</h1>
        <p className="text-gray-400">{student.semester} • {student.course}</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          title="Overall GPA"
          value={`${(averageGrade / 25).toFixed(1)}`}
          subtitle="Out of 4.0"
          color="blue"
        />
        <StatCard
          title="Attendance"
          value={`${student.totalAttendancePercent}%`}
          subtitle="This semester"
          color="green"
        />
        <StatCard
          title="Courses"
          value="4"
          subtitle="Enrolled this semester"
          color="purple"
        />
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Grades */}
        <div className="bg-[#1F1F1F] rounded-lg p-6">
          <h2 className="text-xl font-semibold text-white mb-4">Recent Grades</h2>
          <div className="space-y-3">
            {recentGrades.map((grade) => (
              <div key={grade.id} className="flex justify-between items-center p-3 bg-gray-800 rounded-md">
                <div>
                  <p className="text-white font-medium">{grade.courseName}</p>
                  <p className="text-gray-400 text-sm">{grade.assignmentName}</p>
                </div>
                <div className="text-right">
                  <p className="text-white font-bold">{grade.grade}</p>
                  <p className="text-gray-400 text-sm">{grade.score}/{grade.maxScore}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Attendance Overview */}
        <div className="bg-[#1F1F1F] rounded-lg p-6">
          <h2 className="text-xl font-semibold text-white mb-4">Attendance Overview</h2>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-300">Overall Attendance</span>
              <span className="text-white font-bold">{student.totalAttendancePercent}%</span>
            </div>
            
            <div className="w-full bg-gray-700 rounded-full h-3">
              <div 
                className="bg-blue-600 h-3 rounded-full transition-all duration-300"
                style={{ width: `${student.totalAttendancePercent}%` }}
              />
            </div>

            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold text-green-400">
                  {attendance.filter(a => a.status === 'present').length}
                </p>
                <p className="text-gray-400 text-sm">Present</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-yellow-400">
                  {attendance.filter(a => a.status === 'late').length}
                </p>
                <p className="text-gray-400 text-sm">Late</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-red-400">
                  {attendance.filter(a => a.status === 'absent').length}
                </p>
                <p className="text-gray-400 text-sm">Absent</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StudentGrades({ grades }: { grades: StudentGrade[] }) {
  const [filterType, setFilterType] = useState<"all" | "exam" | "assignment" | "quiz">("all");

  const filteredGrades = filterType === "all" 
    ? grades 
    : grades.filter(grade => grade.type === filterType);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-white">My Grades</h1>
        
        <select 
          value={filterType}
          onChange={(e) => setFilterType(e.target.value as any)}
          className="px-4 py-2 bg-[#1F1F1F] border border-gray-600 rounded-md text-white"
        >
          <option value="all">All Types</option>
          <option value="exam">Exams</option>
          <option value="assignment">Assignments</option>
          <option value="quiz">Quizzes</option>
        </select>
      </div>

      <div className="bg-[#1F1F1F] rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-800">
              <tr>
                <th className="px-6 py-4 text-left text-white">Course</th>
                <th className="px-6 py-4 text-left text-white">Assignment/Exam</th>
                <th className="px-6 py-4 text-left text-white">Type</th>
                <th className="px-6 py-4 text-left text-white">Score</th>
                <th className="px-6 py-4 text-left text-white">Grade</th>
                <th className="px-6 py-4 text-left text-white">Date</th>
              </tr>
            </thead>
            <tbody>
              {filteredGrades.map((grade) => (
                <tr key={grade.id} className="border-b border-gray-700 hover:bg-gray-800">
                  <td className="px-6 py-4 text-white">{grade.courseName}</td>
                  <td className="px-6 py-4 text-gray-300">{grade.assignmentName}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      grade.type === 'exam' ? 'bg-red-900 text-red-200' :
                      grade.type === 'assignment' ? 'bg-blue-900 text-blue-200' :
                      'bg-green-900 text-green-200'
                    }`}>
                      {grade.type.charAt(0).toUpperCase() + grade.type.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-white">{grade.score}/{grade.maxScore}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded font-bold ${
                      grade.grade.startsWith('A') ? 'bg-green-900 text-green-200' :
                      grade.grade.startsWith('B') ? 'bg-blue-900 text-blue-200' :
                      grade.grade.startsWith('C') ? 'bg-yellow-900 text-yellow-200' :
                      'bg-red-900 text-red-200'
                    }`}>
                      {grade.grade}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-400">{new Date(grade.date).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StudentAttendance({ attendance, student }: { attendance: AttendanceRecord[]; student: StudentData }) {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white">Attendance</h1>

      {/* Attendance Summary */}
      <div className="bg-[#1F1F1F] rounded-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4">Attendance Summary</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-400">{student.totalAttendancePercent}%</div>
            <div className="text-gray-400">Overall</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-400">
              {attendance.filter(a => a.status === 'present').length}
            </div>
            <div className="text-gray-400">Present</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-yellow-400">
              {attendance.filter(a => a.status === 'late').length}
            </div>
            <div className="text-gray-400">Late</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-red-400">
              {attendance.filter(a => a.status === 'absent').length}
            </div>
            <div className="text-gray-400">Absent</div>
          </div>
        </div>

        <div className="w-full bg-gray-700 rounded-full h-4">
          <div 
            className="bg-blue-600 h-4 rounded-full transition-all duration-300"
            style={{ width: `${student.totalAttendancePercent}%` }}
          />
        </div>
      </div>

      {/* Recent Attendance */}
      <div className="bg-[#1F1F1F] rounded-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4">Recent Attendance</h2>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-800">
              <tr>
                <th className="px-6 py-3 text-left text-white">Date</th>
                <th className="px-6 py-3 text-left text-white">Course</th>
                <th className="px-6 py-3 text-left text-white">Status</th>
              </tr>
            </thead>
            <tbody>
              {attendance.slice().reverse().map((record, index) => (
                <tr key={index} className="border-b border-gray-700 hover:bg-gray-800">
                  <td className="px-6 py-4 text-white">
                    {new Date(record.date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-gray-300">{record.courseName}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      record.status === 'present' ? 'bg-green-900 text-green-200' :
                      record.status === 'late' ? 'bg-yellow-900 text-yellow-200' :
                      'bg-red-900 text-red-200'
                    }`}>
                      {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                    </span>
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

function StudentReports({ student, grades }: { student: StudentData; grades: StudentGrade[] }) {
  const handleDownloadReport = (type: string) => {
    alert(`Downloading ${type} report...`);
  };

  const averageGrade = grades.reduce((sum, grade) => sum + (grade.score / grade.maxScore), 0) / grades.length * 100;
  const gpa = (averageGrade / 25).toFixed(2);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white">Academic Reports</h1>

      {/* Academic Summary */}
      <div className="bg-[#1F1F1F] rounded-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4">Academic Summary</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="text-lg font-medium text-white mb-3">Student Information</h3>
            <div className="space-y-2 text-gray-300">
              <p><span className="text-gray-400">Name:</span> {student.name}</p>
              <p><span className="text-gray-400">Enrollment:</span> {student.enrollmentNumber}</p>
              <p><span className="text-gray-400">Course:</span> {student.course}</p>
              <p><span className="text-gray-400">Semester:</span> {student.semester}</p>
            </div>
          </div>
          
          <div>
            <h3 className="text-lg font-medium text-white mb-3">Performance Metrics</h3>
            <div className="space-y-2 text-gray-300">
              <p><span className="text-gray-400">Current GPA:</span> {gpa}/4.0</p>
              <p><span className="text-gray-400">Attendance:</span> {student.totalAttendancePercent}%</p>
              <p><span className="text-gray-400">Completed Assessments:</span> {grades.length}</p>
              <p><span className="text-gray-400">Average Score:</span> {averageGrade.toFixed(1)}%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Download Reports */}
      <div className="bg-[#1F1F1F] rounded-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4">Available Reports</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="border border-gray-600 rounded-lg p-4">
            <h3 className="text-lg font-medium text-white mb-2">Academic Transcript</h3>
            <p className="text-gray-400 mb-4">Complete academic record with all grades and GPA</p>
            <button
              onClick={() => handleDownloadReport('transcript')}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors"
            >
              <Download size={16} />
              Download Transcript
            </button>
          </div>

          <div className="border border-gray-600 rounded-lg p-4">
            <h3 className="text-lg font-medium text-white mb-2">Attendance Report</h3>
            <p className="text-gray-400 mb-4">Detailed attendance record for current semester</p>
            <button
              onClick={() => handleDownloadReport('attendance')}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors"
            >
              <Download size={16} />
              Download Report
            </button>
          </div>

          <div className="border border-gray-600 rounded-lg p-4">
            <h3 className="text-lg font-medium text-white mb-2">Progress Report</h3>
            <p className="text-gray-400 mb-4">Summary of academic progress and performance</p>
            <button
              onClick={() => handleDownloadReport('progress')}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors"
            >
              <Download size={16} />
              Download Report
            </button>
          </div>

          <div className="border border-gray-600 rounded-lg p-4">
            <h3 className="text-lg font-medium text-white mb-2">Grade Summary</h3>
            <p className="text-gray-400 mb-4">Course-wise grade breakdown and analysis</p>
            <button
              onClick={() => handleDownloadReport('grades')}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors"
            >
              <Download size={16} />
              Download Summary
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function CourseRegistration({ student }: { student: StudentData }) {
  const [selectedSemester, setSelectedSemester] = useState("Fall 2024");
  const [selectedCourses, setSelectedCourses] = useState<string[]>([]);
  const [registrationStep, setRegistrationStep] = useState<"browse" | "confirm" | "complete">("browse");

  // Mock available courses
  const availableCourses = [
    {
      id: "CS301",
      name: "Advanced Data Structures",
      code: "CS 301",
      credits: 3,
      instructor: "Dr. Smith",
      schedule: "MWF 10:00-11:00 AM",
      prerequisites: ["CS 201", "CS 202"],
      capacity: 30,
      enrolled: 24,
      description: "Advanced concepts in data structures including trees, graphs, and hash tables."
    },
    {
      id: "CS302",
      name: "Database Management Systems",
      code: "CS 302",
      credits: 4,
      instructor: "Prof. Johnson",
      schedule: "TTh 2:00-4:00 PM",
      prerequisites: ["CS 201"],
      capacity: 25,
      enrolled: 20,
      description: "Database design, SQL, normalization, and transaction management."
    },
    {
      id: "CS303",
      name: "Web Development",
      code: "CS 303",
      credits: 3,
      instructor: "Dr. Williams",
      schedule: "MWF 1:00-2:00 PM",
      prerequisites: ["CS 101"],
      capacity: 35,
      enrolled: 28,
      description: "Full-stack web development using modern frameworks and technologies."
    },
    {
      id: "MATH301",
      name: "Linear Algebra",
      code: "MATH 301",
      credits: 3,
      instructor: "Prof. Davis",
      schedule: "TTh 9:00-10:30 AM",
      prerequisites: ["MATH 201"],
      capacity: 40,
      enrolled: 35,
      description: "Vector spaces, matrices, eigenvalues, and linear transformations."
    },
    {
      id: "ENG301",
      name: "Technical Writing",
      code: "ENG 301",
      credits: 2,
      instructor: "Dr. Brown",
      schedule: "MW 3:00-4:00 PM",
      prerequisites: [],
      capacity: 20,
      enrolled: 18,
      description: "Professional communication skills for technical fields."
    }
  ];

  const enrolledCourses = ["CS 201", "CS 202", "MATH 201"];

  const handleCourseToggle = (courseId: string) => {
    setSelectedCourses(prev => 
      prev.includes(courseId) 
        ? prev.filter(id => id !== courseId)
        : [...prev, courseId]
    );
  };

  const handleRegistration = () => {
    if (registrationStep === "browse") {
      setRegistrationStep("confirm");
    } else if (registrationStep === "confirm") {
      setRegistrationStep("complete");
      // In a real app, this would submit the registration
      setTimeout(() => {
        setRegistrationStep("browse");
        setSelectedCourses([]);
      }, 3000);
    }
  };

  const totalCredits = selectedCourses.reduce((sum, courseId) => {
    const course = availableCourses.find(c => c.id === courseId);
    return sum + (course?.credits || 0);
  }, 0);

  if (registrationStep === "complete") {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-white">Course Registration Complete!</h1>
        
        <div className="bg-[#1F1F1F] rounded-lg p-8 text-center">
          <CheckCircle className="mx-auto text-green-400 mb-4" size={64} />
          <h2 className="text-2xl font-bold text-white mb-2">Registration Successful</h2>
          <p className="text-gray-300 mb-4">
            You have successfully registered for {selectedCourses.length} courses totaling {totalCredits} credits.
          </p>
          <p className="text-gray-400 text-sm">
            You will receive a confirmation email shortly. Check your student portal for updated course schedules.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Course Registration</h1>
        <p className="text-gray-400">{student.course} • {student.semester}</p>
      </div>

      {/* Registration Progress */}
      <div className="bg-[#1F1F1F] rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-white">Registration Progress</h2>
          <select 
            value={selectedSemester}
            onChange={(e) => setSelectedSemester(e.target.value)}
            className="px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white"
          >
            <option value="Fall 2024">Fall 2024</option>
            <option value="Spring 2025">Spring 2025</option>
            <option value="Summer 2024">Summer 2024</option>
          </select>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-400">{selectedCourses.length}</div>
            <div className="text-gray-400 text-sm">Selected Courses</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-400">{totalCredits}</div>
            <div className="text-gray-400 text-sm">Total Credits</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-400">{enrolledCourses.length}</div>
            <div className="text-gray-400 text-sm">Current Courses</div>
          </div>
        </div>
      </div>

      {registrationStep === "browse" && (
        <>
          {/* Available Courses */}
          <div className="bg-[#1F1F1F] rounded-lg p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Available Courses</h2>
            
            <div className="grid grid-cols-1 gap-4">
              {availableCourses.map((course) => {
                const isSelected = selectedCourses.includes(course.id);
                const isFull = course.enrolled >= course.capacity;
                const hasPrereqs = course.prerequisites.every(prereq => enrolledCourses.includes(prereq));
                
                return (
                  <div key={course.id} className={`border rounded-lg p-4 transition-colors ${
                    isSelected 
                      ? 'border-blue-500 bg-blue-900/20' 
                      : 'border-gray-600 hover:border-gray-500'
                  } ${!hasPrereqs || isFull ? 'opacity-60' : ''}`}>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => handleCourseToggle(course.id)}
                            disabled={!hasPrereqs || isFull}
                            className="w-4 h-4 text-blue-600 rounded"
                          />
                          <div>
                            <h3 className="text-lg font-semibold text-white">{course.name}</h3>
                            <p className="text-gray-400">{course.code} • {course.credits} Credits</p>
                          </div>
                        </div>
                        
                        <p className="text-gray-300 text-sm mb-3">{course.description}</p>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="text-gray-400">Instructor: <span className="text-white">{course.instructor}</span></p>
                            <p className="text-gray-400">Schedule: <span className="text-white">{course.schedule}</span></p>
                          </div>
                          <div>
                            <p className="text-gray-400">
                              Enrollment: 
                              <span className={`ml-1 ${isFull ? 'text-red-400' : 'text-green-400'}`}>
                                {course.enrolled}/{course.capacity}
                              </span>
                            </p>
                            {course.prerequisites.length > 0 && (
                              <p className="text-gray-400">
                                Prerequisites: 
                                <span className={`ml-1 ${hasPrereqs ? 'text-green-400' : 'text-red-400'}`}>
                                  {course.prerequisites.join(", ")}
                                </span>
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <div className="ml-4">
                        {isFull && (
                          <span className="px-2 py-1 bg-red-900 text-red-200 text-xs rounded">
                            Full
                          </span>
                        )}
                        {!hasPrereqs && (
                          <span className="px-2 py-1 bg-yellow-900 text-yellow-200 text-xs rounded">
                            Prerequisites Required
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Registration Actions */}
          {selectedCourses.length > 0 && (
            <div className="bg-[#1F1F1F] rounded-lg p-6">
              <h3 className="text-lg font-semibold text-white mb-3">Selected Courses Summary</h3>
              
              <div className="space-y-2 mb-4">
                {selectedCourses.map(courseId => {
                  const course = availableCourses.find(c => c.id === courseId);
                  return course ? (
                    <div key={courseId} className="flex justify-between items-center p-2 bg-gray-800 rounded">
                      <span className="text-white">{course.name}</span>
                      <span className="text-gray-400">{course.credits} credits</span>
                    </div>
                  ) : null;
                })}
              </div>
              
              <div className="flex justify-between items-center pt-4 border-t border-gray-600">
                <div className="text-white">
                  Total: {selectedCourses.length} courses, {totalCredits} credits
                </div>
                <button
                  onClick={handleRegistration}
                  className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors"
                >
                  Proceed to Confirmation
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {registrationStep === "confirm" && (
        <div className="bg-[#1F1F1F] rounded-lg p-6">
          <h2 className="text-xl font-semibold text-white mb-4">Confirm Registration</h2>
          
          <div className="mb-6">
            <h3 className="text-lg font-medium text-white mb-3">You are registering for:</h3>
            <div className="space-y-3">
              {selectedCourses.map(courseId => {
                const course = availableCourses.find(c => c.id === courseId);
                return course ? (
                  <div key={courseId} className="border border-gray-600 rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="text-white font-medium">{course.name}</h4>
                        <p className="text-gray-400">{course.code} • {course.instructor}</p>
                        <p className="text-gray-400">{course.schedule}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-white font-bold">{course.credits} Credits</p>
                      </div>
                    </div>
                  </div>
                ) : null;
              })}
            </div>
          </div>

          <div className="flex justify-between items-center pt-4 border-t border-gray-600">
            <button
              onClick={() => setRegistrationStep("browse")}
              className="px-4 py-2 border border-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
            >
              Back to Course Selection
            </button>
            <div className="flex items-center gap-4">
              <div className="text-white">
                Total: {totalCredits} credits
              </div>
              <button
                onClick={handleRegistration}
                className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md transition-colors"
              >
                Confirm Registration
              </button>
            </div>
          </div>
        </div>
      )}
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
    blue: 'border-blue-500 bg-blue-900/20',
    green: 'border-green-500 bg-green-900/20',
    purple: 'border-purple-500 bg-purple-900/20',
  };

  return (
    <div className={`bg-[#1F1F1F] border-2 rounded-lg p-6 ${colorClasses[color as keyof typeof colorClasses]}`}>
      <h3 className="text-gray-400 text-sm font-medium">{title}</h3>
      <p className="text-3xl font-bold text-white mt-2">{value}</p>
      <p className="text-gray-500 text-sm mt-1">{subtitle}</p>
    </div>
  );
}