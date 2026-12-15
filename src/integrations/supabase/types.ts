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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      blocks: {
        Row: {
          block_order: number
          content: string | null
          created_at: string | null
          headings: Json | null
          id: string
          topic_id: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          block_order: number
          content?: string | null
          created_at?: string | null
          headings?: Json | null
          id: string
          topic_id: string
          type: string
          user_id: string
        }
        Update: {
          block_order?: number
          content?: string | null
          created_at?: string | null
          headings?: Json | null
          id?: string
          topic_id?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "blocks_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
        ]
      }
      chapters: {
        Row: {
          chapter_order: number
          created_at: string
          id: string
          name: string
          slug: string | null
          studied: boolean
          subject_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          chapter_order?: number
          created_at?: string
          id?: string
          name: string
          slug?: string | null
          studied?: boolean
          subject_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          chapter_order?: number
          created_at?: string
          id?: string
          name?: string
          slug?: string | null
          studied?: boolean
          subject_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_chapter_subject"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_conversations: {
        Row: {
          created_at: string
          id: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      chat_messages: {
        Row: {
          content: string
          conversation_id: string
          created_at: string
          id: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          conversation_id: string
          created_at?: string
          id?: string
          role: string
          user_id: string
        }
        Update: {
          content?: string
          conversation_id?: string
          created_at?: string
          id?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "chat_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      deleted_items: {
        Row: {
          blocks_data: Json | null
          chapters_data: Json | null
          deleted_at: string
          heading_nodes_data: Json | null
          id: string
          item_id: string
          item_name: string
          item_type: string
          mnemonics_data: Json | null
          presentations_data: Json | null
          subject_data: Json | null
          summaries_data: Json | null
          topic_data: Json | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          blocks_data?: Json | null
          chapters_data?: Json | null
          deleted_at?: string
          heading_nodes_data?: Json | null
          id?: string
          item_id: string
          item_name: string
          item_type: string
          mnemonics_data?: Json | null
          presentations_data?: Json | null
          subject_data?: Json | null
          summaries_data?: Json | null
          topic_data?: Json | null
          user_id: string
        }
        Update: {
          blocks_data?: Json | null
          chapters_data?: Json | null
          deleted_at?: string
          heading_nodes_data?: Json | null
          id?: string
          item_id?: string
          item_name?: string
          item_type?: string
          mnemonics_data?: Json | null
          presentations_data?: Json | null
          subject_data?: Json | null
          summaries_data?: Json | null
          topic_data?: Json | null
          user_id?: string
        }
        Relationships: []
      }
      heading_nodes: {
        Row: {
          created_at: string | null
          id: string
          node_order: number
          notes: string | null
          parent_id: string | null
          title: string
          topic_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id: string
          node_order: number
          notes?: string | null
          parent_id?: string | null
          title: string
          topic_id: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          node_order?: number
          notes?: string | null
          parent_id?: string | null
          title?: string
          topic_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "heading_nodes_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "heading_nodes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "heading_nodes_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
        ]
      }
      mnemonics: {
        Row: {
          content: string | null
          created_at: string | null
          id: string
          topic_id: string
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content?: string | null
          created_at?: string | null
          id?: string
          topic_id: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          content?: string | null
          created_at?: string | null
          id?: string
          topic_id?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mnemonics_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: true
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
        ]
      }
      presentations: {
        Row: {
          created_at: string
          file_path: string | null
          file_size: number | null
          id: string
          page_count: number | null
          presentation_order: number
          slug: string | null
          subject_id: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          file_path?: string | null
          file_size?: number | null
          id?: string
          page_count?: number | null
          presentation_order?: number
          slug?: string | null
          subject_id: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          file_path?: string | null
          file_size?: number | null
          id?: string
          page_count?: number | null
          presentation_order?: number
          slug?: string | null
          subject_id?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      subjects: {
        Row: {
          color: string
          created_at: string
          id: string
          name: string
          slug: string | null
          studied: boolean
          updated_at: string
          user_id: string
          year: number
        }
        ComputedFields: never
        Insert: {
          color?: string
          created_at?: string
          id?: string
          name: string
          slug?: string | null
          studied?: boolean
          updated_at?: string
          user_id: string
          year?: number
        }
        Update: {
          color?: string
          created_at?: string
          id?: string
          name?: string
          slug?: string | null
          studied?: boolean
          updated_at?: string
          user_id?: string
          year?: number
        }
        Relationships: []
      }
      summaries: {
        Row: {
          content: string | null
          created_at: string | null
          id: string
          topic_id: string
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content?: string | null
          created_at?: string | null
          id?: string
          topic_id: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          content?: string | null
          created_at?: string | null
          id?: string
          topic_id?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "summaries_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: true
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
        ]
      }
      topic_margin_notes: {
        Row: {
          anchor_text: string
          created_at: string
          deleted_at: string | null
          drawing_content: string
          height: number | null
          id: string
          page_tab: string
          pin_x: number | null
          pin_y: number | null
          text_content: string
          topic_id: string
          updated_at: string
          user_id: string
          width: number | null
          x: number
          y: number
        }
        ComputedFields: never
        Insert: {
          anchor_text?: string
          created_at?: string
          deleted_at?: string | null
          drawing_content?: string
          height?: number | null
          id?: string
          page_tab?: string
          pin_x?: number | null
          pin_y?: number | null
          text_content?: string
          topic_id: string
          updated_at?: string
          user_id: string
          width?: number | null
          x?: number
          y?: number
        }
        Update: {
          anchor_text?: string
          created_at?: string
          deleted_at?: string | null
          drawing_content?: string
          height?: number | null
          id?: string
          page_tab?: string
          pin_x?: number | null
          pin_y?: number | null
          text_content?: string
          topic_id?: string
          updated_at?: string
          user_id?: string
          width?: number | null
          x?: number
          y?: number
        }
        Relationships: []
      }
      topic_presentation_links: {
        Row: {
          created_at: string
          presentation_id: string
          topic_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          presentation_id: string
          topic_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          presentation_id?: string
          topic_id?: string
          user_id?: string
        }
        Relationships: []
      }
      topic_versions: {
        Row: {
          blocks: NonNullable<Json>
          created_at: string
          heading_nodes: NonNullable<Json>
          id: string
          mnemonic: string | null
          summary: string | null
          topic_id: string
          user_id: string
          word_count: number
        }
        ComputedFields: never
        Insert: {
          blocks?: NonNullable<Json>
          created_at?: string
          heading_nodes?: NonNullable<Json>
          id?: string
          mnemonic?: string | null
          summary?: string | null
          topic_id: string
          user_id: string
          word_count?: number
        }
        Update: {
          blocks?: NonNullable<Json>
          created_at?: string
          heading_nodes?: NonNullable<Json>
          id?: string
          mnemonic?: string | null
          summary?: string | null
          topic_id?: string
          user_id?: string
          word_count?: number
        }
        Relationships: []
      }
      topics: {
        Row: {
          chapter_id: string | null
          created_at: string | null
          id: string
          slug: string | null
          studied: boolean
          subject_id: string | null
          title: string
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          chapter_id?: string | null
          created_at?: string | null
          id?: string
          slug?: string | null
          studied?: boolean
          subject_id?: string | null
          title: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          chapter_id?: string | null
          created_at?: string | null
          id?: string
          slug?: string | null
          studied?: boolean
          subject_id?: string | null
          title?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_topic_chapter"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "chapters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "topics_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_edit_workspace: { Args: { _owner: string }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      html_word_count: { Args: { _html: string }; Returns: number }
      restore_deleted_item: {
        Args: { _deleted_id: string }
        Returns: undefined
      }
      restore_topic_version: {
        Args: { _version_id: string }
        Returns: undefined
      }
      save_topic: {
        Args: {
          _allow_empty?: boolean
          _blocks: Json
          _heading_nodes: Json
          _mnemonic: string
          _summary: string
          _topic_id: string
        }
        Returns: undefined
      }
      slugify: { Args: { input: string }; Returns: string }
      soft_delete_subject: { Args: { _subject_id: string }; Returns: undefined }
      soft_delete_topic: { Args: { _topic_id: string }; Returns: undefined }
    }
    Enums: {
      app_role: "admin" | "user"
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
      app_role: ["admin", "user"],
    },
  },
} as const
