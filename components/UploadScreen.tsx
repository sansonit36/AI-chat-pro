import React, { useCallback, useState } from 'react';
import { ArrowUpTrayIcon } from './icons/ArrowUpTrayIcon';

interface UploadScreenProps {
  onImageUpload: (file: File) => void;
  error?: string | null;
}

const UploadScreen: React.FC<UploadScreenProps> = ({ onImageUpload, error }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onImageUpload(e.target.files[0]);
    }
  };

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLLabelElement>) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        onImageUpload(e.dataTransfer.files[0]);
      }
    },
    [onImageUpload]
  );

  const handleDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDragEnter = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  return (
    <div className="flex flex-col items-center justify-center h-[70vh]">
      <div className="w-full max-w-2xl text-center">
        <label
          htmlFor="file-upload"
          className={`relative block w-full rounded-lg border-2 border-dashed ${
            isDragging ? 'border-teal-400 bg-gray-800' : 'border-gray-600'
          } p-12 text-center hover:border-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 cursor-pointer transition-colors duration-300`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
        >
          <ArrowUpTrayIcon className="mx-auto h-12 w-12 text-gray-400" />
          <span className="mt-2 block text-sm font-medium text-gray-300">
            <span className="text-teal-400">Upload a chart</span> or drag and drop
          </span>
          <p className="text-xs text-gray-500">PNG or JPG</p>
          <input
            id="file-upload"
            name="file-upload"
            type="file"
            className="sr-only"
            accept="image/png, image/jpeg"
            onChange={handleFileChange}
          />
        </label>
        {error && <p className="mt-4 text-red-400">{error}</p>}
        <p className="mt-6 text-lg text-gray-400">
          Upload a screenshot of any forex chart to get an instant analysis from AI Chart Pro.
        </p>
      </div>
    </div>
  );
};

export default UploadScreen;