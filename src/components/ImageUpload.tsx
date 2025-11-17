import React, { useRef } from 'react';
import type { CollageImage } from '../types';
import { fileToDataURL, isValidImageFile } from '../utils/exportUtils';
import '../styles/ImageUpload.css';

interface ImageUploadProps {
  onImagesAdded: (images: CollageImage[]) => void;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({ onImagesAdded }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isLoading, setIsLoading] = React.useState(false);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length === 0) return;

    setIsLoading(true);
    try {
      const validFiles = files.filter(isValidImageFile);

      if (validFiles.length < files.length) {
        alert(
          `${files.length - validFiles.length} file(s) were skipped. Only PNG/JPEG files under 10MB are supported.`
        );
      }

      const newImages: CollageImage[] = await Promise.all(
        validFiles.map(async (file) => ({
          id: `img-${Date.now()}-${Math.random()}`,
          src: await fileToDataURL(file),
          x: 0,
          y: 0,
          width: 200,
          height: 200,
          rotation: 0,
          zIndex: Math.floor(Math.random() * 1000),
        }))
      );

      onImagesAdded(newImages);

      // Reset input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error) {
      console.error('Error loading images:', error);
      alert('Error loading images. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="upload-section">
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/png,image/jpeg,image/jpg"
        onChange={handleFileChange}
        disabled={isLoading}
        style={{ display: 'none' }}
      />
      <button
        className="upload-btn"
        onClick={() => fileInputRef.current?.click()}
        disabled={isLoading}
      >
        {isLoading ? 'Loading...' : '+ Upload Images'}
      </button>
    </div>
  );
};
