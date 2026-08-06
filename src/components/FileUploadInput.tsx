import React, { useState, useRef } from 'react';
import { Camera, Image as ImageIcon, Loader2, X, Upload } from 'lucide-react';
import { uploadAndCompressImage, compressAndUploadMultiple } from '../utils/fileUpload';

interface FileUploadInputProps {
  label?: string;
  value?: string | string[];
  onChange: (value: any) => void;
  multiple?: boolean;
  accept?: string;
  capture?: boolean | 'user' | 'environment';
  placeholder?: string;
  className?: string;
}

export const FileUploadInput: React.FC<FileUploadInputProps> = ({
  label = 'تحميل صورة / إيصال',
  value,
  onChange,
  multiple = false,
  accept = 'image/*',
  capture = 'environment',
  placeholder = 'اضغط لالتقاط صورة أو اختيار ملف',
  className = '',
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const imagesList = Array.isArray(value) ? value : value ? [value] : [];

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    try {
      if (multiple) {
        const uploadedUrls = await compressAndUploadMultiple(files);
        onChange([...imagesList, ...uploadedUrls]);
      } else {
        const uploadedUrl = await uploadAndCompressImage(files[0]);
        onChange(uploadedUrl);
      }
    } catch (err) {
      console.error('File upload error:', err);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRemoveImage = (indexToRemove: number) => {
    if (multiple) {
      const updated = imagesList.filter((_, idx) => idx !== indexToRemove);
      onChange(updated);
    } else {
      onChange('');
    }
  };

  return (
    <div className={`space-y-2 ${className}`}>
      {label && <label className="text-xs font-bold text-white block">{label}</label>}

      {/* Hidden File Input with Camera Capture Support */}
      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        capture={capture ? 'environment' : undefined}
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Display Existing Uploaded Images */}
      {imagesList.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-2">
          {imagesList.map((url, idx) => (
            <div
              key={idx}
              className="relative group w-20 h-20 rounded-lg overflow-hidden border border-[#333333] bg-[#111111]"
            >
              <img src={url} alt={`Upload ${idx + 1}`} className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => handleRemoveImage(idx)}
                className="absolute top-1 right-1 p-1 bg-rose-600/90 text-white rounded-full text-xs shadow hover:bg-rose-700 transition"
                title="حذف الصورة"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Trigger Button */}
      {(!value || multiple) && (
        <button
          type="button"
          disabled={isUploading}
          onClick={() => fileInputRef.current?.click()}
          className="w-full py-3 px-4 bg-[#111111] hover:bg-[#181818] border border-dashed border-[#333333] hover:border-[#F27D26] rounded-xl text-xs text-[#AAAAAA] hover:text-white transition flex items-center justify-center gap-2 group disabled:opacity-50"
        >
          {isUploading ? (
            <>
              <Loader2 className="w-4 h-4 text-[#F27D26] animate-spin" />
              <span className="font-bold text-[#F27D26]">جاري الضغط والرفع إلى السحابة...</span>
            </>
          ) : (
            <>
              <Camera className="w-4 h-4 text-[#F27D26] group-hover:scale-110 transition" />
              <span className="font-bold">{placeholder}</span>
              <Upload className="w-3.5 h-3.5 text-[#666666] mr-auto" />
            </>
          )}
        </button>
      )}
    </div>
  );
};
