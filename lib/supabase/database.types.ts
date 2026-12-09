// Tipe database Supabase.
// Ditulis sesuai migrasi supabase/migrations/20261210000000_init.sql dengan format
// yang sama seperti `supabase gen types`. Setelah proyek Supabase ditautkan,
// timpa file ini dengan: pnpm db:types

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
      profiles: {
        Row: {
          id: string
          full_name: string
          profession: string | null
          whatsapp: string | null
          bank_name: string | null
          bank_account_number: string | null
          bank_account_name: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          full_name?: string
          profession?: string | null
          whatsapp?: string | null
          bank_name?: string | null
          bank_account_number?: string | null
          bank_account_name?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          full_name?: string
          profession?: string | null
          whatsapp?: string | null
          bank_name?: string | null
          bank_account_number?: string | null
          bank_account_name?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
        ]
      }
      projects: {
        Row: {
          id: string
          freelancer_id: string
          code: string
          title: string
          client_name: string
          client_contact: string | null
          status: Database["public"]["Enums"]["project_status"]
          price: number
          deadline: string | null
          max_revisions: number
          extra_revision_fee: number
          client_token_hash: string | null
          client_token_created_at: string | null
          paid_at: string | null
          completed_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          freelancer_id: string
          code: string
          title: string
          client_name: string
          client_contact?: string | null
          status?: Database["public"]["Enums"]["project_status"]
          price: number
          deadline?: string | null
          max_revisions?: number
          extra_revision_fee?: number
          client_token_hash?: string | null
          client_token_created_at?: string | null
          paid_at?: string | null
          completed_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          freelancer_id?: string
          code?: string
          title?: string
          client_name?: string
          client_contact?: string | null
          status?: Database["public"]["Enums"]["project_status"]
          price?: number
          deadline?: string | null
          max_revisions?: number
          extra_revision_fee?: number
          client_token_hash?: string | null
          client_token_created_at?: string | null
          paid_at?: string | null
          completed_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "projects_freelancer_id_fkey"
            columns: ["freelancer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      contracts: {
        Row: {
          id: string
          project_id: string
          version: number
          terms: Json
          terms_hash: string
          status: string
          accepted_at: string | null
          accepted_name: string | null
          accepted_ip: string | null
          accepted_user_agent: string | null
          created_at: string
        }
        Insert: {
          id?: string
          project_id: string
          version?: number
          terms: Json
          terms_hash: string
          status?: string
          accepted_at?: string | null
          accepted_name?: string | null
          accepted_ip?: string | null
          accepted_user_agent?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          project_id?: string
          version?: number
          terms?: Json
          terms_hash?: string
          status?: string
          accepted_at?: string | null
          accepted_name?: string | null
          accepted_ip?: string | null
          accepted_user_agent?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contracts_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      deliverables: {
        Row: {
          id: string
          project_id: string
          version: number
          title: string | null
          original_path: string
          preview_path: string | null
          original_filename: string
          mime_type: string
          size_bytes: number
          status: string
          client_decision: string | null
          decided_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          project_id: string
          version: number
          title?: string | null
          original_path: string
          preview_path?: string | null
          original_filename: string
          mime_type: string
          size_bytes: number
          status?: string
          client_decision?: string | null
          decided_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          project_id?: string
          version?: number
          title?: string | null
          original_path?: string
          preview_path?: string | null
          original_filename?: string
          mime_type?: string
          size_bytes?: number
          status?: string
          client_decision?: string | null
          decided_at?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "deliverables_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      revision_requests: {
        Row: {
          id: string
          project_id: string
          deliverable_id: string
          round: number
          notes: string
          is_extra: boolean
          created_at: string
        }
        Insert: {
          id?: string
          project_id: string
          deliverable_id: string
          round: number
          notes: string
          is_extra?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          project_id?: string
          deliverable_id?: string
          round?: number
          notes?: string
          is_extra?: boolean
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "revision_requests_deliverable_id_fkey"
            columns: ["deliverable_id"]
            isOneToOne: true
            referencedRelation: "deliverables"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "revision_requests_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      revision_annotations: {
        Row: {
          id: string
          revision_request_id: string
          x_pct: number
          y_pct: number
          page: number
          note: string
          created_at: string
        }
        Insert: {
          id?: string
          revision_request_id: string
          x_pct: number
          y_pct: number
          page?: number
          note: string
          created_at?: string
        }
        Update: {
          id?: string
          revision_request_id?: string
          x_pct?: number
          y_pct?: number
          page?: number
          note?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "revision_annotations_revision_request_id_fkey"
            columns: ["revision_request_id"]
            isOneToOne: false
            referencedRelation: "revision_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          id: string
          project_id: string
          method: string
          amount: number
          status: string
          midtrans_order_id: string | null
          midtrans_transaction_status: string | null
          proof_path: string | null
          reject_reason: string | null
          confirmed_at: string | null
          raw_notification: Json | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          project_id: string
          method: string
          amount: number
          status?: string
          midtrans_order_id?: string | null
          midtrans_transaction_status?: string | null
          proof_path?: string | null
          reject_reason?: string | null
          confirmed_at?: string | null
          raw_notification?: Json | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          project_id?: string
          method?: string
          amount?: number
          status?: string
          midtrans_order_id?: string | null
          midtrans_transaction_status?: string | null
          proof_path?: string | null
          reject_reason?: string | null
          confirmed_at?: string | null
          raw_notification?: Json | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      project_events: {
        Row: {
          id: number
          project_id: string
          actor: string
          type: string
          meta: Json
          created_at: string
        }
        Insert: {
          id?: never
          project_id: string
          actor: string
          type: string
          meta?: Json
          created_at?: string
        }
        Update: {
          id?: never
          project_id?: string
          actor?: string
          type?: string
          meta?: Json
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_events_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      owns_project: { Args: { p_project_id: string }; Returns: boolean }
    }
    Enums: {
      project_status:
        | "draft"
        | "awaiting_agreement"
        | "active"
        | "awaiting_payment"
        | "paid"
        | "completed"
        | "cancelled"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type PublicSchema = Database["public"]

export type Tables<T extends keyof PublicSchema["Tables"]> =
  PublicSchema["Tables"][T]["Row"]
export type TablesInsert<T extends keyof PublicSchema["Tables"]> =
  PublicSchema["Tables"][T]["Insert"]
export type TablesUpdate<T extends keyof PublicSchema["Tables"]> =
  PublicSchema["Tables"][T]["Update"]
export type Enums<T extends keyof PublicSchema["Enums"]> = PublicSchema["Enums"][T]
