
import React from 'react';
import { UploadIcon, ImageIcon } from './Icons';

interface ImageUploaderProps {
  id: string;
  label: string;
  isMandatory?: boolean;
  imagePreviewUrl: string | null;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  id,
  label,
  isMandatory = false,
  imagePreviewUrl,
  onChange,
}) => {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-300 mb-2">
        {label} {isMandatory && <span className="text-red-400">*</span>}
      </label>
      <div className="mt-1">
        <label
          htmlFor={id}
          className="relative flex justify-center items-center w-full h-48 px-6 pt-5 pb-6 border-2 border-gray-600 border-dashed rounded-md cursor-pointer hover:border-cyan-500 transition-colors bg-gray-700/50"
        >
          {imagePreviewUrl ? (
            <img
              src={imagePreviewUrl}
              alt="Preview"
              className="absolute inset-0 w-full h-full object-contain rounded-md"
            />
          ) : (
            <div className="space-y-1 text-center">
              <UploadIcon className="mx-auto h-12 w-12 text-gray-500" />
              <p className="text-sm text-gray-400">
                <span className="font-semibold text-cyan-400">Click to upload</span>
              </p>
              <p className="text-xs text-gray-500">PNG, JPG, GIF up to 10MB</p>
            </div>
          )}
          <input
            id={id}
            name={id}
            type="file"
            className="sr-only"
            accept="image/*"
            onChange={onChange}
          />
        </label>
      </div>
    </div>
  );
};
