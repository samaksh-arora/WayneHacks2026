/**
 * @fileoverview Supabase client singleton.
 * Initialised from VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY environment variables.
 * Exported as the default export — import as: import supabase from "../lib/supabase"
 * @module lib/supabase
 */
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY,
);

export default supabase;
