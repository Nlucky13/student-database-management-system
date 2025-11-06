import { useState, useEffect } from 'react';
import { getSupabaseClient } from '../utils/supabase/client';
import * as api from '../utils/api';

export interface Announcement {
  id: string;
  title: string;
  content: string;
  date: string;
  type: "general" | "academic" | "event" | "urgent";
  isRead: boolean;
  studentId?: string; // Optional for student-specific announcements
}

export function useAnnouncements(studentId?: string) {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const supabase = getSupabaseClient();

  const fetchAnnouncements = async () => {
    try {
      setIsLoading(true);
      const data = await api.getAnnouncements(studentId);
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
      const data = await api.createAnnouncement({
        title: announcement.title,
        content: announcement.content,
        type: announcement.type,
        studentId: announcement.studentId,
      });
      return data;
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to add announcement');
    }
  };

  const updateAnnouncement = async (id: string, updates: Partial<Announcement>) => {
    try {
      const data = await api.updateAnnouncement(id, updates);
      return data;
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to update announcement');
    }
  };

  const deleteAnnouncement = async (id: string) => {
    try {
      await api.deleteAnnouncement(id);
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to delete announcement');
    }
  };

  const markAsRead = async (id: string) => {
    try {
      const data = await api.markAnnouncementAsRead(id);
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
