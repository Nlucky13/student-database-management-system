import { useState, useEffect } from 'react';
import { getStudentGrades, addGrade } from '../utils/api';
import { getSupabaseClient } from '../utils/supabase/client';

export interface Grade {
  id: string;
  studentId: string;
  courseName: string;
  assignmentName: string;
  score: number;
  maxScore: number;
  grade: string;
  date: string;
  type: 'assignment' | 'exam' | 'quiz';
}

export function useGrades(studentId?: string) {
  const [grades, setGrades] = useState<Grade[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchGrades = async () => {
    if (!studentId) return;

    try {
      setIsLoading(true);
      setError(null);
      const response = await getStudentGrades(studentId);
      setGrades(response.grades || []);
    } catch (err: any) {
      console.error('Error fetching grades:', err);
      setError(err.message || 'Failed to load grades');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (studentId) {
      fetchGrades();
    }

    // Set up real-time subscription for grades
    const supabase = getSupabaseClient();
    const channel = supabase
      .channel('grades-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'grade',
          filter: studentId ? `student_id=eq.${studentId}` : undefined,
        },
        (payload) => {
          console.log('Real-time grade update:', payload);
          if (studentId && (payload.new as any)?.student_id === studentId) {
            if (payload.eventType === 'INSERT') {
              setGrades(prev => [...prev, payload.new as Grade]);
            } else if (payload.eventType === 'UPDATE') {
              setGrades(prev =>
                prev.map(g => g.id === (payload.new as any).id ? payload.new as Grade : g)
              );
            } else if (payload.eventType === 'DELETE') {
              setGrades(prev =>
                prev.filter(g => g.id !== (payload.old as any).id)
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

  const addNewGrade = async (gradeData: Omit<Grade, 'id'>) => {
    try {
      const response = await addGrade(gradeData);
      setGrades(prev => [...prev, response.grade]);
      return response.grade;
    } catch (err: any) {
      console.error('Error adding grade:', err);
      throw err;
    }
  };

  const refetch = fetchGrades;

  return {
    grades,
    isLoading,
    error,
    addGrade: addNewGrade,
    refetch
  };
}
