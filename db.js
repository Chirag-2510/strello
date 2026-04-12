// ═══════════════════════════════════════════
// Strello — Supabase Client
// ═══════════════════════════════════════════

const { createClient } = require('@supabase/supabase-js');

let supabase = null;

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_KEY;

if (url && key && !url.includes('PASTE')) {
  supabase = createClient(url, key);
  console.log('  ✅ Supabase client initialized');
} else {
  console.warn('  ⚠️  Supabase not configured — set SUPABASE_URL and SUPABASE_SERVICE_KEY in .env');
}

module.exports = { supabase };
