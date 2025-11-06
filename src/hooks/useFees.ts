import { useState, useEffect } from 'react';
import { getSupabaseClient } from '../utils/supabase/client';

export interface FeeRecord {
  id: string;
  description: string;
  amount: number;
  dueDate: string;
  status: "pending" | "paid" | "overdue";
  paidDate?: string;
  studentId: string;
}

type Database = {
  public: {
    Tables: {
      fees: {
        Row: FeeRecord;
        Insert: Omit<FeeRecord, 'id'>;
        Update: Partial<FeeRecord>;
      };
    };
  };
};

export function useFees(studentId?: string) {
  const [fees, setFees] = useState<FeeRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const supabase = getSupabaseClient();

  useEffect(() => {
    if (!studentId) {
      setIsLoading(false);
      return;
    }

    const fetchFees = async () => {
      try {
        setIsLoading(true);
        const { data, error } = await supabase
          .from('fees')
          .select('*')
          .eq('studentId', studentId)
          .order('dueDate', { ascending: true });

        if (error) throw error;
        setFees(data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch fees');
      } finally {
        setIsLoading(false);
      }
    };

    fetchFees();

    // Set up real-time subscription
    const channel = supabase
      .channel('fees-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'fees',
          filter: `studentId=eq.${studentId}`,
        },
        (payload: any) => {
          if (payload.eventType === 'INSERT') {
            setFees(prev => [...prev, payload.new as FeeRecord]);
          } else if (payload.eventType === 'UPDATE') {
            setFees(prev => prev.map(fee =>
              fee.id === payload.new.id ? payload.new as FeeRecord : fee
            ));
          } else if (payload.eventType === 'DELETE') {
            setFees(prev => prev.filter(fee => fee.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [studentId, supabase]);

  const addFee = async (fee: Omit<FeeRecord, 'id'>) => {
    try {
      const { data, error } = await (supabase as any)
        .from('fees')
        .insert(fee)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to add fee');
    }
  };

  const updateFee = async (id: string, updates: Partial<FeeRecord>) => {
    try {
      const { data, error } = await (supabase as any)
        .from('fees')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to update fee');
    }
  };

  const deleteFee = async (id: string) => {
    try {
      const { error } = await supabase
        .from('fees')
        .delete()
        .eq('id', id);

      if (error) throw error;
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to delete fee');
    }
  };

  return {
    fees,
    isLoading,
    error,
    addFee,
    updateFee,
    deleteFee,
  };
}
