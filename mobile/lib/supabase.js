import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";

// Web sürümüyle AYNI Supabase projesi
const SUPABASE_URL = "https://xagseovoennbrhcfwqpu.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhhZ3Nlb3ZvZW5uYnJoY2Z3cXB1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA0NzI3NTcsImV4cCI6MjA5NjA0ODc1N30.GbIXobAyHNQ8uWbQu_IT5gjMJu4xVk98ZxuJ5tRjqoE";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false, // mobilde URL yok
  },
});
