import { projectId, publicAnonKey } from './supabase/info';

const API_BASE_URL = `https://${projectId}.supabase.co/functions/v1/make-server-3655f26e`;

// Store access token in memory
let accessToken: string | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
  if (token) {
    localStorage.setItem('accessToken', token);
  } else {
    localStorage.removeItem('accessToken');
  }
}

export function getAccessToken(): string | null {
  if (!accessToken) {
    accessToken = localStorage.getItem('accessToken');
  }
  return accessToken;
}

// Helper function to make API requests
async function apiRequest(
  endpoint: string,
  options: RequestInit = {}
): Promise<any> {
  const token = getAccessToken();
  console.log(token);
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token || publicAnonKey}`,
    ...options.headers,
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      console.error(`API Error (${endpoint}):`, data.error || data);
      throw new Error(data.error || 'API request failed');
    }

    return data;
  } catch (error) {
    console.error(`Network error during API request to ${endpoint}:`, error);
    throw error;
  }
}

// ============================================================
// AUTHENTICATION API
// ============================================================

export async function signUp(
  email: string,
  password: string,
  role: 'admin' | 'student' | 'parent' | 'teacher',
  metadata: Record<string, any> = {}
) {
  return apiRequest('/auth/signup', {
    method: 'POST',
    body: JSON.stringify({ email, password, role, metadata }),
  });
}

export async function signIn(email: string, password: string) {
  const data = await apiRequest('/auth/signin', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });

  if (data.accessToken) {
    setAccessToken(data.accessToken);
  }

  return data;
}

export async function getCurrentUser() {
  return apiRequest('/auth/user');
}

export async function signOut() {
  const result = await apiRequest('/auth/signout', {
    method: 'POST',
  });
  setAccessToken(null);
  return result;
}

// ============================================================
// STUDENT API
// ============================================================

export async function getStudents() {
  return apiRequest('/students');
}

export async function getStudent(studentId: string) {
  return apiRequest(`/students/${studentId}`);
}

export async function updateStudent(studentId: string, updates: Record<string, any>) {
  return apiRequest(`/students/${studentId}`, {
    method: 'PUT',
    body: JSON.stringify(updates),
  });
}

export async function createStudent(studentData: Record<string, any>) {
  return apiRequest('/students', {
    method: 'POST',
    body: JSON.stringify(studentData),
  });
}

export async function deleteStudent(studentId: string) {
  return apiRequest(`/students/${studentId}`, {
    method: 'DELETE',
  });
}

// ============================================================
// COURSE API
// ============================================================

export async function getCourses() {
  return apiRequest('/courses');
}

export async function getCourse(courseId: string) {
  return apiRequest(`/courses/${courseId}`);
}

export async function createCourse(courseData: Record<string, any>) {
  return apiRequest('/courses', {
    method: 'POST',
    body: JSON.stringify(courseData),
  });
}

export async function updateCourse(courseId: string, updates: Record<string, any>) {
  return apiRequest(`/courses/${courseId}`, {
    method: 'PUT',
    body: JSON.stringify(updates),
  });
}

// ============================================================
// GRADE API
// ============================================================

export async function getStudentGrades(studentId: string) {
  return apiRequest(`/grades/student/${studentId}`);
}

export async function addGrade(gradeData: {
  studentId: string;
  courseName: string;
  assignmentName: string;
  score: number;
  maxScore: number;
  grade: string;
  type?: 'assignment' | 'exam' | 'quiz';
}) {
  return apiRequest('/grades', {
    method: 'POST',
    body: JSON.stringify(gradeData),
  });
}

// ============================================================
// ATTENDANCE API
// ============================================================

export async function getStudentAttendance(studentId: string) {
  return apiRequest(`/attendance/student/${studentId}`);
}

export async function markAttendance(attendanceData: {
  studentId: string;
  courseName: string;
  status: 'present' | 'absent' | 'late';
  date?: string;
}) {
  return apiRequest('/attendance', {
    method: 'POST',
    body: JSON.stringify(attendanceData),
  });
}

// ============================================================
// ENROLLMENT API
// ============================================================

export async function enrollStudent(enrollmentData: {
  studentId: string;
  courseId: string;
  status?: 'active' | 'inactive';
}) {
  return apiRequest('/enrollments', {
    method: 'POST',
    body: JSON.stringify(enrollmentData),
  });
}

export async function unenrollStudent(studentId: string, courseId: string) {
  return apiRequest(`/enrollments/${studentId}/${courseId}`, {
    method: 'DELETE',
  });
}

export async function getStudentEnrollments(studentId: string) {
  return apiRequest(`/enrollments/student/${studentId}`);
}

export async function getCourseEnrollments(courseId: string) {
  return apiRequest(`/enrollments/course/${courseId}`);
}

// ============================================================
// FEE API
// ============================================================

export async function getStudentFees(studentId: string) {
  return apiRequest(`/fees/student/${studentId}`);
}

export async function addFee(feeData: {
  studentId: string;
  amount: number;
  description: string;
  dueDate: string;
  status?: 'pending' | 'paid' | 'overdue';
}) {
  return apiRequest('/fees', {
    method: 'POST',
    body: JSON.stringify(feeData),
  });
}

export async function updateFee(feeId: string, updates: Record<string, any>) {
  return apiRequest(`/fees/${feeId}`, {
    method: 'PUT',
    body: JSON.stringify(updates),
  });
}

// ============================================================
// ANNOUNCEMENT API
// ============================================================

export async function getAnnouncements(studentId?: string) {
  const endpoint = studentId ? `/announcements?studentId=${studentId}` : '/announcements';
  return apiRequest(endpoint);
}

export async function createAnnouncement(announcementData: {
  title: string;
  content: string;
  type: 'general' | 'academic' | 'event' | 'urgent';
  studentId?: string;
}) {
  return apiRequest('/announcements', {
    method: 'POST',
    body: JSON.stringify(announcementData),
  });
}

export async function updateAnnouncement(announcementId: string, updates: Record<string, any>) {
  return apiRequest(`/announcements/${announcementId}`, {
    method: 'PUT',
    body: JSON.stringify(updates),
  });
}

export async function deleteAnnouncement(announcementId: string) {
  return apiRequest(`/announcements/${announcementId}`, {
    method: 'DELETE',
  });
}

export async function markAnnouncementAsRead(announcementId: string) {
  return apiRequest(`/announcements/${announcementId}/read`, {
    method: 'PATCH',
  });
}
