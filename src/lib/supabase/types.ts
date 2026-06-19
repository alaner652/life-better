export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      user_profiles: {
        Row: {
          id: string;
          name: string | null;
          birth_year: number | null;
          gender: "male" | "female" | "other" | null;
          height_cm: number | null;
          weight_kg: number | null;
          body_fat_pct: number | null;
          training_experience: "beginner" | "intermediate" | "advanced" | null;
          goal: "lose_fat" | "gain_muscle" | "maintain" | "improve_health" | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          name?: string | null;
          birth_year?: number | null;
          gender?: "male" | "female" | "other" | null;
          height_cm?: number | null;
          weight_kg?: number | null;
          body_fat_pct?: number | null;
          training_experience?: "beginner" | "intermediate" | "advanced" | null;
          goal?: "lose_fat" | "gain_muscle" | "maintain" | "improve_health" | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string | null;
          birth_year?: number | null;
          gender?: "male" | "female" | "other" | null;
          height_cm?: number | null;
          weight_kg?: number | null;
          body_fat_pct?: number | null;
          training_experience?: "beginner" | "intermediate" | "advanced" | null;
          goal?: "lose_fat" | "gain_muscle" | "maintain" | "improve_health" | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      daily_logs: {
        Row: {
          id: string;
          user_id: string;
          logged_at: string;
          raw_text: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          logged_at?: string;
          raw_text?: string | null;
          created_at?: string;
        };
        Update: {
          user_id?: string;
          logged_at?: string;
          raw_text?: string | null;
        };
        Relationships: [];
      };
      food_records: {
        Row: {
          id: string;
          user_id: string;
          logged_at: string;
          name: string;
          calories: number | null;
          protein_g: number | null;
          fat_g: number | null;
          carbs_g: number | null;
          meal_type: "breakfast" | "lunch" | "dinner" | "snack" | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          logged_at?: string;
          name: string;
          calories?: number | null;
          protein_g?: number | null;
          fat_g?: number | null;
          carbs_g?: number | null;
          meal_type?: "breakfast" | "lunch" | "dinner" | "snack" | null;
          created_at?: string;
        };
        Update: {
          user_id?: string;
          logged_at?: string;
          name?: string;
          calories?: number | null;
          protein_g?: number | null;
          fat_g?: number | null;
          carbs_g?: number | null;
          meal_type?: "breakfast" | "lunch" | "dinner" | "snack" | null;
        };
        Relationships: [];
      };
      workout_records: {
        Row: {
          id: string;
          user_id: string;
          logged_at: string;
          exercise_name: string;
          sets: number | null;
          reps: number | null;
          weight_kg: number | null;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          logged_at?: string;
          exercise_name: string;
          sets?: number | null;
          reps?: number | null;
          weight_kg?: number | null;
          notes?: string | null;
          created_at?: string;
        };
        Update: {
          user_id?: string;
          logged_at?: string;
          exercise_name?: string;
          sets?: number | null;
          reps?: number | null;
          weight_kg?: number | null;
          notes?: string | null;
        };
        Relationships: [];
      };
      sleep_records: {
        Row: {
          id: string;
          user_id: string;
          logged_at: string;
          sleep_start: string | null;
          sleep_end: string | null;
          duration_hours: number | null;
          quality: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          logged_at?: string;
          sleep_start?: string | null;
          sleep_end?: string | null;
          duration_hours?: number | null;
          quality?: number | null;
          created_at?: string;
        };
        Update: {
          user_id?: string;
          logged_at?: string;
          sleep_start?: string | null;
          sleep_end?: string | null;
          duration_hours?: number | null;
          quality?: number | null;
        };
        Relationships: [];
      };
      weight_records: {
        Row: {
          id: string;
          user_id: string;
          logged_at: string;
          weight_kg: number;
          body_fat_pct: number | null;
          source: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          logged_at?: string;
          weight_kg: number;
          body_fat_pct?: number | null;
          source?: string;
          created_at?: string;
        };
        Update: {
          user_id?: string;
          logged_at?: string;
          weight_kg?: number;
          body_fat_pct?: number | null;
          source?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

export type UserProfile = Database["public"]["Tables"]["user_profiles"]["Row"];
export type DailyLog = Database["public"]["Tables"]["daily_logs"]["Row"];
export type FoodRecord = Database["public"]["Tables"]["food_records"]["Row"];
export type WorkoutRecord = Database["public"]["Tables"]["workout_records"]["Row"];
export type SleepRecord = Database["public"]["Tables"]["sleep_records"]["Row"];
export type WeightRecord = Database["public"]["Tables"]["weight_records"]["Row"];
