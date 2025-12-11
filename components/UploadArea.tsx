import React, { useRef, useState } from 'react';
import { Upload, Camera, Image as ImageIcon } from 'lucide-react';

interface UploadAreaProps {
  label: string;
  subLabel: string;
  onFileSelect: (base64: string) => void;
  accept?: string;
  previewImage?: string | null;
}

export const UploadArea: React.FC<UploadAreaProps> = ({ 
  label, 
  subLabel, 
  onFileSelect, 
  accept = "image/*",
  previewImage
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const processFile = (file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      onFileSelect(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      processFile(file);
    }
  };

  return (
    <div 
      className={`relative w-full aspect-[3/4] md:aspect-square rounded-2xl border-2 border-dashed transition-all duration-300 overflow-hidden cursor-pointer group
        ${isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-400 bg-white'}
        ${previewImage ? 'border-solid border-transparent' : ''}
      `}
      onClick={() => inputRef.current?.click()}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <input 
        type="file" 
        ref={inputRef} 
        onChange={handleFileChange} 
        accept={accept} 
        className="hidden" 
      />

      {previewImage ? (
        <div className="absolute inset-0 w-full h-full">
          <img src={previewImage} alt="Preview" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <p className="text-white font-medium flex items-center gap-2">
              <Camera size={20} /> 사진 변경
            </p>
          </div>
        </div>
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 space-y-4">
          <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center text-gray-400 group-hover:scale-110 transition-transform">
             <Upload size={32} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-800">{label}</h3>
            <p className="text-sm text-gray-500 mt-1">{subLabel}</p>
          </div>
          <div className="text-xs text-gray-400 bg-gray-100 px-3 py-1 rounded-full">
            클릭 또는 드래그 앤 드롭
          </div>
        </div>
      )}
    </div>
  );
};