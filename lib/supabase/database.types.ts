export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type StudentClass =
  | "playgroup"
  | "pp1"
  | "pp2"
  | "grade_1"
  | "grade_2"
  | "grade_3";

export type ChargeType = "tuition" | "admission";
export type PaymentStatus = "pending" | "paid" | "failed";

type Table<Row, Insert, Update> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

export type Database = {
  public: {
    Tables: {
      students: Table<
        {
          id: string;
          guardian_id: string;
          full_name: string;
          class_level: StudentClass;
          admission_number: string;
          created_at: string;
        },
        {
          id?: string;
          guardian_id: string;
          full_name: string;
          class_level: StudentClass;
          admission_number: string;
          created_at?: string;
        },
        {
          id?: string;
          guardian_id?: string;
          full_name?: string;
          class_level?: StudentClass;
          admission_number?: string;
          created_at?: string;
        }
      >;
      payment_requests: Table<
        {
          id: string;
          guardian_id: string;
          student_id: string;
          charge_type: ChargeType;
          period_label: string;
          amount_kes: number;
          phone_number: string;
          account_reference: string;
          merchant_request_id: string | null;
          checkout_request_id: string | null;
          status: PaymentStatus;
          result_description: string | null;
          mpesa_receipt: string | null;
          created_at: string;
          updated_at: string;
          paid_at: string | null;
        },
        {
          id?: string;
          guardian_id: string;
          student_id: string;
          charge_type: ChargeType;
          period_label: string;
          amount_kes: number;
          phone_number: string;
          account_reference: string;
          merchant_request_id?: string | null;
          checkout_request_id?: string | null;
          status?: PaymentStatus;
          result_description?: string | null;
          mpesa_receipt?: string | null;
          created_at?: string;
          updated_at?: string;
          paid_at?: string | null;
        },
        {
          merchant_request_id?: string | null;
          checkout_request_id?: string | null;
          status?: PaymentStatus;
          result_description?: string | null;
          mpesa_receipt?: string | null;
          updated_at?: string;
          paid_at?: string | null;
        }
      >;
      fee_payments: Table<
        {
          id: string;
          payment_request_id: string;
          student_id: string;
          guardian_id: string;
          charge_type: ChargeType;
          period_label: string;
          amount_kes: number;
          mpesa_receipt: string;
          paid_at: string;
          transaction_metadata: Json;
        },
        {
          id?: string;
          payment_request_id: string;
          student_id: string;
          guardian_id: string;
          charge_type: ChargeType;
          period_label: string;
          amount_kes: number;
          mpesa_receipt: string;
          paid_at?: string;
          transaction_metadata?: Json;
        },
        never
      >;
      admissions_applications: Table<
        {
          id: string;
          guardian_name: string;
          guardian_email: string;
          guardian_phone: string;
          student_name: string;
          requested_class: StudentClass;
          message: string | null;
          status: "new" | "in_review" | "contacted" | "closed";
          consent_at: string;
          created_at: string;
        },
        {
          id?: string;
          guardian_name: string;
          guardian_email: string;
          guardian_phone: string;
          student_name: string;
          requested_class: StudentClass;
          message?: string | null;
          status?: "new" | "in_review" | "contacted" | "closed";
          consent_at: string;
          created_at?: string;
        },
        {
          status?: "new" | "in_review" | "contacted" | "closed";
        }
      >;
    };
    Views: Record<string, never>;
    Functions: {
      record_mpesa_payment: {
        Args: {
          p_payment_request_id: string;
          p_amount_kes: number;
          p_mpesa_receipt: string;
          p_paid_at: string;
          p_transaction_metadata: Json;
        };
        Returns: boolean;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
