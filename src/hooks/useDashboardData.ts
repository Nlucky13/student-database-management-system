import { useState, useEffect } from 'react';
import { getSupabaseClient } from '../utils/supabase/client';

interface DashboardStats {
  totalStudents: number;
  activeCourses: number;
  avgAttendance: number;
}

interface RecentActivity {
  id: string;
  type: 'enrollment' | 'attendance' | 'exam' | 'fee';
  message: string;
  time: string;
  timestamp: Date;
}

interface UpcomingEvent {
  id: string;
  title: string;
  date: string;
  type: 'meeting' | 'exam' | 'event';
}

export function useDashboardData() {
  const [stats, setStats] = useState<DashboardStats>({
    totalStudents: 0,
    activeCourses: 0,
    avgAttendance: 0,
  });
  const [recentActivities, setRecentActivities] = useState<RecentActivity[]>([]);
  const [upcomingEvents, setUpcomingEvents] = useState<UpcomingEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const supabase = getSupabaseClient();

      // Fetch stats from tables
      const [studentsRes, coursesRes, attendanceRes] = await Promise.all([
        supabase.from('student').select('id'),
        supabase.from('course').select('id'),
        supabase.from('attendance').select('status'),
      ]);

      const students = studentsRes.data || [];
      const courses = coursesRes.data || [];
      const attendanceRecords = attendanceRes.data || [];

      // Calculate stats
      const totalStudents = students.length;
      const activeCourses = courses.length;
      const avgAttendance = attendanceRecords.length > 0
        ? attendanceRecords.reduce((sum: number, record: any) => sum + (record.status === 'present' ? 1 : 0), 0) / attendanceRecords.length * 100
        : 0;

      setStats({
        totalStudents,
        activeCourses,
        avgAttendance: Math.round(avgAttendance),
      });

      // Fetch recent activities (mock for now - in real app, this would come from a dedicated table)
      const mockActivities: RecentActivity[] = [
        {
          id: '1',
          type: 'enrollment',
          message: 'New student enrolled in Computer Science',
          time: '2 hours ago',
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
        },
        {
          id: '2',
          type: 'attendance',
          message: 'Attendance marked for Mathematics class',
          time: '4 hours ago',
          timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
        },
        {
          id: '3',
          type: 'exam',
          message: 'Chemistry exam scheduled for next week',
          time: '6 hours ago',
          timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000),
        },
        {
          id: '4',
          type: 'fee',
          message: 'Fee payment received from student',
          time: '1 day ago',
          timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
        },
      ];
      setRecentActivities(mockActivities);

      // Fetch upcoming events (mock for now)
      const mockEvents: UpcomingEvent[] = [
        {
          id: '1',
          title: 'Parent-Teacher Meeting',
          date: 'Sep 15, 2025',
          type: 'meeting',
        },
        {
          id: '2',
          title: 'Mathematics Final Exam',
          date: 'Sep 18, 2025',
          type: 'exam',
        },
        {
          id: '3',
          title: 'Science Fair',
          date: 'Sep 22, 2025',
          type: 'event',
        },
        {
          id: '4',
          title: 'Sports Day',
          date: 'Sep 25, 2025',
          type: 'event',
        },
      ];
      setUpcomingEvents(mockEvents);

    } catch (err: any) {
      console.error('Error fetching dashboard data:', err);
      setError(err.message || 'Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();

    // Set up real-time subscriptions
    const supabase = getSupabaseClient();
    const channel = supabase
      .channel('dashboard-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'student',
        },
        () => {
          // Refetch stats when students change
          fetchDashboardData();
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'course',
        },
        () => {
          // Refetch stats when courses change
          fetchDashboardData();
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'attendance',
        },
        () => {
          // Refetch stats when attendance changes
          fetchDashboardData();
        }
      )
      .subscribe();

    // Cleanup subscription on unmount
    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return {
    stats,
    recentActivities,
    upcomingEvents,
    isLoading,
    error,
    refetch: fetchDashboardData,
  };
}
