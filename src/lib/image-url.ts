// ========================================
// Salt Lake Soaring - Image URL Helper
// ========================================

/**
 * Get the public URL for an image.
 * Handles both legacy local uploads (uploads/...) and new Supabase Storage images.
 */
export function getImageUrl(filename: string | null | undefined): string | null {
  if (!filename) {
    return null;
  }

  // If it's already a full URL, return as-is
  if (filename.startsWith('http://') || filename.startsWith('https://')) {
    return filename;
  }

  // Legacy local uploads stored as "uploads/filename"
  if (filename.startsWith('uploads/')) {
    return `/${filename}`;
  }

  // New Supabase Storage images - construct the full URL
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (supabaseUrl) {
    return `${supabaseUrl}/storage/v1/object/public/images/${filename}`;
  }

  // Fallback: assume it's a local path
  return `/${filename}`;
}
