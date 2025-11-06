import { useState, useEffect } from 'react';
import { getCourses, getCourse, createCourse, updateCourse } from '../utils/api';
import { getSupabaseClient } from '../utils/supabase/client';

export function useCourses() {
  const [courses, setCourses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCourses = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await getCourses();
      setCourses(response.courses || []);
    } catch (err: any) {
      console.error('Error fetching courses:', err);
      setError(err.message || 'Failed to load courses');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();

    // Set up real-time subscription for courses
    const supabase = getSupabaseClient();
    const channel = supabase
      .channel('courses-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'course',
        },
        (payload) => {
          console.log('Real-time course update:', payload);
          if (payload.eventType === 'INSERT') {
            setCourses(prev => [...prev, payload.new]);
          } else if (payload.eventType === 'UPDATE') {
            setCourses(prev =>
              prev.map(c => c.id === payload.new.id ? payload.new : c)
            );
          } else if (payload.eventType === 'DELETE') {
            setCourses(prev =>
              prev.filter(c => c.id !== payload.old.id)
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

  const addCourse = async (courseData: any) => {
    try {
      const response = await createCourse(courseData);
      setCourses(prev => [...prev, response.course]);
      return response.course;
    } catch (err: any) {
      console.error('Error adding course:', err);
      throw err;
    }
  };

  const editCourse = async (courseId: string, updates: any) => {
    try {
      const response = await updateCourse(courseId, updates);
      setCourses(prev =>
        prev.map(c => c.id === courseId ? response.course : c)
      );
      return response.course;
    } catch (err: any) {
      console.error('Error updating course:', err);
      throw err;
    }
  };

  const refetch = fetchCourses;

  return {
    courses,
    isLoading,
    error,
    addCourse,
    editCourse,
    refetch
  };
}
