import { createClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Server-side client with service role key
export const supabaseAdmin = createClient(supabaseUrl, process.env.SUPABASE_SERVICE_ROLE_KEY!)

export interface Document {
  id: string
  title: string
  filename: string
  file_path: string
  file_size: number
  document_type?: string
  language?: string
  subject?: string
  num_pages?: number
  total_sections?: number
  estimated_reading_time?: number
  processing_method?: string
  ai_enhanced?: boolean
  created_at: string
  updated_at: string
}

export interface Section {
  id: string
  document_id: string
  title: string
  content: string[]
  level: number
  type: string
  start_index: number
  page_num: number
  created_at: string
}

export interface ProcessedContent {
  id: string
  document_id: string
  full_text: string
  metadata?: any
  created_at: string
}

export interface Recommendation {
  id: string
  document_id: string
  recommended_document_id: string
  similarity_score: number
  reason: string
  created_at: string
}
