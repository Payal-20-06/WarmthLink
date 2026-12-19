import React, { useRef, useState } from 'react';
import { Image as ImageIcon, Upload, X } from 'lucide-react';

interface ImageUploadProps {
  label?: string;
  value?: string;
  onChange: (previewUrl: string | undefined) => void;
  helperText?: string;
}

export function ImageUpload({
  label = 'Supporting Photograph',
  value,
  onChange,
  helperText = 'Local preview only — images are not uploaded to a cloud server in demo mode.',
}: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFile = (file?: File) => {
    setError(null);
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a JPG, PNG, or WebP image file.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be smaller than 5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange(reader.result);
      }
    };
    reader.onerror = () => setError('Could not read the selected image.');
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-semibold text-[#1b2638]">{label}</label>

      {value ? (
        <div className="relative border border-[#dce4ec] rounded-sm overflow-hidden bg-slate-100">
          <img
            src={value}
            alt="Uploaded preview"
            referrerPolicy="no-referrer"
            className="w-full h-44 object-cover"
          />
          <div className="flex items-center justify-between px-3 py-2 bg-white border-t border-[#dce4ec]">
            <span className="text-xs text-[#5e7184] flex items-center gap-1.5">
              <ImageIcon className="w-3.5 h-3.5" />
              Local preview ready
            </span>
            <button
              type="button"
              onClick={() => {
                onChange(undefined);
                if (inputRef.current) inputRef.current.value = '';
              }}
              className="text-xs font-medium text-rose-700 hover:text-rose-900 flex items-center gap-1 whitespace-nowrap"
            >
              <X className="w-3.5 h-3.5" />
              Remove
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleFile(e.dataTransfer.files?.[0]);
          }}
          className="w-full border border-dashed border-[#a3b5c4] hover:border-[#1b2638] bg-[#f8fafc] hover:bg-white rounded-sm py-7 px-4 flex flex-col items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <Upload className="w-5 h-5 text-[#637d91]" />
          <span className="text-sm font-medium text-[#1b2638]">
            Click to attach or drag a photograph here
          </span>
          <span className="text-[11px] text-[#5e7184]">PNG, JPG, or WebP up to 5 MB</span>
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />

      {error ? (
        <p className="text-xs text-rose-600">{error}</p>
      ) : (
        <p className="text-[11px] text-[#5e7184] font-serif italic">{helperText}</p>
      )}
    </div>
  );
}
