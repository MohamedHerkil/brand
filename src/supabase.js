import { createClient } from '@supabase/supabase-js';

let supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://kjtiwtaohinznsfwcjnh.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtqdGl3dGFvaGluem5zZndjam5oIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY3MTIwNjAsImV4cCI6MjA5MjI4ODA2MH0.97GiDu4vJr6FBqslnExXPHTfJWIYjDKq3-kVrsJVQkU';

// Ensure the URL is valid to prevent synchronous initialization errors
if (!supabaseUrl.startsWith('http')) {
  supabaseUrl = 'https://placeholder.supabase.co';
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
