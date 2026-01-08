// ========================================
// Salt Lake Soaring - Supabase Storage Client
// ========================================

import { createClient, SupabaseClient } from '@supabase/supabase-js';

export const STORAGE_BUCKET = 'images';

let supabaseAdmin: SupabaseClient | null = null;

/**
 * Get the Supabase admin client (lazy initialized)
 */
function getSupabaseAdmin(): SupabaseClient {
  if (supabaseAdmin) return supabaseAdmin;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseServiceKey) {
    throw new Error(
      'Missing Supabase environment variables. Please set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY'
    );
  }

  supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  return supabaseAdmin;
}

/**
 * Upload a file to Supabase Storage
 */
export async function uploadToStorage(
  file: Buffer,
  filename: string,
  contentType: string
): Promise<{ url: string; path: string }> {
  const client = getSupabaseAdmin();

  const { data, error } = await client.storage
    .from(STORAGE_BUCKET)
    .upload(filename, file, {
      contentType,
      upsert: false,
    });

  if (error) {
    throw new Error(`Storage upload failed: ${error.message}`);
  }

  // Get the public URL
  const { data: urlData } = client.storage
    .from(STORAGE_BUCKET)
    .getPublicUrl(data.path);

  return {
    url: urlData.publicUrl,
    path: data.path,
  };
}

/**
 * Delete a file from Supabase Storage
 */
export async function deleteFromStorage(path: string): Promise<void> {
  const client = getSupabaseAdmin();

  const { error } = await client.storage
    .from(STORAGE_BUCKET)
    .remove([path]);

  if (error) {
    throw new Error(`Storage delete failed: ${error.message}`);
  }
}
