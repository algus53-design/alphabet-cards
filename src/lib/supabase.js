import { createClient } from '@supabase/supabase-js'

// Supabase 클라이언트 (환경변수가 있을 때만 생성)
// - 키가 없으면 null → 앱은 기존(내장) 카드만으로 정상 동작
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = url && key ? createClient(url, key) : null
export const hasSupabase = !!supabase
