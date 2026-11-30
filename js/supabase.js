const SUPABASE_URL = "https://mzgwhzjyymmcgofmeijh.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_30Jj46p3LecOdq85X_A_rg_9D-44vbM";

if (!window.supabase) {
  throw new Error("No se pudo cargar Supabase. Comprueba tu conexión a Internet.");
}

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);
