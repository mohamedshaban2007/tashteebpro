import { supabase } from '../lib/supabase';

/**
 * Compress an image file using HTML Canvas client-side
 * Max dimensions: 1200x1200px, Quality: 0.7
 */
export async function compressImage(
  file: File,
  maxWidth = 1200,
  maxHeight = 1200,
  quality = 0.7
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    // If not an image, return raw file
    if (!file.type.startsWith('image/')) {
      resolve(file);
      return;
    }

    const reader = new FileReader();
    reader.onerror = (err) => reject(err);
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = (err) => reject(err);
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > maxWidth || height > maxHeight) {
          if (width / height > maxWidth / maxHeight) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          } else {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(file);
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob);
            } else {
              resolve(file);
            }
          },
          'image/jpeg',
          quality
        );
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Upload a compressed image to Supabase Storage bucket ('project-images')
 * Fallback to Base64 Data URL if bucket doesn't exist or fails
 */
export async function uploadAndCompressImage(
  file: File,
  bucketName = 'project-images'
): Promise<string> {
  try {
    const compressedBlob = await compressImage(file, 1200, 1200, 0.7);
    const fileExt = file.name.split('.').pop() || 'jpg';
    const fileName = `${Date.now()}_${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
    const filePath = `uploads/${fileName}`;

    // Attempt upload to Supabase Storage
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from(bucketName)
      .upload(filePath, compressedBlob, {
        cacheControl: '3600',
        upsert: true,
        contentType: 'image/jpeg',
      });

    if (!uploadError && uploadData) {
      const { data: publicUrlData } = supabase.storage.from(bucketName).getPublicUrl(filePath);
      if (publicUrlData && publicUrlData.publicUrl) {
        return publicUrlData.publicUrl;
      }
    }

    // Fallback: convert compressed blob to Base64
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        resolve(reader.result as string);
      };
      reader.readAsDataURL(compressedBlob);
    });
  } catch (error) {
    console.warn('Error uploading image, falling back to FileReader DataURL:', error);
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.readAsDataURL(file);
    });
  }
}

/**
 * Upload multiple images with client-side compression
 */
export async function compressAndUploadMultiple(
  files: FileList | File[],
  bucketName = 'project-images'
): Promise<string[]> {
  const fileArray = Array.from(files);
  const uploadPromises = fileArray.map((f) => uploadAndCompressImage(f, bucketName));
  return Promise.all(uploadPromises);
}
