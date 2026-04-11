/**
 * @fileoverview Supabase client singleton.
 * Initialised from VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY environment variables.
 * Named export — import as: import { supabase } from "../lib/supabase"
 * @module lib/supabase
 */
import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY,
);

console.log('Supabase connected:', supabase)
