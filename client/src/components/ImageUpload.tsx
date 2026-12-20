import React, { useRef, useState } from 'react';
import { Image as ImageIcon, Upload, X, LoaderCircle } from 'lucide-react';
import { uploadImage } from '../services/api';

interface ImageUploadProps {
  label?: string;
  value?: string;
  onChange: (imageUrl: string | undefined) => void;
  helperText?: string;
}

export function ImageUpload({
  label = 'Supporting Photograph',
  value,
  onChange,
  helperText = 'Images are uploaded securely to Cloudinary. JPG, PNG or WebP up to 5 MB.',
}: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | undefined>();
  const [uploading, setUploading] = useState(false);

  const handleFile = async (file?: File) => {
    setError(null);
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Please select a JPG, PNG, or WebP image file.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be 5 MB or smaller.');
      return;
    }

    const localPreview = URL.createObjectURL(file);
    setPreview(localPreview);
    setUploading(true);
    try {
      const uploaded = await uploadImage(file);
      onChange(uploaded.url);
      setPreview(undefined);
      URL.revokeObjectURL(localPreview);
    } catch (uploadError) {
      URL.revokeObjectURL(localPreview);
      setPreview(undefined);
      setError(uploadError instanceof Error ? uploadError.message : 'Image upload failed. Please try again.');
      if (inputRef.current) inputRef.current.value = '';
    } finally {
      setUploading(false);
    }
  };

  const displayedImage = preview || value;

  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-semibold text-[#1b2638]">{label}</label>
      {displayedImage ? (
        <div className="relative overflow-hidden rounded-sm border border-[#dce4ec] bg-slate-100">
          <img src={displayedImage} alt="Uploaded preview" referrerPolicy="no-referrer" className="h-44 w-full object-cover" />
          <div className="flex items-center justify-between border-t border-[#dce4ec] bg-white px-3 py-2">
            <span className="flex items-center gap-1.5 text-xs text-[#5e7184]">
              {uploading ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <ImageIcon className="h-3.5 w-3.5" />}
              {uploading ? 'Uploading to Cloudinary…' : 'Image uploaded successfully'}
            </span>
            {!uploading && <button type="button" onClick={() => {
              onChange(undefined);
              setPreview(undefined);
              if (inputRef.current) inputRef.current.value = '';
            }} className="flex items-center gap-1 whitespace-nowrap text-xs font-medium text-rose-700 hover:text-rose-900">
              <X className="h-3.5 w-3.5" /> Remove
            </button>}
          </div>
        </div>
      ) : (
        <button type="button" disabled={uploading} onClick={() => inputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); void handleFile(e.dataTransfer.files?.[0]); }}
          className="flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-sm border border-dashed border-[#a3b5c4] bg-[#f8fafc] px-4 py-7 transition-colors hover:border-[#1b2638] hover:bg-white disabled:cursor-wait disabled:opacity-60">
          {uploading ? <LoaderCircle className="h-5 w-5 animate-spin text-[#637d91]" /> : <Upload className="h-5 w-5 text-[#637d91]" />}
          <span className="text-sm font-medium text-[#1b2638]">{uploading ? 'Uploading image…' : 'Click to attach or drag a photograph here'}</span>
          <span className="text-[11px] text-[#5e7184]">PNG, JPG, or WebP up to 5 MB</span>
        </button>
      )}
      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" disabled={uploading}
        onChange={(e) => { void handleFile(e.target.files?.[0]); }} />
      {error ? <p className="text-xs text-rose-600">{error}</p> : <p className="text-[11px] italic text-[#5e7184]">{helperText}</p>}
    </div>
  );
}
