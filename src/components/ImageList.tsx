import React from 'react';
import type { CollageImage } from '../types';
import '../styles/ImageList.css';

interface ImageListProps {
  images: CollageImage[];
  onImageRemove: (id: string) => void;
  onClearAll: () => void;
}

export const ImageList: React.FC<ImageListProps> = ({
  images,
  onImageRemove,
  onClearAll,
}) => {
  if (images.length === 0) {
    return (
      <div className="image-list">
        <p className="empty-state">No images yet. Upload some to get started!</p>
      </div>
    );
  }

  return (
    <div className="image-list">
      <div className="image-list-header">
        <h3>Images ({images.length})</h3>
        {images.length > 0 && (
          <button className="clear-all-btn" onClick={onClearAll}>
            Clear All
          </button>
        )}
      </div>

      <div className="image-thumbnails">
        {images.map((img) => (
          <div key={img.id} className="thumbnail-item">
            <img
              src={img.src}
              alt="thumbnail"
              className="thumbnail-image"
            />
            <button
              className="remove-btn"
              onClick={() => onImageRemove(img.id)}
              title="Remove image"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
