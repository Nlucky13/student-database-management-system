import { useState, useEffect } from 'react';
import { getStudentAttendance, markAttendance } from '../utils/api';
import { getSupabaseClient } from '../utils/supabase/client';

export interface AttendanceRecord {
  id: string;
  studentId: string;
  courseName: string;
  date: string;
  status: 'present' | 'absent' | 'late';
}

export function useAttendance(studentId?: string) {
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAttendance = async () => {
    if (!studentId) return;

    try {
      setIsLoading(true);
      setError(null);
      const response = await getStudentAttendance(studentId);
      setAttendance(response.attendance || []);
    } catch (err: any) {
      console.error('Error fetching attendance:', err);
      setError(err.message || 'Failed to load attendance');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (studentId) {
      fetchAttendance();
    }

    // Set up real-time subscription for attendance
    const supabase = getSupabaseClient();
    const channel = supabase
      .channel('attendance-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'attendance',
          filter: studentId ? `student_id=eq.${studentId}` : undefined,
        },
        (payload) => {
          console.log('Real-time attendance update:', payload);
          if (studentId && (payload.new as any)?.student_id === studentId) {
            if (payload.eventType === 'INSERT') {
              setAttendance(prev => [...prev, payload.new as AttendanceRecord]);
            } else if (payload.eventType === 'UPDATE') {
              setAttendance(prev =>
                prev.map(a => a.id === (payload.new as any).id ? payload.new as AttendanceRecord : a)
              );
            } else if (payload.eventType === 'DELETE') {
              setAttendance(prev =>
                prev.filter(a => a.id !== (payload.old as any).id)
              );
            }
          }
        }
      )
      .subscribe();

    // Cleanup subscription on unmount
    return () => {
      supabase.removeChannel(channel);
    };
  }, [studentId]);

  const markStudentAttendance = async (attendanceData: Omit<AttendanceRecord, 'id'>) => {
    try {
      const response = await markAttendance(attendanceData);
      setAttendance(prev => [...prev, response.attendance]);
      return response.attendance;
    } catch (err: any) {
      console.error('Error marking attendance:', err);
      throw err;
    }
  };

  const refetch = fetchAttendance;

  return {
    attendance,
    isLoading,
    error,
    markAttendance: markStudentAttendance,
    refetch
  };
}
