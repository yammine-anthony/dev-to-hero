// Connexion à Supabase.
// La clé "publishable" peut être publique : ce sont les règles RLS de la base
// qui protègent les données, pas le secret de la clé.
// ATTENTION : ne jamais mettre ici la clé "service_role" ou "secret".

const SUPABASE_URL = 'https://lskshxlfcblrcfbekeox.supabase.co';
const SUPABASE_KEY = 'sb_publishable_vRiLmzQKF9t5e50qWiCAcg_DWxpi2zp';

// "supabase" vient du fichier js/supabase.js chargé juste avant
const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
