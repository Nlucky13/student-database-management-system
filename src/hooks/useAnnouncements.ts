import { useState, useEffect } from 'react';
import { getSupabaseClient } from '../utils/supabase/client';

export interface Announcement {
  id: string;
  title: string;
  content: string;
  date: string;
  type: "general" | "academic" | "event" | "urgent";
  isRead: boolean;
  studentId?: string; // Optional for student-specific announcements
}

const API_BASE_URL = 'http://localhost:8000';

export function useAnnouncements(studentId?: string) {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const supabase = getSupabaseClient();

  const fetchAnnouncements = async () => {
    try {
      setIsLoading(true);
      const url = studentId ? `${API_BASE_URL}/announcements?studentId=${studentId}` : `${API_BASE_URL}/announcements`;
      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed to fetch announcements');
      const data = await response.json();
      setAnnouncements(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch announcements');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAnnouncements();

    // Set up real-time subscription
    const channel = supabase
      .channel('announcements-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'announcements',
        },
        (payload: any) => {
          if (payload.eventType === 'INSERT') {
            const newAnnouncement = payload.new as Announcement;
            // Only add if it's relevant to this user
            if (!studentId || !newAnnouncement.studentId || newAnnouncement.studentId === studentId) {
              setAnnouncements(prev => [newAnnouncement, ...prev]);
            }
          } else if (payload.eventType === 'UPDATE') {
            setAnnouncements(prev => prev.map(ann =>
              ann.id === payload.new.id ? payload.new as Announcement : ann
            ));
          } else if (payload.eventType === 'DELETE') {
            setAnnouncements(prev => prev.filter(ann => ann.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [studentId, supabase]);

  const addAnnouncement = async (announcement: Omit<Announcement, 'id'>) => {
    try {
      const response = await fetch(`${API_BASE_URL}/announcements`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(announcement),
      });
      if (!response.ok) throw new Error('Failed to add announcement');
      const data = await response.json();
      return data;
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to add announcement');
    }
  };

  const updateAnnouncement = async (id: string, updates: Partial<Announcement>) => {
    try {
      const response = await fetch(`${API_BASE_URL}/announcements/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (!response.ok) throw new Error('Failed to update announcement');
      const data = await response.json();
      return data;
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to update announcement');
    }
  };

  const deleteAnnouncement = async (id: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/announcements/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete announcement');
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to delete announcement');
    }
  };

  const markAsRead = async (id: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/announcements/${id}/read`, {
        method: 'PATCH',
      });
      if (!response.ok) throw new Error('Failed to mark announcement as read');
      const data = await response.json();
      return data;
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to mark announcement as read');
    }
  };

  return {
    announcements,
    isLoading,
    error,
    addAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
    markAsRead,
  };
}
