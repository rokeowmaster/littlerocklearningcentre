import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";
import { getSupabaseConfig, getSupabaseSecretKey } from "./config";

export function createSupabaseAdminClient() {
  const config = getSupabaseConfig();
  const secretKey = getSupabaseSecretKey();

  if (!config || !secretKey) {
    throw new Error(
      "Supabase server credentials are missing. See the setup instructions."
    );
  }

  return createClient<Database>(config.url, secretKey, {
    auth: {
      autoRefreshToken: false,
      detectSessionInUrl: false,
      persistSession: false,
    },
  });
}
