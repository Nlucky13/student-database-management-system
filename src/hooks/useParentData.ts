import { useState, useEffect } from 'react';
import { getStudent, getStudentGrades, getStudentAttendance } from '../utils/api';
import { useFees } from './useFees';
import { useAnnouncements } from './useAnnouncements';
import { getSupabaseClient } from '../utils/supabase/client';

export interface ParentData {
  id: string;
  name: string;
  email: string;
  phone: string;
  child: {
    id: string;
    name: string;
    enrollmentNumber: string;
    course: string;
    semester: string;
    class: string;
    totalAttendancePercent: number;
  };
}

export function useParentData(parentId: string) {
  const [parent, setParent] = useState<ParentData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Get child data using existing hooks
  const childId = parent?.child.id;
  const { fees, isLoading: feesLoading } = useFees(childId);
  const { announcements, isLoading: announcementsLoading } = useAnnouncements(childId);

  const fetchParentData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // For now, we'll simulate getting parent data
      // In a real implementation, you'd have a parents table
      // For this demo, we'll create mock parent data but fetch real child data
      const mockParentData: ParentData = {
        id: parentId,
        name: "Sarah Johnson",
        email: "sarah.johnson@email.com",
        phone: "+1 (555) 123-4567",
        child: {
          id: "STU001", // This should come from parent-child relationship
          name: "Alex Johnson",
          enrollmentNumber: "2024CS001",
          course: "Computer Science",
          semester: "3rd Semester",
          class: "CS-A",
          totalAttendancePercent: 87
        }
      };

      // Fetch real child data to update the mock parent data
      try {
        const childResponse = await getStudent(mockParentData.child.id);
        const childData = childResponse.student;

        // Update parent data with real child information
        mockParentData.child = {
          ...mockParentData.child,
          name: childData.name || mockParentData.child.name,
          enrollmentNumber: childData.roll || mockParentData.child.enrollmentNumber,
          course: childData.course || mockParentData.child.course,
          totalAttendancePercent: childData.attendancePercent || mockParentData.child.totalAttendancePercent
        };
      } catch (childError) {
        console.warn('Could not fetch real child data, using mock data:', childError);
      }

      setParent(mockParentData);
    } catch (err: any) {
      console.error('Error fetching parent data:', err);
      setError(err.message || 'Failed to load parent data');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (parentId) {
      fetchParentData();

      // Set up real-time subscription for parent data if a parents table exists
      const supabase = getSupabaseClient();
      // Note: This would need a parents table in the database
      // For now, we'll skip real-time updates for parent data
    }
  }, [parentId]);

  return {
    parent,
    fees,
    announcements,
    isLoading: isLoading || feesLoading || announcementsLoading,
    error,
    refetch: fetchParentData
  };
}
