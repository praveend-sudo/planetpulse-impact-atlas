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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      activity_data: {
        Row: {
          activity: string
          branch_id: string | null
          created_at: string
          data_value_id: string | null
          emission_factor_id: string | null
          id: string
          org_id: string
          period_id: string
          quantity: number
          scope: Database["public"]["Enums"]["emission_scope"]
          unit: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          activity: string
          branch_id?: string | null
          created_at?: string
          data_value_id?: string | null
          emission_factor_id?: string | null
          id?: string
          org_id: string
          period_id: string
          quantity: number
          scope: Database["public"]["Enums"]["emission_scope"]
          unit: string
          updated_at?: string
        }
        Update: {
          activity?: string
          branch_id?: string | null
          created_at?: string
          data_value_id?: string | null
          emission_factor_id?: string | null
          id?: string
          org_id?: string
          period_id?: string
          quantity?: number
          scope?: Database["public"]["Enums"]["emission_scope"]
          unit?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "activity_data_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activity_data_data_value_id_fkey"
            columns: ["data_value_id"]
            isOneToOne: false
            referencedRelation: "data_values"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activity_data_emission_factor_id_fkey"
            columns: ["emission_factor_id"]
            isOneToOne: false
            referencedRelation: "emission_factors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activity_data_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activity_data_period_id_fkey"
            columns: ["period_id"]
            isOneToOne: false
            referencedRelation: "reporting_periods"
            referencedColumns: ["id"]
          },
        ]
      }
      alerts: {
        Row: {
          channel: string
          created_at: string
          id: string
          link: string | null
          message: string
          org_id: string
          read_at: string | null
          recipient_id: string | null
          task_id: string | null
          type: Database["public"]["Enums"]["alert_type"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          channel?: string
          created_at?: string
          id?: string
          link?: string | null
          message: string
          org_id: string
          read_at?: string | null
          recipient_id?: string | null
          task_id?: string | null
          type: Database["public"]["Enums"]["alert_type"]
          updated_at?: string
        }
        Update: {
          channel?: string
          created_at?: string
          id?: string
          link?: string | null
          message?: string
          org_id?: string
          read_at?: string | null
          recipient_id?: string | null
          task_id?: string | null
          type?: Database["public"]["Enums"]["alert_type"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "alerts_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "alerts_recipient_id_fkey"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "alerts_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "data_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_log: {
        Row: {
          action: string
          actor_id: string | null
          after: Json | null
          at: string
          before: Json | null
          created_at: string
          entity: string
          entity_id: string | null
          id: string
          org_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          after?: Json | null
          at?: string
          before?: Json | null
          created_at?: string
          entity: string
          entity_id?: string | null
          id?: string
          org_id?: string | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          after?: Json | null
          at?: string
          before?: Json | null
          created_at?: string
          entity?: string
          entity_id?: string | null
          id?: string
          org_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_log_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "audit_log_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
        ]
      }
      borrower_questionnaires: {
        Row: {
          created_at: string
          id: string
          loan_id: string
          responded_at: string | null
          responses: NonNullable<Json>
          sent_at: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          loan_id: string
          responded_at?: string | null
          responses?: NonNullable<Json>
          sent_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          loan_id?: string
          responded_at?: string | null
          responses?: NonNullable<Json>
          sent_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "borrower_questionnaires_loan_id_fkey"
            columns: ["loan_id"]
            isOneToOne: false
            referencedRelation: "loans"
            referencedColumns: ["id"]
          },
        ]
      }
      branches: {
        Row: {
          city: string | null
          code: string
          created_at: string
          id: string
          name: string
          org_id: string
          region_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          code: string
          created_at?: string
          id?: string
          name: string
          org_id: string
          region_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          city?: string | null
          code?: string
          created_at?: string
          id?: string
          name?: string
          org_id?: string
          region_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "branches_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "branches_region_id_fkey"
            columns: ["region_id"]
            isOneToOne: false
            referencedRelation: "regions"
            referencedColumns: ["id"]
          },
        ]
      }
      calendar_events: {
        Row: {
          created_at: string
          created_by: string | null
          end_date: string | null
          id: string
          org_id: string
          period_id: string | null
          report_id: string | null
          segment_id: string | null
          start_date: string
          status: string
          title: string
          type: Database["public"]["Enums"]["event_type"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          end_date?: string | null
          id?: string
          org_id: string
          period_id?: string | null
          report_id?: string | null
          segment_id?: string | null
          start_date: string
          status?: string
          title: string
          type: Database["public"]["Enums"]["event_type"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          end_date?: string | null
          id?: string
          org_id?: string
          period_id?: string | null
          report_id?: string | null
          segment_id?: string | null
          start_date?: string
          status?: string
          title?: string
          type?: Database["public"]["Enums"]["event_type"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "calendar_events_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendar_events_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendar_events_period_id_fkey"
            columns: ["period_id"]
            isOneToOne: false
            referencedRelation: "reporting_periods"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendar_events_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "reports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendar_events_segment_id_fkey"
            columns: ["segment_id"]
            isOneToOne: false
            referencedRelation: "segments"
            referencedColumns: ["id"]
          },
        ]
      }
      calendar_templates: {
        Row: {
          created_at: string
          id: string
          milestones: NonNullable<Json>
          name: string
          org_id: string
          recurrence: Database["public"]["Enums"]["recurrence"]
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          milestones?: NonNullable<Json>
          name: string
          org_id: string
          recurrence: Database["public"]["Enums"]["recurrence"]
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          milestones?: NonNullable<Json>
          name?: string
          org_id?: string
          recurrence?: Database["public"]["Enums"]["recurrence"]
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "calendar_templates_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
        ]
      }
      connector_mappings: {
        Row: {
          connector_id: string
          created_at: string
          id: string
          kpi_id: string
          source_field: string
          transform: string | null
          unit: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          connector_id: string
          created_at?: string
          id?: string
          kpi_id: string
          source_field: string
          transform?: string | null
          unit?: string | null
          updated_at?: string
        }
        Update: {
          connector_id?: string
          created_at?: string
          id?: string
          kpi_id?: string
          source_field?: string
          transform?: string | null
          unit?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "connector_mappings_connector_id_fkey"
            columns: ["connector_id"]
            isOneToOne: false
            referencedRelation: "connectors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "connector_mappings_kpi_id_fkey"
            columns: ["kpi_id"]
            isOneToOne: false
            referencedRelation: "kpis"
            referencedColumns: ["id"]
          },
        ]
      }
      connectors: {
        Row: {
          api_key_hash: string | null
          created_at: string
          id: string
          last_sync_at: string | null
          method: Database["public"]["Enums"]["connector_method"]
          name: string
          org_id: string
          schedule_cron: string | null
          status: string
          system_type: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          api_key_hash?: string | null
          created_at?: string
          id?: string
          last_sync_at?: string | null
          method: Database["public"]["Enums"]["connector_method"]
          name: string
          org_id: string
          schedule_cron?: string | null
          status?: string
          system_type?: string | null
          updated_at?: string
        }
        Update: {
          api_key_hash?: string | null
          created_at?: string
          id?: string
          last_sync_at?: string | null
          method?: Database["public"]["Enums"]["connector_method"]
          name?: string
          org_id?: string
          schedule_cron?: string | null
          status?: string
          system_type?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "connectors_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
        ]
      }
      data_tasks: {
        Row: {
          branch_id: string | null
          calendar_event_id: string | null
          checker_id: string | null
          created_at: string
          department_id: string | null
          due_date: string
          escalation_level: number
          evidence_requested: boolean
          id: string
          kpi_id: string
          org_id: string
          owner_id: string | null
          period_id: string
          ref: string
          segment_id: string
          status: Database["public"]["Enums"]["task_status"]
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          branch_id?: string | null
          calendar_event_id?: string | null
          checker_id?: string | null
          created_at?: string
          department_id?: string | null
          due_date: string
          escalation_level?: number
          evidence_requested?: boolean
          id?: string
          kpi_id: string
          org_id: string
          owner_id?: string | null
          period_id: string
          ref?: string
          segment_id: string
          status?: Database["public"]["Enums"]["task_status"]
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          branch_id?: string | null
          calendar_event_id?: string | null
          checker_id?: string | null
          created_at?: string
          department_id?: string | null
          due_date?: string
          escalation_level?: number
          evidence_requested?: boolean
          id?: string
          kpi_id?: string
          org_id?: string
          owner_id?: string | null
          period_id?: string
          ref?: string
          segment_id?: string
          status?: Database["public"]["Enums"]["task_status"]
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "data_tasks_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "data_tasks_calendar_event_id_fkey"
            columns: ["calendar_event_id"]
            isOneToOne: false
            referencedRelation: "calendar_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "data_tasks_calendar_event_id_fkey"
            columns: ["calendar_event_id"]
            isOneToOne: false
            referencedRelation: "v_upcoming_milestones"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "data_tasks_checker_id_fkey"
            columns: ["checker_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "data_tasks_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "data_tasks_kpi_id_fkey"
            columns: ["kpi_id"]
            isOneToOne: false
            referencedRelation: "kpis"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "data_tasks_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "data_tasks_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "data_tasks_period_id_fkey"
            columns: ["period_id"]
            isOneToOne: false
            referencedRelation: "reporting_periods"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "data_tasks_segment_id_fkey"
            columns: ["segment_id"]
            isOneToOne: false
            referencedRelation: "segments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "data_tasks_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      data_values: {
        Row: {
          ai_confidence: number | null
          approved_at: string | null
          approved_by: string | null
          branch_approved_at: string | null
          branch_approved_by: string | null
          created_at: string
          entered_at: string
          entered_by: string | null
          evidence_file_id: string | null
          id: string
          rejection_reason: string | null
          source: Database["public"]["Enums"]["value_source"]
          task_id: string
          unit: string | null
          updated_at: string
          updated_by: string | null
          value: number | null
          version: number
        }
        ComputedFields: never
        Insert: {
          ai_confidence?: number | null
          approved_at?: string | null
          approved_by?: string | null
          branch_approved_at?: string | null
          branch_approved_by?: string | null
          created_at?: string
          entered_at?: string
          entered_by?: string | null
          evidence_file_id?: string | null
          id?: string
          rejection_reason?: string | null
          source?: Database["public"]["Enums"]["value_source"]
          task_id: string
          unit?: string | null
          updated_at?: string
          updated_by?: string | null
          value?: number | null
          version?: number
        }
        Update: {
          ai_confidence?: number | null
          approved_at?: string | null
          approved_by?: string | null
          branch_approved_at?: string | null
          branch_approved_by?: string | null
          created_at?: string
          entered_at?: string
          entered_by?: string | null
          evidence_file_id?: string | null
          id?: string
          rejection_reason?: string | null
          source?: Database["public"]["Enums"]["value_source"]
          task_id?: string
          unit?: string | null
          updated_at?: string
          updated_by?: string | null
          value?: number | null
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "data_values_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "data_values_branch_approved_by_fkey"
            columns: ["branch_approved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "data_values_entered_by_fkey"
            columns: ["entered_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "data_values_evidence_file_id_fkey"
            columns: ["evidence_file_id"]
            isOneToOne: false
            referencedRelation: "evidence_files"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "data_values_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "data_tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "data_values_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      departments: {
        Row: {
          created_at: string
          id: string
          name: string
          org_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          org_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          org_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "departments_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
        ]
      }
      emission_factors: {
        Row: {
          activity: string
          created_at: string
          factor_kgco2e_per_unit: number
          id: string
          scope: Database["public"]["Enums"]["emission_scope"]
          source: string | null
          status: string
          unit: string
          updated_at: string
          year: number | null
        }
        ComputedFields: never
        Insert: {
          activity: string
          created_at?: string
          factor_kgco2e_per_unit: number
          id?: string
          scope: Database["public"]["Enums"]["emission_scope"]
          source?: string | null
          status?: string
          unit: string
          updated_at?: string
          year?: number | null
        }
        Update: {
          activity?: string
          created_at?: string
          factor_kgco2e_per_unit?: number
          id?: string
          scope?: Database["public"]["Enums"]["emission_scope"]
          source?: string | null
          status?: string
          unit?: string
          updated_at?: string
          year?: number | null
        }
        Relationships: []
      }
      es_exclusions: {
        Row: {
          created_at: string
          id: string
          name: string
          org_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          org_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          org_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "es_exclusions_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
        ]
      }
      es_screenings: {
        Row: {
          answers: NonNullable<Json>
          created_at: string
          exclusion_hit: boolean
          id: string
          loan_id: string
          risk_category: Database["public"]["Enums"]["risk_category"]
          screened_at: string
          screened_by: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          answers?: NonNullable<Json>
          created_at?: string
          exclusion_hit?: boolean
          id?: string
          loan_id: string
          risk_category: Database["public"]["Enums"]["risk_category"]
          screened_at?: string
          screened_by?: string | null
          updated_at?: string
        }
        Update: {
          answers?: NonNullable<Json>
          created_at?: string
          exclusion_hit?: boolean
          id?: string
          loan_id?: string
          risk_category?: Database["public"]["Enums"]["risk_category"]
          screened_at?: string
          screened_by?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "es_screenings_loan_id_fkey"
            columns: ["loan_id"]
            isOneToOne: false
            referencedRelation: "loans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "es_screenings_screened_by_fkey"
            columns: ["screened_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      escalation_rules: {
        Row: {
          channel: string
          created_at: string
          days_after_due: number
          id: string
          level: number
          org_id: string
          recipient_role: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          channel: string
          created_at?: string
          days_after_due: number
          id?: string
          level: number
          org_id: string
          recipient_role: string
          updated_at?: string
        }
        Update: {
          channel?: string
          created_at?: string
          days_after_due?: number
          id?: string
          level?: number
          org_id?: string
          recipient_role?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "escalation_rules_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
        ]
      }
      esg_scores: {
        Row: {
          created_at: string
          id: string
          label: string | null
          note: string | null
          org_id: string
          period_id: string
          pillar: Database["public"]["Enums"]["pillar"] | null
          score: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          label?: string | null
          note?: string | null
          org_id: string
          period_id: string
          pillar?: Database["public"]["Enums"]["pillar"] | null
          score: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          label?: string | null
          note?: string | null
          org_id?: string
          period_id?: string
          pillar?: Database["public"]["Enums"]["pillar"] | null
          score?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "esg_scores_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "esg_scores_period_id_fkey"
            columns: ["period_id"]
            isOneToOne: false
            referencedRelation: "reporting_periods"
            referencedColumns: ["id"]
          },
        ]
      }
      evidence_files: {
        Row: {
          created_at: string
          file_name: string
          id: string
          mime_type: string | null
          org_id: string
          storage_path: string
          updated_at: string
          uploaded_at: string
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          file_name: string
          id?: string
          mime_type?: string | null
          org_id: string
          storage_path: string
          updated_at?: string
          uploaded_at?: string
          uploaded_by?: string | null
        }
        Update: {
          created_at?: string
          file_name?: string
          id?: string
          mime_type?: string | null
          org_id?: string
          storage_path?: string
          updated_at?: string
          uploaded_at?: string
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "evidence_files_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "evidence_files_uploaded_by_fkey"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      extraction_fields: {
        Row: {
          accepted: boolean
          confidence: number | null
          corrected_value: string | null
          created_at: string
          field_name: string
          id: string
          job_id: string
          updated_at: string
          value_numeric: number | null
          value_text: string | null
        }
        ComputedFields: never
        Insert: {
          accepted?: boolean
          confidence?: number | null
          corrected_value?: string | null
          created_at?: string
          field_name: string
          id?: string
          job_id: string
          updated_at?: string
          value_numeric?: number | null
          value_text?: string | null
        }
        Update: {
          accepted?: boolean
          confidence?: number | null
          corrected_value?: string | null
          created_at?: string
          field_name?: string
          id?: string
          job_id?: string
          updated_at?: string
          value_numeric?: number | null
          value_text?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "extraction_fields_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "extraction_jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      extraction_jobs: {
        Row: {
          created_at: string
          created_by: string | null
          evidence_file_id: string | null
          id: string
          raw_json: Json | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          evidence_file_id?: string | null
          id?: string
          raw_json?: Json | null
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          evidence_file_id?: string | null
          id?: string
          raw_json?: Json | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "extraction_jobs_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "extraction_jobs_evidence_file_id_fkey"
            columns: ["evidence_file_id"]
            isOneToOne: false
            referencedRelation: "evidence_files"
            referencedColumns: ["id"]
          },
        ]
      }
      frameworks: {
        Row: {
          code: string
          created_at: string
          description: string | null
          id: string
          name: string
          updated_at: string
          version: string | null
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          description?: string | null
          id?: string
          name: string
          updated_at?: string
          version?: string | null
        }
        Update: {
          code?: string
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          updated_at?: string
          version?: string | null
        }
        Relationships: []
      }
      kpi_framework_map: {
        Row: {
          created_at: string
          framework_id: string
          kpi_id: string
          reference: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          framework_id: string
          kpi_id: string
          reference: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          framework_id?: string
          kpi_id?: string
          reference?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "kpi_framework_map_framework_id_fkey"
            columns: ["framework_id"]
            isOneToOne: false
            referencedRelation: "frameworks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kpi_framework_map_kpi_id_fkey"
            columns: ["kpi_id"]
            isOneToOne: false
            referencedRelation: "kpis"
            referencedColumns: ["id"]
          },
        ]
      }
      kpis: {
        Row: {
          calc_type: Database["public"]["Enums"]["calc_type"]
          code: string
          created_at: string
          formula: string | null
          frequency: Database["public"]["Enums"]["kpi_frequency"]
          guidance_example: string | null
          guidance_where: string | null
          guidance_why: string | null
          higher_is_better: boolean | null
          id: string
          max_value: number | null
          min_value: number | null
          name: string
          org_id: string
          owner_role: Database["public"]["Enums"]["app_role"]
          pillar: Database["public"]["Enums"]["pillar"]
          scope: Database["public"]["Enums"]["emission_scope"] | null
          status: string
          unit: string
          updated_at: string
          variance_threshold_pct: number
        }
        ComputedFields: never
        Insert: {
          calc_type?: Database["public"]["Enums"]["calc_type"]
          code: string
          created_at?: string
          formula?: string | null
          frequency: Database["public"]["Enums"]["kpi_frequency"]
          guidance_example?: string | null
          guidance_where?: string | null
          guidance_why?: string | null
          higher_is_better?: boolean | null
          id?: string
          max_value?: number | null
          min_value?: number | null
          name: string
          org_id: string
          owner_role?: Database["public"]["Enums"]["app_role"]
          pillar: Database["public"]["Enums"]["pillar"]
          scope?: Database["public"]["Enums"]["emission_scope"] | null
          status?: string
          unit: string
          updated_at?: string
          variance_threshold_pct?: number
        }
        Update: {
          calc_type?: Database["public"]["Enums"]["calc_type"]
          code?: string
          created_at?: string
          formula?: string | null
          frequency?: Database["public"]["Enums"]["kpi_frequency"]
          guidance_example?: string | null
          guidance_where?: string | null
          guidance_why?: string | null
          higher_is_better?: boolean | null
          id?: string
          max_value?: number | null
          min_value?: number | null
          name?: string
          org_id?: string
          owner_role?: Database["public"]["Enums"]["app_role"]
          pillar?: Database["public"]["Enums"]["pillar"]
          scope?: Database["public"]["Enums"]["emission_scope"] | null
          status?: string
          unit?: string
          updated_at?: string
          variance_threshold_pct?: number
        }
        Relationships: [
          {
            foreignKeyName: "kpis_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
        ]
      }
      loan_tags: {
        Row: {
          category_id: string | null
          created_at: string
          id: string
          loan_id: string
          notes: string | null
          status: Database["public"]["Enums"]["tag_status"]
          tagged_at: string
          tagged_by: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category_id?: string | null
          created_at?: string
          id?: string
          loan_id: string
          notes?: string | null
          status: Database["public"]["Enums"]["tag_status"]
          tagged_at?: string
          tagged_by?: string | null
          updated_at?: string
        }
        Update: {
          category_id?: string | null
          created_at?: string
          id?: string
          loan_id?: string
          notes?: string | null
          status?: Database["public"]["Enums"]["tag_status"]
          tagged_at?: string
          tagged_by?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "loan_tags_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "taxonomy_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "loan_tags_loan_id_fkey"
            columns: ["loan_id"]
            isOneToOne: false
            referencedRelation: "loans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "loan_tags_tagged_by_fkey"
            columns: ["tagged_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      loans: {
        Row: {
          amount_lkr: number
          borrower_name: string
          branch_id: string | null
          created_at: string
          disbursed_on: string | null
          id: string
          loan_ref: string
          org_id: string
          outstanding_lkr: number
          purpose: string | null
          sector: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_lkr: number
          borrower_name: string
          branch_id?: string | null
          created_at?: string
          disbursed_on?: string | null
          id?: string
          loan_ref: string
          org_id: string
          outstanding_lkr: number
          purpose?: string | null
          sector?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          amount_lkr?: number
          borrower_name?: string
          branch_id?: string | null
          created_at?: string
          disbursed_on?: string | null
          id?: string
          loan_ref?: string
          org_id?: string
          outstanding_lkr?: number
          purpose?: string | null
          sector?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "loans_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "loans_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
        ]
      }
      materiality_topics: {
        Row: {
          created_at: string
          financial_score: number
          id: string
          impact_score: number
          is_material: boolean
          name: string
          org_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          financial_score: number
          id?: string
          impact_score: number
          is_material?: boolean
          name: string
          org_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          financial_score?: number
          id?: string
          impact_score?: number
          is_material?: boolean
          name?: string
          org_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "materiality_topics_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
        ]
      }
      organisations: {
        Row: {
          ai_confidence_threshold: number
          created_at: string
          demo_today: string | null
          fiscal_year_start: string
          id: string
          legal_name: string | null
          logo_url: string | null
          name: string
          reporting_currency: string
          status: string
          timezone: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ai_confidence_threshold?: number
          created_at?: string
          demo_today?: string | null
          fiscal_year_start?: string
          id?: string
          legal_name?: string | null
          logo_url?: string | null
          name: string
          reporting_currency?: string
          status?: string
          timezone?: string
          updated_at?: string
        }
        Update: {
          ai_confidence_threshold?: number
          created_at?: string
          demo_today?: string | null
          fiscal_year_start?: string
          id?: string
          legal_name?: string | null
          logo_url?: string | null
          name?: string
          reporting_currency?: string
          status?: string
          timezone?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          branch_id: string | null
          created_at: string
          department_id: string | null
          email: string
          full_name: string
          id: string
          job_title: string | null
          org_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          branch_id?: string | null
          created_at?: string
          department_id?: string | null
          email: string
          full_name: string
          id?: string
          job_title?: string | null
          org_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          branch_id?: string | null
          created_at?: string
          department_id?: string | null
          email?: string
          full_name?: string
          id?: string
          job_title?: string | null
          org_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
        ]
      }
      regions: {
        Row: {
          created_at: string
          id: string
          name: string
          org_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          org_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          org_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "regions_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
        ]
      }
      reporting_periods: {
        Row: {
          created_at: string
          due_date: string | null
          end_date: string
          id: string
          label: string
          org_id: string
          start_date: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          due_date?: string | null
          end_date: string
          id?: string
          label: string
          org_id: string
          start_date: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          due_date?: string | null
          end_date?: string
          id?: string
          label?: string
          org_id?: string
          start_date?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "reporting_periods_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
        ]
      }
      reports: {
        Row: {
          completeness_pct: number
          created_at: string
          generated_file_id: string | null
          id: string
          org_id: string
          period_id: string
          status: Database["public"]["Enums"]["report_status"]
          type: Database["public"]["Enums"]["report_type"]
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          completeness_pct?: number
          created_at?: string
          generated_file_id?: string | null
          id?: string
          org_id: string
          period_id: string
          status?: Database["public"]["Enums"]["report_status"]
          type: Database["public"]["Enums"]["report_type"]
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          completeness_pct?: number
          created_at?: string
          generated_file_id?: string | null
          id?: string
          org_id?: string
          period_id?: string
          status?: Database["public"]["Enums"]["report_status"]
          type?: Database["public"]["Enums"]["report_type"]
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reports_generated_file_id_fkey"
            columns: ["generated_file_id"]
            isOneToOne: false
            referencedRelation: "evidence_files"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_period_id_fkey"
            columns: ["period_id"]
            isOneToOne: false
            referencedRelation: "reporting_periods"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      segment_contributors: {
        Row: {
          branch_id: string | null
          created_at: string
          department_id: string | null
          id: string
          profile_id: string
          segment_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          branch_id?: string | null
          created_at?: string
          department_id?: string | null
          id?: string
          profile_id: string
          segment_id: string
          updated_at?: string
        }
        Update: {
          branch_id?: string | null
          created_at?: string
          department_id?: string | null
          id?: string
          profile_id?: string
          segment_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "segment_contributors_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "segment_contributors_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "segment_contributors_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "segment_contributors_segment_id_fkey"
            columns: ["segment_id"]
            isOneToOne: false
            referencedRelation: "segments"
            referencedColumns: ["id"]
          },
        ]
      }
      segment_kpis: {
        Row: {
          created_at: string
          kpi_id: string
          segment_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          kpi_id: string
          segment_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          kpi_id?: string
          segment_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "segment_kpis_kpi_id_fkey"
            columns: ["kpi_id"]
            isOneToOne: false
            referencedRelation: "kpis"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "segment_kpis_segment_id_fkey"
            columns: ["segment_id"]
            isOneToOne: false
            referencedRelation: "segments"
            referencedColumns: ["id"]
          },
        ]
      }
      segment_signoffs: {
        Row: {
          created_at: string
          id: string
          note: string | null
          period_id: string
          segment_id: string
          signed_at: string
          signed_by: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          note?: string | null
          period_id: string
          segment_id: string
          signed_at?: string
          signed_by?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          note?: string | null
          period_id?: string
          segment_id?: string
          signed_at?: string
          signed_by?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "segment_signoffs_period_id_fkey"
            columns: ["period_id"]
            isOneToOne: false
            referencedRelation: "reporting_periods"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "segment_signoffs_segment_id_fkey"
            columns: ["segment_id"]
            isOneToOne: false
            referencedRelation: "segments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "segment_signoffs_signed_by_fkey"
            columns: ["signed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      segments: {
        Row: {
          created_at: string
          department_id: string | null
          deputy_id: string | null
          description: string | null
          id: string
          name: string
          org_id: string
          owner_id: string | null
          pillar: Database["public"]["Enums"]["pillar"]
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          department_id?: string | null
          deputy_id?: string | null
          description?: string | null
          id?: string
          name: string
          org_id: string
          owner_id?: string | null
          pillar: Database["public"]["Enums"]["pillar"]
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          department_id?: string | null
          deputy_id?: string | null
          description?: string | null
          id?: string
          name?: string
          org_id?: string
          owner_id?: string | null
          pillar?: Database["public"]["Enums"]["pillar"]
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "segments_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "segments_deputy_id_fkey"
            columns: ["deputy_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "segments_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "segments_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      stakeholder_groups: {
        Row: {
          created_at: string
          id: string
          name: string
          org_id: string
          responses: number
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          org_id: string
          responses?: number
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          org_id?: string
          responses?: number
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "stakeholder_groups_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
        ]
      }
      sync_logs: {
        Row: {
          connector_id: string
          created_at: string
          error: string | null
          finished_at: string | null
          id: string
          records_accepted: number
          records_received: number
          records_rejected: number
          started_at: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          connector_id: string
          created_at?: string
          error?: string | null
          finished_at?: string | null
          id?: string
          records_accepted?: number
          records_received?: number
          records_rejected?: number
          started_at: string
          status: string
          updated_at?: string
        }
        Update: {
          connector_id?: string
          created_at?: string
          error?: string | null
          finished_at?: string | null
          id?: string
          records_accepted?: number
          records_received?: number
          records_rejected?: number
          started_at?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sync_logs_connector_id_fkey"
            columns: ["connector_id"]
            isOneToOne: false
            referencedRelation: "connectors"
            referencedColumns: ["id"]
          },
        ]
      }
      targets: {
        Row: {
          baseline_value: number
          baseline_year: number
          created_at: string
          current_value: number | null
          id: string
          kpi_id: string
          on_track: boolean | null
          org_id: string
          sdg_numbers: number[]
          statement: string | null
          status: string
          target_value: number
          target_year: number
          unit: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          baseline_value: number
          baseline_year: number
          created_at?: string
          current_value?: number | null
          id?: string
          kpi_id: string
          on_track?: boolean | null
          org_id: string
          sdg_numbers?: number[]
          statement?: string | null
          status?: string
          target_value: number
          target_year: number
          unit?: string | null
          updated_at?: string
        }
        Update: {
          baseline_value?: number
          baseline_year?: number
          created_at?: string
          current_value?: number | null
          id?: string
          kpi_id?: string
          on_track?: boolean | null
          org_id?: string
          sdg_numbers?: number[]
          statement?: string | null
          status?: string
          target_value?: number
          target_year?: number
          unit?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "targets_kpi_id_fkey"
            columns: ["kpi_id"]
            isOneToOne: false
            referencedRelation: "kpis"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "targets_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
        ]
      }
      task_comments: {
        Row: {
          author_id: string | null
          body: string
          created_at: string
          id: string
          task_id: string
          task_kind: Database["public"]["Enums"]["task_kind"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_id?: string | null
          body: string
          created_at?: string
          id?: string
          task_id: string
          task_kind: Database["public"]["Enums"]["task_kind"]
          updated_at?: string
        }
        Update: {
          author_id?: string | null
          body?: string
          created_at?: string
          id?: string
          task_id?: string
          task_kind?: Database["public"]["Enums"]["task_kind"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "task_comments_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      task_reminders: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          note: string
          org_id: string
          read_at: string | null
          recipient_id: string | null
          remind_on: string
          status: string
          task_id: string
          task_kind: Database["public"]["Enums"]["task_kind"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          note?: string
          org_id: string
          read_at?: string | null
          recipient_id?: string | null
          remind_on: string
          status?: string
          task_id: string
          task_kind: Database["public"]["Enums"]["task_kind"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          note?: string
          org_id?: string
          read_at?: string | null
          recipient_id?: string | null
          remind_on?: string
          status?: string
          task_id?: string
          task_kind?: Database["public"]["Enums"]["task_kind"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "task_reminders_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_reminders_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_reminders_recipient_id_fkey"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      taxonomy_categories: {
        Row: {
          code: string
          created_at: string
          description: string | null
          evidence_required: string[]
          id: string
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          description?: string | null
          evidence_required?: string[]
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          code?: string
          created_at?: string
          description?: string | null
          evidence_required?: string[]
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      work_tasks: {
        Row: {
          attachments: NonNullable<Json>
          calendar_event_id: string | null
          checklist: NonNullable<Json>
          created_at: string
          delegated_to: string | null
          description: string
          due_date: string
          id: string
          org_id: string
          owner_id: string | null
          priority: Database["public"]["Enums"]["work_priority"]
          ref: string
          reviewer_id: string | null
          segment_id: string | null
          status: Database["public"]["Enums"]["work_status"]
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attachments?: NonNullable<Json>
          calendar_event_id?: string | null
          checklist?: NonNullable<Json>
          created_at?: string
          delegated_to?: string | null
          description?: string
          due_date: string
          id?: string
          org_id: string
          owner_id?: string | null
          priority?: Database["public"]["Enums"]["work_priority"]
          ref?: string
          reviewer_id?: string | null
          segment_id?: string | null
          status?: Database["public"]["Enums"]["work_status"]
          title: string
          updated_at?: string
        }
        Update: {
          attachments?: NonNullable<Json>
          calendar_event_id?: string | null
          checklist?: NonNullable<Json>
          created_at?: string
          delegated_to?: string | null
          description?: string
          due_date?: string
          id?: string
          org_id?: string
          owner_id?: string | null
          priority?: Database["public"]["Enums"]["work_priority"]
          ref?: string
          reviewer_id?: string | null
          segment_id?: string | null
          status?: Database["public"]["Enums"]["work_status"]
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "work_tasks_calendar_event_id_fkey"
            columns: ["calendar_event_id"]
            isOneToOne: false
            referencedRelation: "calendar_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "work_tasks_calendar_event_id_fkey"
            columns: ["calendar_event_id"]
            isOneToOne: false
            referencedRelation: "v_upcoming_milestones"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "work_tasks_delegated_to_fkey"
            columns: ["delegated_to"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "work_tasks_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "work_tasks_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "work_tasks_reviewer_id_fkey"
            columns: ["reviewer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "work_tasks_segment_id_fkey"
            columns: ["segment_id"]
            isOneToOne: false
            referencedRelation: "segments"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      v_data_completion: {
        Row: {
          branch_id: string | null
          org_id: string | null
          pct_complete: number | null
          period_id: string | null
          tasks_approved: number | null
          tasks_total: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "data_tasks_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "data_tasks_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
        ]
      }
      v_emissions: {
        Row: {
          branch_id: string | null
          org_id: string | null
          period_id: string | null
          scope: Database["public"]["Enums"]["emission_scope"] | null
          tco2e: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "activity_data_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activity_data_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activity_data_period_id_fkey"
            columns: ["period_id"]
            isOneToOne: false
            referencedRelation: "reporting_periods"
            referencedColumns: ["id"]
          },
        ]
      }
      v_esg_scores: {
        Row: {
          environmental_score: number | null
          governance_score: number | null
          org_id: string | null
          overall_score: number | null
          period_id: string | null
          social_score: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "esg_scores_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "esg_scores_period_id_fkey"
            columns: ["period_id"]
            isOneToOne: false
            referencedRelation: "reporting_periods"
            referencedColumns: ["id"]
          },
        ]
      }
      v_reporting_progress: {
        Row: {
          org_id: string | null
          pct_complete: number | null
          period_id: string | null
          segment_id: string | null
          tasks_approved: number | null
          tasks_late: number | null
          tasks_open: number | null
          tasks_total: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "data_tasks_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "data_tasks_segment_id_fkey"
            columns: ["segment_id"]
            isOneToOne: false
            referencedRelation: "segments"
            referencedColumns: ["id"]
          },
        ]
      }
      v_upcoming_milestones: {
        Row: {
          days_remaining: number | null
          id: string | null
          org_id: string | null
          period_id: string | null
          report_id: string | null
          segment_id: string | null
          start_date: string | null
          title: string | null
          type: Database["public"]["Enums"]["event_type"] | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "calendar_events_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendar_events_period_id_fkey"
            columns: ["period_id"]
            isOneToOne: false
            referencedRelation: "reporting_periods"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendar_events_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "reports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendar_events_segment_id_fkey"
            columns: ["segment_id"]
            isOneToOne: false
            referencedRelation: "segments"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      app_snapshot: { Args: Record<PropertyKey, never>; Returns: Json }
      next_task_ref: {
        Args: { _prefix: string; _seq: unknown }
        Returns: string
      }
    }
    Enums: {
      alert_type:
        | "deadline"
        | "overdue"
        | "outlier"
        | "report_due"
        | "regulatory_update"
        | "sync_failed"
      app_role:
        | "admin"
        | "esg_head"
        | "segment_owner"
        | "data_owner"
        | "checker"
        | "credit_officer"
        | "board_viewer"
        | "auditor"
        | "data_entry"
        | "branch_entry"
        | "branch_head"
      calc_type: "input" | "calculated"
      connector_method: "rest_api" | "scheduled_file"
      emission_scope: "scope1" | "scope2" | "scope3"
      event_type:
        | "data_cutoff"
        | "submission_deadline"
        | "checker_review"
        | "segment_signoff"
        | "board_committee"
        | "regulatory_filing"
        | "publication"
        | "custom"
      kpi_frequency: "monthly" | "quarterly" | "annual"
      pillar: "E" | "S" | "G"
      recurrence: "quarterly" | "annual"
      report_status: "draft" | "in_review" | "final"
      report_type:
        | "cbsl_return"
        | "slfrs_pack"
        | "gri_index"
        | "board_dashboard"
      risk_category: "A" | "B" | "C"
      tag_status: "eligible" | "not_eligible" | "needs_evidence"
      task_kind: "data" | "work"
      task_status:
        | "received"
        | "in_progress"
        | "extracted"
        | "submitted"
        | "checked"
        | "approved"
        | "rejected"
        | "published"
      value_source: "manual" | "excel" | "ai_extraction" | "api"
      work_priority: "low" | "medium" | "high"
      work_status: "todo" | "in_progress" | "in_review" | "done" | "blocked"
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
      alert_type: [
        "deadline",
        "overdue",
        "outlier",
        "report_due",
        "regulatory_update",
        "sync_failed",
      ],
      app_role: [
        "admin",
        "esg_head",
        "segment_owner",
        "data_owner",
        "checker",
        "credit_officer",
        "board_viewer",
        "auditor",
        "data_entry",
        "branch_entry",
        "branch_head",
      ],
      calc_type: ["input", "calculated"],
      connector_method: ["rest_api", "scheduled_file"],
      emission_scope: ["scope1", "scope2", "scope3"],
      event_type: [
        "data_cutoff",
        "submission_deadline",
        "checker_review",
        "segment_signoff",
        "board_committee",
        "regulatory_filing",
        "publication",
        "custom",
      ],
      kpi_frequency: ["monthly", "quarterly", "annual"],
      pillar: ["E", "S", "G"],
      recurrence: ["quarterly", "annual"],
      report_status: ["draft", "in_review", "final"],
      report_type: [
        "cbsl_return",
        "slfrs_pack",
        "gri_index",
        "board_dashboard",
      ],
      risk_category: ["A", "B", "C"],
      tag_status: ["eligible", "not_eligible", "needs_evidence"],
      task_kind: ["data", "work"],
      task_status: [
        "received",
        "in_progress",
        "extracted",
        "submitted",
        "checked",
        "approved",
        "rejected",
        "published",
      ],
      value_source: ["manual", "excel", "ai_extraction", "api"],
      work_priority: ["low", "medium", "high"],
      work_status: ["todo", "in_progress", "in_review", "done", "blocked"],
    },
  },
} as const
