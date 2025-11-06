import React, { useState } from "react";
import { Calendar, BookOpen, FileText, User, Menu, X, Download, TrendingUp, DollarSign, Bell, AlertTriangle, CheckCircle, Clock, Loader2 } from "lucide-react";
import { useGrades } from "../hooks/useGrades";
import { useAttendance } from "../hooks/useAttendance";
import { useParentData } from "../hooks/useParentData";

// Parent-specific types
type ChildData = {
  id: string;
  name: string;
  enrollmentNumber: string;
  course: string;
  semester: string;
  class: string;
  totalAttendancePercent: number;
};

type ParentData = {
  id: string;
  name: string;
  email: string;
  phone: string;
  child: ChildData;
};

type ChildGrade = {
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

type FeeRecord = {
  id: string;
  description: string;
  amount: number;
  dueDate: string;
  status: "pending" | "paid" | "overdue";
  paidDate?: string;
};

type Announcement = {
  id: string;
  title: string;
  content: string;
  date: string;
  type: "general" | "academic" | "event" | "urgent";
  isRead: boolean;
};

interface ParentPortalProps {
  onLogout: () => void;
}

export function ParentPortal({ onLogout }: ParentPortalProps): JSX.Element {
  const [currentRoute, setCurrentRoute] = useState<"dashboard" | "grades" | "attendance" | "fees" | "reports" | "announcements" | "alerts">("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { parent, fees, announcements, isLoading, error } = useParentData("current-parent-id"); // TODO: Get actual parent ID from auth context
  const { grades, isLoading: gradesLoading } = useGrades(parent?.child.id);
  const { attendance, isLoading: attendanceLoading } = useAttendance(parent?.child.id);

  return (
    <div className="min-h-screen bg-black">
      {/* Header */}
      <ParentHeader
        parent={parent}
        onLogout={onLogout}
        onMenuToggle={() => setSidebarOpen(!sidebarOpen)}
        sidebarOpen={sidebarOpen}
      />

      <div className="flex">
        {/* Sidebar */}
        <ParentSidebar 
          currentRoute={currentRoute}
          setCurrentRoute={setCurrentRoute}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        {/* Main Content */}
        <main className={`flex-1 p-6 transition-all duration-300 ${sidebarOpen ? 'lg:ml-64' : 'ml-0'}`}>
          <div className="max-w-7xl mx-auto">
            {isLoading || gradesLoading || attendanceLoading ? (
              <div className="flex items-center justify-center h-64">
                <Loader2 className="h-8 w-8 animate-spin" />
                <span className="ml-2 text-white">Loading parent data...</span>
              </div>
            ) : error ? (
              <div className="flex items-center justify-center h-64">
                <div className="text-center">
                  <p className="text-red-500 mb-2">Error loading parent data</p>
                  <p className="text-gray-400 text-sm">{error}</p>
                </div>
              </div>
            ) : parent ? (
              <>
                {currentRoute === "dashboard" && (
                  <ParentDashboard
                    parent={parent}
                    grades={grades}
                    attendance={attendance}
                    fees={fees}
                    announcements={announcements}
                  />
                )}
                {currentRoute === "grades" && <ChildGrades grades={grades} child={parent.child} />}
                {currentRoute === "attendance" && <ChildAttendance attendance={attendance} child={parent.child} />}
                {currentRoute === "fees" && <ChildFees fees={fees} child={parent.child} />}
                {currentRoute === "reports" && <ChildReports parent={parent} grades={grades} />}
                {currentRoute === "announcements" && <ParentAnnouncements announcements={announcements} />}
                {currentRoute === "alerts" && <ProgressAlerts child={parent.child} grades={grades} attendance={attendance} />}
              </>
            ) : (
              <div className="flex items-center justify-center h-64">
                <p className="text-gray-400">No parent data available</p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

function ParentHeader({ 
  parent, 
  onLogout, 
  onMenuToggle, 
  sidebarOpen 
}: { 
  parent: ParentData; 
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
              <h1 className="text-white font-semibold">{parent.name}</h1>
              <p className="text-[#AAAAAA] text-sm">Parent of {parent.child.name} • {parent.child.enrollmentNumber}</p>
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

function ParentSidebar({ 
  currentRoute, 
  setCurrentRoute, 
  isOpen, 
  onClose 
}: { 
  currentRoute: string;
  setCurrentRoute: (route: "dashboard" | "grades" | "attendance" | "fees" | "reports" | "announcements" | "alerts") => void;
  isOpen: boolean;
  onClose: () => void;
}) {
  const navItems = [
    { key: "dashboard", label: "Dashboard", icon: BookOpen },
    { key: "grades", label: "My Child's Grades", icon: TrendingUp },
    { key: "attendance", label: "Attendance", icon: Calendar },
    { key: "fees", label: "Fees", icon: DollarSign },
    { key: "reports", label: "Reports", icon: FileText },
    { key: "announcements", label: "Announcements", icon: Bell },
    { key: "alerts", label: "Progress Alerts", icon: AlertTriangle },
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

function ParentDashboard({ 
  parent, 
  grades, 
  attendance, 
  fees, 
  announcements 
}: { 
  parent: ParentData;
  grades: ChildGrade[];
  attendance: AttendanceRecord[];
  fees: FeeRecord[];
  announcements: Announcement[];
}) {
  const recentGrades = grades.slice(0, 3);
  const averageGrade = grades.reduce((sum, grade) => sum + (grade.score / grade.maxScore), 0) / grades.length * 100;
  const pendingFees = fees.filter(fee => fee.status !== 'paid');
  const unreadAnnouncements = announcements.filter(ann => !ann.isRead);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Welcome, {parent.name}!</h1>
        <p className="text-[#AAAAAA]">Here's an overview of {parent.child.name}'s academic progress</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard
          title="Current GPA"
          value={`${(averageGrade / 25).toFixed(1)}`}
          subtitle="Out of 4.0"
          color="blue"
        />
        <StatCard
          title="Attendance"
          value={`${parent.child.totalAttendancePercent}%`}
          subtitle="This semester"
          color="green"
        />
        <StatCard
          title="Pending Fees"
          value={`$${pendingFees.reduce((sum, fee) => sum + fee.amount, 0)}`}
          subtitle={`${pendingFees.length} items`}
          color={pendingFees.length > 0 ? "red" : "green"}
        />
        <StatCard
          title="New Announcements"
          value={`${unreadAnnouncements.length}`}
          subtitle="Unread messages"
          color="purple"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Grades */}
        <div className="bg-[#1F1F1F] rounded-lg p-6">
          <h2 className="text-xl font-semibold text-white mb-4">Recent Grades</h2>
          <div className="space-y-3">
            {recentGrades.map((grade) => (
              <div key={grade.id} className="flex justify-between items-center p-3 bg-gray-800 rounded-md">
                <div>
                  <p className="text-white font-medium">{grade.courseName}</p>
                  <p className="text-[#AAAAAA] text-sm">{grade.assignmentName}</p>
                </div>
                <div className="text-right">
                  <p className="text-white font-bold">{grade.grade}</p>
                  <p className="text-[#AAAAAA] text-sm">{grade.score}/{grade.maxScore}</p>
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
              <span className="text-[#AAAAAA]">Overall Attendance</span>
              <span className="text-white font-bold">{parent.child.totalAttendancePercent}%</span>
            </div>
            
            <div className="w-full bg-gray-700 rounded-full h-3">
              <div 
                className="bg-[#2563EB] h-3 rounded-full transition-all duration-300"
                style={{ width: `${parent.child.totalAttendancePercent}%` }}
              />
            </div>

            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold text-green-400">
                  {attendance.filter(a => a.status === 'present').length}
                </p>
                <p className="text-[#AAAAAA] text-sm">Present</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-yellow-400">
                  {attendance.filter(a => a.status === 'late').length}
                </p>
                <p className="text-[#AAAAAA] text-sm">Late</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-red-400">
                  {attendance.filter(a => a.status === 'absent').length}
                </p>
                <p className="text-[#AAAAAA] text-sm">Absent</p>
              </div>
            </div>
          </div>
        </div>

        {/* Fee Status */}
        <div className="bg-[#1F1F1F] rounded-lg p-6">
          <h2 className="text-xl font-semibold text-white mb-4">Fee Status</h2>
          <div className="space-y-3">
            {pendingFees.slice(0, 3).map((fee) => (
              <div key={fee.id} className="flex justify-between items-center p-3 bg-gray-800 rounded-md">
                <div>
                  <p className="text-white font-medium">{fee.description}</p>
                  <p className="text-[#AAAAAA] text-sm">Due: {new Date(fee.dueDate).toLocaleDateString()}</p>
                </div>
                <div className="text-right">
                  <p className="text-white font-bold">${fee.amount}</p>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    fee.status === 'overdue' ? 'bg-red-900 text-red-200' : 'bg-yellow-900 text-yellow-200'
                  }`}>
                    {fee.status === 'overdue' ? 'Overdue' : 'Pending'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Announcements */}
        <div className="bg-[#1F1F1F] rounded-lg p-6">
          <h2 className="text-xl font-semibold text-white mb-4">Recent Announcements</h2>
          <div className="space-y-3">
            {announcements.slice(0, 3).map((announcement) => (
              <div key={announcement.id} className="p-3 bg-gray-800 rounded-md">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-white font-medium">{announcement.title}</h3>
                  {!announcement.isRead && (
                    <div className="w-2 h-2 bg-[#2563EB] rounded-full"></div>
                  )}
                </div>
                <p className="text-[#AAAAAA] text-sm mb-2">{announcement.content.substring(0, 100)}...</p>
                <p className="text-gray-500 text-xs">{new Date(announcement.date).toLocaleDateString()}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function ChildGrades({ grades, child }: { grades: ChildGrade[]; child: ChildData }) {
  const [filterType, setFilterType] = useState<"all" | "exam" | "assignment" | "quiz">("all");

  const filteredGrades = filterType === "all" 
    ? grades 
    : grades.filter(grade => grade.type === filterType);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white">{child.name}'s Grades</h1>
          <p className="text-[#AAAAAA]">{child.course} • {child.semester}</p>
        </div>
        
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
                  <td className="px-6 py-4 text-[#AAAAAA]">{grade.assignmentName}</td>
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
                  <td className="px-6 py-4 text-[#AAAAAA]">{new Date(grade.date).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function ChildAttendance({ attendance, child }: { attendance: AttendanceRecord[]; child: ChildData }) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">{child.name}'s Attendance</h1>
        <p className="text-[#AAAAAA]">{child.course} • {child.class}</p>
      </div>

      {/* Attendance Summary */}
      <div className="bg-[#1F1F1F] rounded-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4">Attendance Summary</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-[#2563EB]">{child.totalAttendancePercent}%</div>
            <div className="text-[#AAAAAA]">Overall</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-400">
              {attendance.filter(a => a.status === 'present').length}
            </div>
            <div className="text-[#AAAAAA]">Present</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-yellow-400">
              {attendance.filter(a => a.status === 'late').length}
            </div>
            <div className="text-[#AAAAAA]">Late</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-red-400">
              {attendance.filter(a => a.status === 'absent').length}
            </div>
            <div className="text-[#AAAAAA]">Absent</div>
          </div>
        </div>

        <div className="w-full bg-gray-700 rounded-full h-4">
          <div 
            className="bg-[#2563EB] h-4 rounded-full transition-all duration-300"
            style={{ width: `${child.totalAttendancePercent}%` }}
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
                  <td className="px-6 py-4 text-[#AAAAAA]">{record.courseName}</td>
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

function ChildFees({ fees, child }: { fees: FeeRecord[]; child: ChildData }) {
  const handlePayFee = (feeId: string) => {
    alert(`Payment processing for fee ID: ${feeId}`);
  };

  const totalOutstanding = fees.filter(fee => fee.status !== 'paid').reduce((sum, fee) => sum + fee.amount, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">{child.name}'s Fees</h1>
        <p className="text-[#AAAAAA]">{child.course} • {child.enrollmentNumber}</p>
      </div>

      {/* Fee Summary */}
      <div className="bg-[#1F1F1F] rounded-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4">Fee Summary</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-[#EF4444]">${totalOutstanding}</div>
            <div className="text-[#AAAAAA]">Total Outstanding</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-yellow-400">
              {fees.filter(fee => fee.status === 'pending').length}
            </div>
            <div className="text-[#AAAAAA]">Pending Payments</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-400">
              {fees.filter(fee => fee.status === 'paid').length}
            </div>
            <div className="text-[#AAAAAA]">Paid</div>
          </div>
        </div>
      </div>

      {/* Fee Details */}
      <div className="bg-[#1F1F1F] rounded-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4">Fee Details</h2>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-800">
              <tr>
                <th className="px-6 py-3 text-left text-white">Description</th>
                <th className="px-6 py-3 text-left text-white">Amount</th>
                <th className="px-6 py-3 text-left text-white">Due Date</th>
                <th className="px-6 py-3 text-left text-white">Status</th>
                <th className="px-6 py-3 text-left text-white">Action</th>
              </tr>
            </thead>
            <tbody>
              {fees.map((fee) => (
                <tr key={fee.id} className="border-b border-gray-700 hover:bg-gray-800">
                  <td className="px-6 py-4 text-white">{fee.description}</td>
                  <td className="px-6 py-4 text-white font-bold">${fee.amount}</td>
                  <td className="px-6 py-4 text-[#AAAAAA]">
                    {new Date(fee.dueDate).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 w-fit ${
                      fee.status === 'paid' ? 'bg-green-900 text-green-200' :
                      fee.status === 'overdue' ? 'bg-red-900 text-red-200' :
                      'bg-yellow-900 text-yellow-200'
                    }`}>
                      {fee.status === 'paid' ? <CheckCircle size={12} /> :
                       fee.status === 'overdue' ? <AlertTriangle size={12} /> :
                       <Clock size={12} />}
                      {fee.status.charAt(0).toUpperCase() + fee.status.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {fee.status !== 'paid' && (
                      <button
                        onClick={() => handlePayFee(fee.id)}
                        className="px-4 py-2 bg-[#2563EB] hover:bg-[#1E40AF] text-white rounded-md transition-colors"
                      >
                        Pay Now
                      </button>
                    )}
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

function ChildReports({ parent, grades }: { parent: ParentData; grades: ChildGrade[] }) {
  const handleDownloadReport = (type: string) => {
    alert(`Downloading ${type} report for ${parent.child.name}...`);
  };

  const averageGrade = grades.reduce((sum, grade) => sum + (grade.score / grade.maxScore), 0) / grades.length * 100;
  const gpa = (averageGrade / 25).toFixed(2);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">{parent.child.name}'s Academic Reports</h1>
        <p className="text-[#AAAAAA]">{parent.child.course} • {parent.child.semester}</p>
      </div>

      {/* Academic Summary */}
      <div className="bg-[#1F1F1F] rounded-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4">Academic Summary</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="text-lg font-medium text-white mb-3">Student Information</h3>
            <div className="space-y-2 text-[#AAAAAA]">
              <p><span className="text-gray-400">Name:</span> {parent.child.name}</p>
              <p><span className="text-gray-400">Enrollment:</span> {parent.child.enrollmentNumber}</p>
              <p><span className="text-gray-400">Course:</span> {parent.child.course}</p>
              <p><span className="text-gray-400">Semester:</span> {parent.child.semester}</p>
              <p><span className="text-gray-400">Class:</span> {parent.child.class}</p>
            </div>
          </div>
          
          <div>
            <h3 className="text-lg font-medium text-white mb-3">Performance Metrics</h3>
            <div className="space-y-2 text-[#AAAAAA]">
              <p><span className="text-gray-400">Current GPA:</span> {gpa}/4.0</p>
              <p><span className="text-gray-400">Attendance:</span> {parent.child.totalAttendancePercent}%</p>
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
            <h3 className="text-lg font-medium text-white mb-2">Academic Report Card</h3>
            <p className="text-[#AAAAAA] mb-4">Complete academic record with all grades and GPA</p>
            <button
              onClick={() => handleDownloadReport('report-card')}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-[#2563EB] hover:bg-[#1E40AF] text-white rounded-md transition-colors"
            >
              <Download size={16} />
              Download Report Card
            </button>
          </div>

          <div className="border border-gray-600 rounded-lg p-4">
            <h3 className="text-lg font-medium text-white mb-2">Attendance Report</h3>
            <p className="text-[#AAAAAA] mb-4">Detailed attendance record for current semester</p>
            <button
              onClick={() => handleDownloadReport('attendance')}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-[#2563EB] hover:bg-[#1E40AF] text-white rounded-md transition-colors"
            >
              <Download size={16} />
              Download Report
            </button>
          </div>

          <div className="border border-gray-600 rounded-lg p-4">
            <h3 className="text-lg font-medium text-white mb-2">Progress Summary</h3>
            <p className="text-[#AAAAAA] mb-4">Summary of academic progress and performance trends</p>
            <button
              onClick={() => handleDownloadReport('progress')}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-[#2563EB] hover:bg-[#1E40AF] text-white rounded-md transition-colors"
            >
              <Download size={16} />
              Download Summary
            </button>
          </div>

          <div className="border border-gray-600 rounded-lg p-4">
            <h3 className="text-lg font-medium text-white mb-2">Fee Statement</h3>
            <p className="text-[#AAAAAA] mb-4">Complete fee payment history and outstanding amounts</p>
            <button
              onClick={() => handleDownloadReport('fees')}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-[#2563EB] hover:bg-[#1E40AF] text-white rounded-md transition-colors"
            >
              <Download size={16} />
              Download Statement
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ParentAnnouncements({ announcements }: { announcements: Announcement[] }) {
  const [filter, setFilter] = useState<"all" | "general" | "academic" | "event" | "urgent">("all");
  
  const filteredAnnouncements = filter === "all" 
    ? announcements 
    : announcements.filter(ann => ann.type === filter);

  const getAnnouncementIcon = (type: string) => {
    switch (type) {
      case 'urgent': return <AlertTriangle className="text-red-400" size={20} />;
      case 'academic': return <BookOpen className="text-[#2563EB]" size={20} />;
      case 'event': return <Calendar className="text-green-400" size={20} />;
      default: return <Bell className="text-[#AAAAAA]" size={20} />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-white">Announcements</h1>
        
        <select 
          value={filter}
          onChange={(e) => setFilter(e.target.value as any)}
          className="px-4 py-2 bg-[#1F1F1F] border border-gray-600 rounded-md text-white"
        >
          <option value="all">All Announcements</option>
          <option value="urgent">Urgent</option>
          <option value="academic">Academic</option>
          <option value="event">Events</option>
          <option value="general">General</option>
        </select>
      </div>

      <div className="space-y-4">
        {filteredAnnouncements.map((announcement) => (
          <div key={announcement.id} className={`bg-[#1F1F1F] rounded-lg p-6 border-l-4 ${
            announcement.type === 'urgent' ? 'border-red-500' :
            announcement.type === 'academic' ? 'border-[#2563EB]' :
            announcement.type === 'event' ? 'border-green-500' :
            'border-gray-500'
          }`}>
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                {getAnnouncementIcon(announcement.type)}
                <div>
                  <h3 className="text-xl font-semibold text-white">{announcement.title}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      announcement.type === 'urgent' ? 'bg-red-900 text-red-200' :
                      announcement.type === 'academic' ? 'bg-blue-900 text-blue-200' :
                      announcement.type === 'event' ? 'bg-green-900 text-green-200' :
                      'bg-gray-800 text-gray-200'
                    }`}>
                      {announcement.type.charAt(0).toUpperCase() + announcement.type.slice(1)}
                    </span>
                    <span className="text-[#AAAAAA] text-sm">
                      {new Date(announcement.date).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
              
              {!announcement.isRead && (
                <div className="w-3 h-3 bg-[#2563EB] rounded-full"></div>
              )}
            </div>
            
            <p className="text-[#AAAAAA] leading-relaxed">{announcement.content}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function ProgressAlerts({ child, grades, attendance }: { child: ChildData; grades: ChildGrade[]; attendance: AttendanceRecord[] }) {
  const [alertSettings, setAlertSettings] = useState({
    gradeThreshold: 70,
    attendanceThreshold: 80,
    emailNotifications: true,
    smsNotifications: false,
  });

  // Generate alerts based on current performance
  const generateAlerts = () => {
    const alerts = [];
    
    // Low grade alerts
    const recentLowGrades = grades.filter(grade => 
      (grade.score / grade.maxScore) * 100 < alertSettings.gradeThreshold
    );
    
    if (recentLowGrades.length > 0) {
      alerts.push({
        type: 'academic',
        level: 'warning',
        title: 'Low Grade Alert',
        message: `${child.name} has ${recentLowGrades.length} recent grades below ${alertSettings.gradeThreshold}%`,
        date: new Date().toISOString(),
        actionRequired: true
      });
    }

    // Attendance alerts
    if (child.totalAttendancePercent < alertSettings.attendanceThreshold) {
      alerts.push({
        type: 'attendance',
        level: 'critical',
        title: 'Low Attendance Warning',
        message: `${child.name}'s attendance is ${child.totalAttendancePercent}%, below the ${alertSettings.attendanceThreshold}% threshold`,
        date: new Date().toISOString(),
        actionRequired: true
      });
    }

    // Positive alerts
    const recentHighGrades = grades.filter(grade => 
      (grade.score / grade.maxScore) * 100 >= 90
    );
    
    if (recentHighGrades.length >= 2) {
      alerts.push({
        type: 'achievement',
        level: 'success',
        title: 'Excellent Performance',
        message: `${child.name} has achieved excellent grades in ${recentHighGrades.length} recent assessments`,
        date: new Date().toISOString(),
        actionRequired: false
      });
    }

    return alerts;
  };

  const currentAlerts = generateAlerts();

  const getAlertIcon = (level: string) => {
    switch (level) {
      case 'critical': return <AlertTriangle className="text-red-400" size={20} />;
      case 'warning': return <AlertTriangle className="text-yellow-400" size={20} />;
      case 'success': return <CheckCircle className="text-green-400" size={20} />;
      default: return <Bell className="text-[#2563EB]" size={20} />;
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white">Progress Alerts</h1>

      {/* Alert Settings */}
      <div className="bg-[#1F1F1F] rounded-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4">Alert Settings</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="text-lg font-medium text-white mb-3">Thresholds</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-white mb-2">
                  Grade Alert Threshold (%)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={alertSettings.gradeThreshold}
                  onChange={(e) => setAlertSettings(prev => ({ ...prev, gradeThreshold: Number(e.target.value) }))}
                  className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white"
                />
              </div>
              
              <div>
                <label className="block text-sm text-white mb-2">
                  Attendance Alert Threshold (%)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={alertSettings.attendanceThreshold}
                  onChange={(e) => setAlertSettings(prev => ({ ...prev, attendanceThreshold: Number(e.target.value) }))}
                  className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white"
                />
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-medium text-white mb-3">Notification Preferences</h3>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="email"
                  checked={alertSettings.emailNotifications}
                  onChange={(e) => setAlertSettings(prev => ({ ...prev, emailNotifications: e.target.checked }))}
                  className="w-4 h-4 text-[#2563EB] rounded"
                />
                <label htmlFor="email" className="text-white">Email Notifications</label>
              </div>
              
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="sms"
                  checked={alertSettings.smsNotifications}
                  onChange={(e) => setAlertSettings(prev => ({ ...prev, smsNotifications: e.target.checked }))}
                  className="w-4 h-4 text-[#2563EB] rounded"
                />
                <label htmlFor="sms" className="text-white">SMS Notifications</label>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6">
          <button className="px-4 py-2 bg-[#2563EB] hover:bg-[#1E40AF] text-white rounded-md transition-colors">
            Save Settings
          </button>
        </div>
      </div>

      {/* Current Alerts */}
      <div className="bg-[#1F1F1F] rounded-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4">Current Alerts</h2>
        
        {currentAlerts.length === 0 ? (
          <div className="text-center py-8">
            <CheckCircle className="mx-auto text-green-400 mb-3" size={48} />
            <p className="text-[#AAAAAA] text-lg">All good! No alerts at this time.</p>
            <p className="text-gray-500 text-sm mt-2">{child.name} is meeting all performance thresholds.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {currentAlerts.map((alert, index) => (
              <div key={index} className={`border-l-4 rounded-lg p-4 bg-gray-800 ${
                alert.level === 'critical' ? 'border-red-500' :
                alert.level === 'warning' ? 'border-yellow-500' :
                alert.level === 'success' ? 'border-green-500' :
                'border-[#2563EB]'
              }`}>
                <div className="flex items-start gap-3">
                  {getAlertIcon(alert.level)}
                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-lg font-semibold text-white">{alert.title}</h3>
                      {alert.actionRequired && (
                        <span className="px-2 py-1 bg-red-900 text-red-200 text-xs rounded">
                          Action Required
                        </span>
                      )}
                    </div>
                    <p className="text-[#AAAAAA] mb-2">{alert.message}</p>
                    <p className="text-gray-500 text-sm">
                      {new Date(alert.date).toLocaleDateString()} at {new Date(alert.date).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Alert History */}
      <div className="bg-[#1F1F1F] rounded-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4">Alert History</h2>
        
        <div className="space-y-3">
          <div className="border-l-4 border-gray-500 rounded-lg p-4 bg-gray-800">
            <div className="flex items-start gap-3">
              <Clock className="text-gray-400" size={20} />
              <div>
                <h3 className="text-white font-medium">Mid-term Progress Review</h3>
                <p className="text-[#AAAAAA] text-sm">Automated progress assessment completed</p>
                <p className="text-gray-500 text-xs mt-1">March 15, 2024 at 2:30 PM</p>
              </div>
            </div>
          </div>
          
          <div className="border-l-4 border-green-500 rounded-lg p-4 bg-gray-800">
            <div className="flex items-start gap-3">
              <CheckCircle className="text-green-400" size={20} />
              <div>
                <h3 className="text-white font-medium">Improved Attendance</h3>
                <p className="text-[#AAAAAA] text-sm">Attendance improved from 82% to 87%</p>
                <p className="text-gray-500 text-xs mt-1">March 10, 2024 at 9:15 AM</p>
              </div>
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
    red: 'border-[#EF4444] bg-red-900/20',
    purple: 'border-purple-500 bg-purple-900/20',
  };

  return (
    <div className={`bg-[#1F1F1F] border-2 rounded-lg p-6 ${colorClasses[color as keyof typeof colorClasses]}`}>
      <h3 className="text-[#AAAAAA] text-sm font-medium">{title}</h3>
      <p className="text-3xl font-bold text-white mt-2">{value}</p>
      <p className="text-gray-500 text-sm mt-1">{subtitle}</p>
    </div>
  );
}