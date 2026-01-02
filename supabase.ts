import { createClient } from '@supabase/supabase-js';

// =================================================================
// KULLANICI İÇİN TALİMATLAR:
// 1. Supabase projenizi oluşturduktan sonra "Project Settings" -> "API"
//    bölümünden Project URL ve anon public API Key'inizi kopyalayın.
// 2. Aşağıdaki yer tutucu değerleri kendi bilgilerinizle değiştirin.
// =================================================================

const supabaseUrl = 'https://uzvqlujiwvvrbthqhyjv.supabase.co'; // ▼▼▼ BURAYA KENDİ SUPABASE URL'NİZİ YAPIŞTIRIN ▼▼▼
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV6dnFsdWppd3Z2cmJ0aHFoeWp2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc5Mjc0NjcsImV4cCI6MjA3MzUwMzQ2N30.ZDhyuHisXn40jSiDnxi6IA-WUNukZTvaILExN2nKVfc'; // ▼▼▼ BURAYA KENDİ SUPABASE ANON KEY'İNİZİ YAPIŞTIRIN ▼▼▼


// FIX: Removed the comparison to a placeholder string which caused a TypeScript error.
// Since the actual URL is provided, the type of `supabaseUrl` is a specific literal,
// which has no overlap with 'YOUR_SUPABASE_URL'.
if (!supabaseUrl) {
    console.error("Supabase URL'si eksik. Lütfen `supabase.ts` dosyasını güncelleyin.");
}

// FIX: Removed the comparison to a placeholder string which caused a TypeScript error.
// Since the actual key is provided, the type of `supabaseAnonKey` is a specific literal,
// which has no overlap with 'YOUR_SUPABASE_ANON_KEY'.
if (!supabaseAnonKey) {
    console.error("Supabase anon anahtarı eksik. Lütfen `supabase.ts` dosyasını güncelleyin.");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);