// Quick script to create admin user in Supabase
// Run: node create_admin.js

import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.VITE_SUPABASE_ANON_KEY
);

const { data, error } = await supabase.auth.signUp({
  email: 'divabar11@gmail.com',
  password: 'RACHIDA@123',
});

if (error) {
  console.error('Error:', error.message);
} else {
  console.log('User created:', data.user?.id);
  console.log('Now run security_fixes.sql in Supabase SQL Editor to grant admin access.');
}
