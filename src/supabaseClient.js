import { createClient } from "@supabase/supabase-js";

// New project URL and publishable (anon) key
const supabaseUrl = "https://xcedbpvwuzxwskespiys.supabase.co";
const supabaseKey = "sb_publishable_mANtwMQcSOZR9vdapEpVyA_CwxO8hnS";

export const supabase = createClient(supabaseUrl, supabaseKey);
