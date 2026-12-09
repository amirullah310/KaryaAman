export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1";
  };
  public: {
    Tables: {
      contracts: {
        Row: {
          accepted_at: string | null;
          accepted_ip: string | null;
          accepted_name: string | null;
          accepted_user_agent: string | null;
          created_at: string;
          id: string;
          project_id: string;
          status: string;
          terms: NonNullable<Json>;
          terms_hash: string;
          version: number;
        };
        ComputedFields: never;
        Insert: {
          accepted_at?: string | null;
          accepted_ip?: string | null;
          accepted_name?: string | null;
          accepted_user_agent?: string | null;
          created_at?: string;
          id?: string;
          project_id: string;
          status?: string;
          terms: NonNullable<Json>;
          terms_hash: string;
          version?: number;
        };
        Update: {
          accepted_at?: string | null;
          accepted_ip?: string | null;
          accepted_name?: string | null;
          accepted_user_agent?: string | null;
          created_at?: string;
          id?: string;
          project_id?: string;
          status?: string;
          terms?: NonNullable<Json>;
          terms_hash?: string;
          version?: number;
        };
        Relationships: [
          {
            foreignKeyName: "contracts_project_id_fkey";
            columns: ["project_id"];
            isOneToOne: false;
            referencedRelation: "projects";
            referencedColumns: ["id"];
          },
        ];
      };
      deliverables: {
        Row: {
          client_decision: string | null;
          created_at: string;
          decided_at: string | null;
          id: string;
          mime_type: string;
          original_filename: string;
          original_path: string;
          preview_path: string | null;
          project_id: string;
          size_bytes: number;
          status: string;
          title: string | null;
          version: number;
        };
        ComputedFields: never;
        Insert: {
          client_decision?: string | null;
          created_at?: string;
          decided_at?: string | null;
          id?: string;
          mime_type: string;
          original_filename: string;
          original_path: string;
          preview_path?: string | null;
          project_id: string;
          size_bytes: number;
          status?: string;
          title?: string | null;
          version: number;
        };
        Update: {
          client_decision?: string | null;
          created_at?: string;
          decided_at?: string | null;
          id?: string;
          mime_type?: string;
          original_filename?: string;
          original_path?: string;
          preview_path?: string | null;
          project_id?: string;
          size_bytes?: number;
          status?: string;
          title?: string | null;
          version?: number;
        };
        Relationships: [
          {
            foreignKeyName: "deliverables_project_id_fkey";
            columns: ["project_id"];
            isOneToOne: false;
            referencedRelation: "projects";
            referencedColumns: ["id"];
          },
        ];
      };
      payments: {
        Row: {
          amount: number;
          confirmed_at: string | null;
          created_at: string;
          id: string;
          method: string;
          midtrans_order_id: string | null;
          midtrans_transaction_status: string | null;
          project_id: string;
          proof_path: string | null;
          raw_notification: Json | null;
          reject_reason: string | null;
          status: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          amount: number;
          confirmed_at?: string | null;
          created_at?: string;
          id?: string;
          method: string;
          midtrans_order_id?: string | null;
          midtrans_transaction_status?: string | null;
          project_id: string;
          proof_path?: string | null;
          raw_notification?: Json | null;
          reject_reason?: string | null;
          status?: string;
          updated_at?: string;
        };
        Update: {
          amount?: number;
          confirmed_at?: string | null;
          created_at?: string;
          id?: string;
          method?: string;
          midtrans_order_id?: string | null;
          midtrans_transaction_status?: string | null;
          project_id?: string;
          proof_path?: string | null;
          raw_notification?: Json | null;
          reject_reason?: string | null;
          status?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "payments_project_id_fkey";
            columns: ["project_id"];
            isOneToOne: false;
            referencedRelation: "projects";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          bank_account_name: string | null;
          bank_account_number: string | null;
          bank_name: string | null;
          created_at: string;
          full_name: string;
          id: string;
          profession: string | null;
          updated_at: string;
          whatsapp: string | null;
        };
        ComputedFields: never;
        Insert: {
          bank_account_name?: string | null;
          bank_account_number?: string | null;
          bank_name?: string | null;
          created_at?: string;
          full_name?: string;
          id: string;
          profession?: string | null;
          updated_at?: string;
          whatsapp?: string | null;
        };
        Update: {
          bank_account_name?: string | null;
          bank_account_number?: string | null;
          bank_name?: string | null;
          created_at?: string;
          full_name?: string;
          id?: string;
          profession?: string | null;
          updated_at?: string;
          whatsapp?: string | null;
        };
        Relationships: [];
      };
      project_events: {
        Row: {
          actor: string;
          created_at: string;
          id: number;
          meta: NonNullable<Json>;
          project_id: string;
          type: string;
        };
        ComputedFields: never;
        Insert: {
          actor: string;
          created_at?: string;
          id?: never;
          meta?: NonNullable<Json>;
          project_id: string;
          type: string;
        };
        Update: {
          actor?: string;
          created_at?: string;
          id?: never;
          meta?: NonNullable<Json>;
          project_id?: string;
          type?: string;
        };
        Relationships: [
          {
            foreignKeyName: "project_events_project_id_fkey";
            columns: ["project_id"];
            isOneToOne: false;
            referencedRelation: "projects";
            referencedColumns: ["id"];
          },
        ];
      };
      projects: {
        Row: {
          client_contact: string | null;
          client_name: string;
          client_token_created_at: string | null;
          client_token_hash: string | null;
          code: string;
          completed_at: string | null;
          created_at: string;
          deadline: string | null;
          extra_revision_fee: number;
          freelancer_id: string;
          id: string;
          max_revisions: number;
          paid_at: string | null;
          price: number;
          status: Database["public"]["Enums"]["project_status"];
          title: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          client_contact?: string | null;
          client_name: string;
          client_token_created_at?: string | null;
          client_token_hash?: string | null;
          code: string;
          completed_at?: string | null;
          created_at?: string;
          deadline?: string | null;
          extra_revision_fee?: number;
          freelancer_id: string;
          id?: string;
          max_revisions?: number;
          paid_at?: string | null;
          price: number;
          status?: Database["public"]["Enums"]["project_status"];
          title: string;
          updated_at?: string;
        };
        Update: {
          client_contact?: string | null;
          client_name?: string;
          client_token_created_at?: string | null;
          client_token_hash?: string | null;
          code?: string;
          completed_at?: string | null;
          created_at?: string;
          deadline?: string | null;
          extra_revision_fee?: number;
          freelancer_id?: string;
          id?: string;
          max_revisions?: number;
          paid_at?: string | null;
          price?: number;
          status?: Database["public"]["Enums"]["project_status"];
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "projects_freelancer_id_fkey";
            columns: ["freelancer_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      revision_annotations: {
        Row: {
          created_at: string;
          id: string;
          note: string;
          page: number;
          revision_request_id: string;
          x_pct: number;
          y_pct: number;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          note: string;
          page?: number;
          revision_request_id: string;
          x_pct: number;
          y_pct: number;
        };
        Update: {
          created_at?: string;
          id?: string;
          note?: string;
          page?: number;
          revision_request_id?: string;
          x_pct?: number;
          y_pct?: number;
        };
        Relationships: [
          {
            foreignKeyName: "revision_annotations_revision_request_id_fkey";
            columns: ["revision_request_id"];
            isOneToOne: false;
            referencedRelation: "revision_requests";
            referencedColumns: ["id"];
          },
        ];
      };
      revision_requests: {
        Row: {
          created_at: string;
          deliverable_id: string;
          id: string;
          is_extra: boolean;
          notes: string;
          project_id: string;
          round: number;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          deliverable_id: string;
          id?: string;
          is_extra?: boolean;
          notes: string;
          project_id: string;
          round: number;
        };
        Update: {
          created_at?: string;
          deliverable_id?: string;
          id?: string;
          is_extra?: boolean;
          notes?: string;
          project_id?: string;
          round?: number;
        };
        Relationships: [
          {
            foreignKeyName: "revision_requests_deliverable_id_fkey";
            columns: ["deliverable_id"];
            isOneToOne: true;
            referencedRelation: "deliverables";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "revision_requests_project_id_fkey";
            columns: ["project_id"];
            isOneToOne: false;
            referencedRelation: "projects";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      accept_contract: {
        Args: {
          p_contract_id: string;
          p_ip: string;
          p_name: string;
          p_project_id: string;
          p_terms_hash: string;
          p_user_agent: string;
        };
        Returns: boolean;
      };
      owns_project: { Args: { p_project_id: string }; Returns: boolean };
      send_contract: {
        Args: {
          p_freelancer_id: string;
          p_project_id: string;
          p_terms: Json;
          p_terms_hash: string;
          p_token_hash: string;
        };
        Returns: {
          contract_id: string;
          contract_version: number;
        }[];
      };
    };
    Enums: {
      project_status:
        | "draft"
        | "awaiting_agreement"
        | "active"
        | "awaiting_payment"
        | "paid"
        | "completed"
        | "cancelled";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof Database,
  "public"
>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      project_status: [
        "draft",
        "awaiting_agreement",
        "active",
        "awaiting_payment",
        "paid",
        "completed",
        "cancelled",
      ],
    },
  },
} as const;
