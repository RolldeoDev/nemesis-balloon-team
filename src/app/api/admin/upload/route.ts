// ========================================
// Salt Lake Soaring - Image Upload API
// ========================================

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { invalidateCache, CACHE_TAGS } from '@/lib/cache';
import { uploadToStorage } from '@/lib/supabase-storage';
import {
  validateImageUpload,
  generateSecureFilename,
} from '@/lib/file-validation';

export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    // Validate file using magic number detection (prevents MIME spoofing)
    const validation = await validateImageUpload(file);
    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    // Generate secure filename using UUID (prevents path traversal and predictable names)
    const storageFilename = generateSecureFilename(validation.detectedType!);

    // Upload to Supabase Storage (reuse buffer from validation)
    const { url, path } = await uploadToStorage(
      validation.buffer!,
      storageFilename,
      validation.detectedType!
    );

    // Save to database with Supabase Storage path
    const image = await prisma.image.create({
      data: {
        filename: path,
        originalName: file.name,
        mimeType: validation.detectedType!,
        size: file.size,
        uploadedBy: session.user.id,
      },
    });

    invalidateCache([CACHE_TAGS.IMAGES]);
    return NextResponse.json({
      success: true,
      image: {
        id: image.id,
        url: url,
        filename: image.filename,
        originalName: image.originalName,
      },
    });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }
}
