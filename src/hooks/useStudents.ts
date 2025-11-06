import { useState, useEffect } from 'react';
import { getStudents, getStudent, updateStudent, createStudent, deleteStudent } from '../utils/api';
import { getSupabaseClient } from '../utils/supabase/client';
import type { Database } from '../types/supabase';

type Student = Database['public']['Tables']['student']['Row'];

export function useStudents() {
  const [students, setStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStudents = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await getStudents();
      setStudents(response.students || []);
    } catch (err: any) {
      console.error('Error fetching students:', err);
      setError(err.message || 'Failed to load students');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();

    // Set up real-time subscription for students
    const supabase = getSupabaseClient();
    const channel = supabase
      .channel('students-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'student',
        },
        (payload) => {
          console.log('Real-time student update:', payload);
          if (payload.eventType === 'INSERT') {
            setStudents(prev => [...prev, payload.new]);
          } else if (payload.eventType === 'UPDATE') {
            setStudents(prev =>
              prev.map(s => s.id === payload.new.id ? payload.new : s)
            );
          } else if (payload.eventType === 'DELETE') {
            setStudents(prev =>
              prev.filter(s => s.id !== payload.old.id)
            );
          }
        }
      )
      .subscribe();

    // Cleanup subscription on unmount
    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const addStudent = async (studentData: Database['public']['Tables']['student']['Insert']) => {
    try {
      const supabase = getSupabaseClient();
      const { data, error } = await supabase
        .from('student')
        .insert(studentData)
        .select()
        .single();

      if (error) throw error;

      // The real-time subscription will handle adding to state
      return data;
    } catch (err: any) {
      console.error('Error adding student:', err);
      throw err;
    }
  };

  const deleteStudent = async (studentId: string) => {
    try {
      const supabase = getSupabaseClient();
      const { error } = await supabase
        .from('student')
        .delete()
        .eq('id', studentId);

      if (error) throw error;

      // The real-time subscription will handle removing from state
    } catch (err: any) {
      console.error('Error deleting student:', err);
      throw err;
    }
  };

  const editStudent = async (studentId: string, updates: Partial<Database['public']['Tables']['student']['Update']>) => {
    try {
      const supabase = getSupabaseClient();
      const { data, error } = await supabase
        .from('student')
        .update(updates)
        .eq('id', studentId)
        .select()
        .single();

      if (error) throw error;

      // The real-time subscription will handle updating the state
      return data;
    } catch (err: any) {
      console.error('Error updating student:', err);
      throw err;
    }
  };

  const refetch = fetchStudents;

  return {
    students,
    isLoading,
    error,
    addStudent,
    editStudent,
    deleteStudent,
    refetch
  };
}
