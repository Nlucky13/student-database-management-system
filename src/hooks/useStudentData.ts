import { useState, useEffect } from 'react';
import { getStudent, getStudentGrades, getStudentAttendance } from '../utils/api';
import { getSupabaseClient } from '../utils/supabase/client';

export function useStudentData(studentId: string) {
  const [student, setStudent] = useState<any>(null);
  const [grades, setGrades] = useState<any[]>([]);
  const [attendance, setAttendance] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Fetch student data
      console.log(studentId);
      const studentResponse = await getStudent(studentId);
      console.log(studentResponse);
      setStudent(studentResponse.student);

      // Fetch grades
      const gradesResponse = await getStudentGrades(studentId);
      setGrades(gradesResponse.grades || []);

      // Fetch attendance
      const attendanceResponse = await getStudentAttendance(studentId);
      setAttendance(attendanceResponse.attendance || []);

    } catch (err: any) {
      console.error('Error fetching student data:', err);
      setError(err.message || 'Failed to load student data');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (studentId) {
      fetchData();

      // Set up real-time subscriptions
      const supabase = getSupabaseClient();

      // Grades subscription
      const gradesChannel = supabase
        .channel(`grades-${studentId}`)
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'grade',
            filter: `student_id=eq.${studentId}`,
          },
          (payload) => {
            console.log('Real-time grade update:', payload);
            if (payload.eventType === 'INSERT') {
              setGrades(prev => [...prev, payload.new]);
            } else if (payload.eventType === 'UPDATE') {
              setGrades(prev =>
                prev.map(g => g.id === payload.new.id ? payload.new : g)
              );
            } else if (payload.eventType === 'DELETE') {
              setGrades(prev =>
                prev.filter(g => g.id !== payload.old.id)
              );
            }
          }
        )
        .subscribe();

      // Attendance subscription
      const attendanceChannel = supabase
        .channel(`attendance-${studentId}`)
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'attendance',
            filter: `student_id=eq.${studentId}`,
          },
          (payload) => {
            console.log('Real-time attendance update:', payload);
            if (payload.eventType === 'INSERT') {
              setAttendance(prev => [...prev, payload.new]);
            } else if (payload.eventType === 'UPDATE') {
              setAttendance(prev =>
                prev.map(a => a.id === payload.new.id ? payload.new : a)
              );
            } else if (payload.eventType === 'DELETE') {
              setAttendance(prev =>
                prev.filter(a => a.id !== payload.old.id)
              );
            }
          }
        )
        .subscribe();

      // Student data subscription
      const studentChannel = supabase
        .channel(`student-${studentId}`)
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'student',
            filter: `id=eq.${studentId}`,
          },
          (payload) => {
            console.log('Real-time student update:', payload);
            if (payload.eventType === 'UPDATE') {
              setStudent(payload.new);
            }
          }
        )
        .subscribe();

      // Cleanup subscriptions on unmount
      return () => {
        supabase.removeChannel(gradesChannel);
        supabase.removeChannel(attendanceChannel);
        supabase.removeChannel(studentChannel);
      };
    }
  }, [studentId]);

  const refetch = fetchData;

  return {
    student,
    grades,
    attendance,
    isLoading,
    error,
    refetch
  };
}
