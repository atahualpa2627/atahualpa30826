/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { Camera, Upload, Trash2, User, Image as ImageIcon, Check } from 'lucide-react';

interface PhotoUploadProps {
  currentPhotoUrl?: string;
  onPhotoChange: (photoDataUrl: string) => void;
  label?: string;
  sublabel?: string;
  aspect?: 'square' | 'circle';
  defaultName?: string;
}

export default function PhotoUpload({
  currentPhotoUrl,
  onPhotoChange,
  label = "Foto de Perfil / Carnet",
  sublabel = "Formatos JPG, PNG, WEBP. Arrastre o haga clic para subir.",
  aspect = 'circle',
  defaultName = "Usuario"
}: PhotoUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Helper to resize and convert image to optimized base64 DataURL
  const processImageFile = (file: File) => {
    setUploadError(null);
    if (!file.type.startsWith('image/')) {
      setUploadError('El archivo seleccionado no es una imagen válida.');
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      setUploadError('La imagen es demasiado pesada (máximo 8 MB).');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = document.createElement('img');
      img.onload = () => {
        // Create canvas to resize image (max dimension 400px for optimal storage)
        const canvas = document.createElement('canvas');
        const MAX_DIM = 400;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_DIM) {
            height *= MAX_DIM / width;
            width = MAX_DIM;
          }
        } else {
          if (height > MAX_DIM) {
            width *= MAX_DIM / height;
            height = MAX_DIM;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
          onPhotoChange(dataUrl);
        }
      };
      img.onerror = () => {
        setUploadError('No se pudo procesar la imagen seleccionada.');
      };
      img.src = e.target?.result as string;
    };
    reader.onerror = () => {
      setUploadError('Error al leer el archivo.');
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processImageFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processImageFile(e.target.files[0]);
    }
  };

  const handleRemovePhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    onPhotoChange('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Fallback initial
  const initial = defaultName ? defaultName.trim().charAt(0).toUpperCase() : 'U';

  return (
    <div className="space-y-1.5 font-sans">
      <div className="flex items-center justify-between">
        <label className="block text-[11px] font-bold text-slate-700">{label}</label>
        {currentPhotoUrl && (
          <button
            type="button"
            onClick={handleRemovePhoto}
            className="text-[10px] text-rose-600 hover:text-rose-700 font-bold flex items-center gap-1 cursor-pointer transition-colors"
          >
            <Trash2 size={11} />
            <span>Quitar foto</span>
          </button>
        )}
      </div>

      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`relative p-3 border-2 border-dashed rounded-2xl cursor-pointer transition-all flex items-center gap-3.5 ${
          isDragging 
            ? 'border-indigo-500 bg-indigo-50/70 scale-[1.01]' 
            : 'border-slate-300 hover:border-indigo-400 bg-slate-50/60 hover:bg-slate-50'
        }`}
      >
        <input 
          ref={fileInputRef}
          type="file" 
          accept="image/png, image/jpeg, image/webp, image/gif"
          onChange={handleFileChange}
          className="hidden"
        />

        {/* Photo Avatar Preview */}
        <div className="relative shrink-0">
          {currentPhotoUrl ? (
            <img 
              src={currentPhotoUrl} 
              alt={defaultName} 
              className={`w-14 h-14 object-cover border-2 border-white shadow-sm ring-1 ring-slate-200 ${
                aspect === 'circle' ? 'rounded-full' : 'rounded-xl'
              }`}
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className={`w-14 h-14 bg-indigo-100 text-indigo-700 flex items-center justify-center font-extrabold text-base border-2 border-white shadow-sm ring-1 ring-slate-200 ${
              aspect === 'circle' ? 'rounded-full' : 'rounded-xl'
            }`}>
              {initial}
            </div>
          )}

          <div className="absolute -bottom-1 -right-1 p-1 bg-slate-900 text-white rounded-full shadow-sm">
            <Camera size={10} />
          </div>
        </div>

        {/* Description & Upload Prompt */}
        <div className="flex-1 min-w-0 text-left">
          <div className="flex items-center gap-1.5">
            <Upload size={13} className="text-indigo-600 shrink-0" />
            <span className="text-xs font-bold text-slate-800">
              {currentPhotoUrl ? 'Haga clic o arrastre para cambiar' : 'Subir foto desde su dispositivo'}
            </span>
          </div>
          <p className="text-[10.5px] text-slate-500 mt-0.5 leading-snug truncate">
            {sublabel}
          </p>
        </div>
      </div>

      {uploadError && (
        <p className="text-[10.5px] font-bold text-rose-600 mt-1">
          ⚠️ {uploadError}
        </p>
      )}
    </div>
  );
}
