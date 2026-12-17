export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      campusos_admins: {
        Row: {
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          user_id?: string
        }
        Relationships: []
      }
      departments: {
        Row: {
          category: string
          description: string
          id: string
          name: string
          status: Database["public"]["Enums"]["feature_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category: string
          description: string
          id: string
          name: string
          status?: Database["public"]["Enums"]["feature_status"]
          updated_at?: string
        }
        Update: {
          category?: string
          description?: string
          id?: string
          name?: string
          status?: Database["public"]["Enums"]["feature_status"]
          updated_at?: string
        }
        Relationships: []
      }
      earn_submissions: {
        Row: {
          created_at: string
          id: string
          proof_url: string | null
          review_note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          reward_amount: number | null
          status: string
          submission_text: string
          task_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          proof_url?: string | null
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          reward_amount?: number | null
          status?: string
          submission_text: string
          task_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          proof_url?: string | null
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          reward_amount?: number | null
          status?: string
          submission_text?: string
          task_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "earn_submissions_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "earn_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      earn_tasks: {
        Row: {
          capacity: number | null
          category: string
          created_at: string
          created_by: string | null
          deadline: string | null
          description: string
          id: string
          reward_amount: number
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          capacity?: number | null
          category?: string
          created_at?: string
          created_by?: string | null
          deadline?: string | null
          description: string
          id?: string
          reward_amount: number
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          capacity?: number | null
          category?: string
          created_at?: string
          created_by?: string | null
          deadline?: string | null
          description?: string
          id?: string
          reward_amount?: number
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      earn_wallet_ledger: {
        Row: {
          amount: number
          created_at: string
          currency: string
          description: string
          entry_type: string
          id: string
          idempotency_key: string
          reference_id: string
          reference_type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          currency?: string
          description: string
          entry_type: string
          id?: string
          idempotency_key: string
          reference_id: string
          reference_type: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          currency?: string
          description?: string
          entry_type?: string
          id?: string
          idempotency_key?: string
          reference_id?: string
          reference_type?: string
          user_id?: string
        }
        Relationships: []
      }
      earn_withdrawals: {
        Row: {
          account_name: string
          account_number: string
          admin_note: string | null
          amount: number
          bank_name: string
          created_at: string
          fee: number
          id: string
          net_amount: number | null
          processed_at: string | null
          processed_by: string | null
          status: string
          transaction_reference: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_name?: string
          account_number?: string
          admin_note?: string | null
          amount: number
          bank_name?: string
          created_at?: string
          fee?: number
          id?: string
          net_amount?: never
          processed_at?: string | null
          processed_by?: string | null
          status?: string
          transaction_reference: string
          user_id: string
        }
        Update: {
          account_name?: string
          account_number?: string
          admin_note?: string | null
          amount?: number
          bank_name?: string
          created_at?: string
          fee?: number
          id?: string
          net_amount?: never
          processed_at?: string | null
          processed_by?: string | null
          status?: string
          transaction_reference?: string
          user_id?: string
        }
        Relationships: []
      }
      feature_waitlist: {
        Row: {
          created_at: string
          department_id: string
          email: string | null
          id: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          department_id: string
          email?: string | null
          id?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          department_id?: string
          email?: string | null
          id?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "feature_waitlist_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
        ]
      }
      opportunities: {
        Row: {
          application_url: string | null
          created_at: string
          created_by: string | null
          deadline: string | null
          description: string
          eligibility: string
          id: string
          location: string
          opportunity_type: string
          organization: string
          source_url: string
          status: string
          summary: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          application_url?: string | null
          created_at?: string
          created_by?: string | null
          deadline?: string | null
          description?: string
          eligibility?: string
          id?: string
          location?: string
          opportunity_type: string
          organization: string
          source_url: string
          status?: string
          summary: string
          title: string
          updated_at?: string
        }
        Update: {
          application_url?: string | null
          created_at?: string
          created_by?: string | null
          deadline?: string | null
          description?: string
          eligibility?: string
          id?: string
          location?: string
          opportunity_type?: string
          organization?: string
          source_url?: string
          status?: string
          summary?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      opportunity_tracking: {
        Row: {
          created_at: string
          id: string
          notes: string
          opportunity_id: string
          tracking_status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          notes?: string
          opportunity_id: string
          tracking_status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          notes?: string
          opportunity_id?: string
          tracking_status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "opportunity_tracking_opportunity_id_fkey"
            columns: ["opportunity_id"]
            isOneToOne: false
            referencedRelation: "opportunities"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          department: string | null
          display_name: string
          education_edition: Database["public"]["Enums"]["education_edition"]
          id: string
          institution: string | null
          study_level: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          department?: string | null
          display_name: string
          education_edition: Database["public"]["Enums"]["education_edition"]
          id: string
          institution?: string | null
          study_level?: string | null
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          department?: string | null
          display_name?: string
          education_edition?: Database["public"]["Enums"]["education_edition"]
          id?: string
          institution?: string | null
          study_level?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      student_tasks: {
        Row: {
          completed_at: string | null
          created_at: string
          due_at: string | null
          id: string
          notes: string | null
          priority: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          due_at?: string | null
          id?: string
          notes?: string | null
          priority?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          due_at?: string | null
          id?: string
          notes?: string | null
          priority?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      student_transactions: {
        Row: {
          amount: number
          category: string
          created_at: string
          currency: string
          description: string | null
          id: string
          transaction_date: string
          transaction_type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          category: string
          created_at?: string
          currency?: string
          description?: string | null
          id?: string
          transaction_date?: string
          transaction_type: string
          user_id: string
        }
        Update: {
          amount?: number
          category?: string
          created_at?: string
          currency?: string
          description?: string | null
          id?: string
          transaction_date?: string
          transaction_type?: string
          user_id?: string
        }
        Relationships: []
      }
      study_flashcards: {
        Row: {
          answer: string
          course_code: string | null
          created_at: string
          id: string
          question: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          answer: string
          course_code?: string | null
          created_at?: string
          id?: string
          question: string
          updated_at?: string
          user_id: string
        }
        Update: {
          answer?: string
          course_code?: string | null
          created_at?: string
          id?: string
          question?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      study_notes: {
        Row: {
          content: string
          course_code: string | null
          created_at: string
          id: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content?: string
          course_code?: string | null
          created_at?: string
          id?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          content?: string
          course_code?: string | null
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      timetable_events: {
        Row: {
          course_code: string | null
          created_at: string
          ends_at: string
          id: string
          location: string | null
          starts_at: string
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          course_code?: string | null
          created_at?: string
          ends_at: string
          id?: string
          location?: string | null
          starts_at: string
          title: string
          user_id: string
        }
        Update: {
          course_code?: string | null
          created_at?: string
          ends_at?: string
          id?: string
          location?: string | null
          starts_at?: string
          title?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      earn_admin_update_withdrawal: {
        Args: { p_note?: string; p_status: string; p_withdrawal_id: string }
        Returns: undefined
      }
      earn_cancel_withdrawal: {
        Args: { p_withdrawal_id: string }
        Returns: undefined
      }
      earn_request_withdrawal: {
        Args: {
          p_account_name: string
          p_account_number: string
          p_amount: number
          p_bank_name: string
        }
        Returns: string
      }
      earn_review_submission: {
        Args: { p_decision: string; p_note?: string; p_submission_id: string }
        Returns: undefined
      }
    }
    Enums: {
      education_edition:
        | "junior"
        | "polytechnic"
        | "university"
        | "college"
        | "graduate"
      feature_status: "available" | "in_development" | "coming_soon" | "pilot"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      education_edition: [
        "junior",
        "polytechnic",
        "university",
        "college",
        "graduate",
      ],
      feature_status: ["available", "in_development", "coming_soon", "pilot"],
    },
  },
} as const
