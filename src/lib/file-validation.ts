// ========================================
// Salt Lake Soaring - File Validation Utility
// ========================================
// Validates file uploads using magic numbers (file signatures)
// to prevent MIME type spoofing attacks

/**
 * Allowed image types and their magic numbers (file signatures)
 * Magic numbers are the first few bytes of a file that identify its type
 */
const FILE_SIGNATURES: Record<string, { mimeType: string; signatures: number[][] }> = {
  jpeg: {
    mimeType: 'image/jpeg',
    signatures: [
      [0xff, 0xd8, 0xff], // JPEG/JFIF/Exif
    ],
  },
  png: {
    mimeType: 'image/png',
    signatures: [
      [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], // PNG
    ],
  },
  gif: {
    mimeType: 'image/gif',
    signatures: [
      [0x47, 0x49, 0x46, 0x38, 0x37, 0x61], // GIF87a
      [0x47, 0x49, 0x46, 0x38, 0x39, 0x61], // GIF89a
    ],
  },
  webp: {
    mimeType: 'image/webp',
    signatures: [
      // WebP starts with RIFF....WEBP
      // We check for RIFF at offset 0 and WEBP at offset 8
    ],
  },
};

/**
 * Check if a buffer starts with the given signature
 */
function matchesSignature(buffer: Buffer, signature: number[]): boolean {
  if (buffer.length < signature.length) return false;
  return signature.every((byte, index) => buffer[index] === byte);
}

/**
 * Special check for WebP format
 * WebP files have RIFF at offset 0 and WEBP at offset 8
 */
function isWebP(buffer: Buffer): boolean {
  if (buffer.length < 12) return false;
  const riff = [0x52, 0x49, 0x46, 0x46]; // "RIFF"
  const webp = [0x57, 0x45, 0x42, 0x50]; // "WEBP"
  return matchesSignature(buffer, riff) && matchesSignature(buffer.subarray(8), webp);
}

/**
 * Validate that a file's actual content matches an allowed image type
 * Returns the detected MIME type if valid, null if invalid
 *
 * @param buffer - The file content as a Buffer
 * @returns The detected MIME type or null if not a valid image
 */
export function validateImageContent(buffer: Buffer): string | null {
  // Check WebP first (special format)
  if (isWebP(buffer)) {
    return 'image/webp';
  }

  // Check other formats
  for (const [, format] of Object.entries(FILE_SIGNATURES)) {
    if (format.mimeType === 'image/webp') continue; // Already checked

    for (const signature of format.signatures) {
      if (matchesSignature(buffer, signature)) {
        return format.mimeType;
      }
    }
  }

  return null;
}

/**
 * List of allowed MIME types for image uploads
 */
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

/**
 * Maximum file size for uploads (5MB)
 */
export const MAX_FILE_SIZE = 5 * 1024 * 1024;

/**
 * Validation result with buffer for efficient processing
 */
export interface ImageValidationResult {
  valid: boolean;
  error?: string;
  detectedType?: string;
  buffer?: Buffer;
}

/**
 * Validate an uploaded file
 * Checks both the declared MIME type and actual file content
 * Returns the buffer to avoid re-reading the file
 *
 * @param file - The uploaded File object
 * @returns Object with validation result, detected type, and buffer
 */
export async function validateImageUpload(file: File): Promise<ImageValidationResult> {
  // Check for empty files first (fail fast)
  if (file.size === 0) {
    return {
      valid: false,
      error: 'File is empty',
    };
  }

  // Check declared MIME type (quick check)
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: 'Invalid file type. Allowed: JPEG, PNG, GIF, WebP',
    };
  }

  // Check file size
  if (file.size > MAX_FILE_SIZE) {
    return {
      valid: false,
      error: 'File too large. Maximum size is 5MB',
    };
  }

  // Read file once and validate using magic numbers
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);
  const detectedType = validateImageContent(buffer);

  if (!detectedType) {
    return {
      valid: false,
      error: 'File content does not match a valid image format',
    };
  }

  // Warn if declared type doesn't match detected type
  if (detectedType !== file.type) {
    console.warn(
      `MIME type mismatch: declared=${file.type}, detected=${detectedType}`
    );
  }

  return {
    valid: true,
    detectedType,
    buffer, // Return buffer to avoid re-reading
  };
}

/**
 * Generate a unique filename for storage
 * Uses crypto.randomUUID() for uniqueness, preserving only the extension
 *
 * @param originalName - The original filename
 * @param detectedType - The validated MIME type
 * @returns A unique filename
 */
export function generateSecureFilename(detectedType: string): string {
  const extensions: Record<string, string> = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/gif': '.gif',
    'image/webp': '.webp',
  };

  const ext = extensions[detectedType] || '.bin';
  const uuid = crypto.randomUUID();
  return `${uuid}${ext}`;
}
