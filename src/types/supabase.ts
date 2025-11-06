export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      admin: {
        Row: {
          created_at: string
          email: string
          id: string
          name: string
          permissions: Json
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          name: string
          permissions?: Json
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          name?: string
          permissions?: Json
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "admin_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      attendance: {
        Row: {
          course_id: string
          created_at: string
          date: string
          id: string
          marked_by: string | null
          status: string
          student_id: string
          updated_at: string
        }
        Insert: {
          course_id: string
          created_at?: string
          date?: string
          id?: string
          marked_by?: string | null
          status: string
          student_id: string
          updated_at?: string
        }
        Update: {
          course_id?: string
          created_at?: string
          date?: string
          id?: string
          marked_by?: string | null
          status?: string
          student_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "attendance_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "course"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_marked_by_fkey"
            columns: ["marked_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "student"
            referencedColumns: ["id"]
          }
        ]
      }
      course: {
        Row: {
          code: string
          created_at: string
          credits: number
          department: string | null
          enrolled: number
          id: string
          instructor: string | null
          max_students: number
          schedule: Json | null
          semester: string | null
          title: string
          updated_at: string
        }
        Insert: {
          code: string
          created_at?: string
          credits?: number
          department?: string | null
          enrolled?: number
          id?: string
          instructor?: string | null
          max_students?: number
          schedule?: Json | null
          semester?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          code?: string
          created_at?: string
          credits?: number
          department?: string | null
          enrolled?: number
          id?: string
          instructor?: string | null
          max_students?: number
          schedule?: Json | null
          semester?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      enrollment: {
        Row: {
          course_id: string
          created_at: string
          enrollment_date: string
          id: string
          status: string
          student_id: string
          updated_at: string
        }
        Insert: {
          course_id: string
          created_at?: string
          enrollment_date?: string
          id?: string
          status?: string
          student_id: string
          updated_at?: string
        }
        Update: {
          course_id?: string
          created_at?: string
          enrollment_date?: string
          id?: string
          status?: string
          student_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "enrollment_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "course"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "enrollment_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "student"
            referencedColumns: ["id"]
          }
        ]
      }
      fee: {
        Row: {
          amount: number
          created_at: string
          created_by: string | null
          description: string
          due_date: string
          id: string
          paid_date: string | null
          status: string
          student_id: string
          updated_at: string
        }
        Insert: {
          amount: number
          created_at?: string
          created_by?: string | null
          description: string
          due_date: string
          id?: string
          paid_date?: string | null
          status?: string
          student_id: string
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string | null
          description?: string
          due_date?: string
          id?: string
          paid_date?: string | null
          status?: string
          student_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fee_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fee_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "student"
            referencedColumns: ["id"]
          }
        ]
      }
      grade: {
        Row: {
          assignment_name: string
          course_id: string
          created_at: string
          created_by: string | null
          date: string
          grade: string
          id: string
          max_score: number
          score: number
          student_id: string
          type: string
          updated_at: string
        }
        Insert: {
          assignment_name: string
          course_id: string
          created_at?: string
          created_by?: string | null
          date?: string
          grade: string
          id?: string
          max_score: number
          score: number
          student_id: string
          type?: string
          updated_at?: string
        }
        Update: {
          assignment_name?: string
          course_id?: string
          created_at?: string
          created_by?: string | null
          date?: string
          grade?: string
          id?: string
          max_score?: number
          score?: number
          student_id?: string
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "grade_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "course"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "grade_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "grade_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "student"
            referencedColumns: ["id"]
          }
        ]
      }
      parent: {
        Row: {
          child_ids: Json
          created_at: string
          email: string
          id: string
          name: string
          phone: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          child_ids?: Json
          created_at?: string
          email: string
          id?: string
          name: string
          phone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          child_ids?: Json
          created_at?: string
          email?: string
          id?: string
          name?: string
          phone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "parent_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      student: {
        Row: {
          contact: string | null
          course: string | null
          created_at: string
          dob: string | null
          email: string
          id: string
          name: string
          roll_number: string | null
          semester: string | null
          total_attendance_percent: number
          updated_at: string
          user_id: string
        }
        Insert: {
          contact?: string | null
          course?: string | null
          created_at?: string
          dob?: string | null
          email: string
          id?: string
          name: string
          roll_number?: string | null
          semester?: string | null
          total_attendance_percent?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          contact?: string | null
          course?: string | null
          created_at?: string
          dob?: string | null
          email?: string
          id?: string
          name?: string
          roll_number?: string | null
          semester?: string | null
          total_attendance_percent?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      teacher: {
        Row: {
          courses: Json
          created_at: string
          department: string | null
          email: string
          employee_id: string | null
          id: string
          name: string
          updated_at: string
          user_id: string
        }
        Insert: {
          courses?: Json
          created_at?: string
          department?: string | null
          email: string
          employee_id?: string | null
          id?: string
          name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          courses?: Json
          created_at?: string
          department?: string | null
          email?: string
          employee_id?: string | null
          id?: string
          name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "teacher_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
    }
    Views: {
      view_attendance_detailed: {
        Row: {
          code: string | null
          course_id: string | null
          course_name: string | null
          created_at: string | null
          date: string | null
          id: string | null
          marked_by: string | null
          roll_number: string | null
          status: string | null
          student_id: string | null
          student_name: string | null
          title: string | null
          updated_at: string | null
        }
        Relationships: []
      }
      view_courses_detailed: {
        Row: {
          available_seats: number | null
          code: string | null
          created_at: string | null
          credits: number | null
          department: string | null
          enrolled: number | null
          id: string | null
          instructor: string | null
          max_students: number | null
          schedule: Json | null
          semester: string | null
          title: string | null
          updated_at: string | null
        }
        Relationships: []
      }
      view_fees_detailed: {
        Row: {
          amount: number | null
          created_at: string | null
          created_by: string | null
          description: string | null
          due_date: string | null
          id: string | null
          paid_date: string | null
          roll_number: string | null
          status: string | null
          student_id: string | null
          student_name: string | null
          updated_at: string | null
        }
        Relationships: []
      }
      view_grades_detailed: {
        Row: {
          assignment_name: string | null
          code: string | null
          course_id: string | null
          course_name: string | null
          created_at: string | null
          created_by: string | null
          date: string | null
          grade: string | null
          id: string | null
          max_score: number | null
          roll_number: string | null
          score: number | null
          student_id: string | null
          student_name: string | null
          type: string | null
          updated_at: string | null
        }
        Relationships: []
      }
      view_students_detailed: {
        Row: {
          calculated_attendance_percent: number | null
          contact: string | null
          course: string | null
          created_at: string | null
          dob: string | null
          email: string | null
          id: string | null
          name: string | null
          roll_number: string | null
          semester: string | null
          total_attendance_percent: number | null
          updated_at: string | null
          user_id: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      get_student_with_attendance: {
        Args: {
          student_uuid: string
        }
        Returns: {
          id: string
          name: string
          email: string
          roll_number: string
          course: string
          semester: string
          attendance_percentage: number
        }[]
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
