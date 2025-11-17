import React from 'react';
import Konva from 'konva';
import { exportCollage } from '../utils/exportUtils';
import type { ExportOptions } from '../types';
import '../styles/ExportControls.css';

interface ExportControlsProps {
  stageRef: React.MutableRefObject<Konva.Stage | null>;
  hasImages: boolean;
}

export const ExportControls: React.FC<ExportControlsProps> = ({
  stageRef,
  hasImages,
}) => {
  const [isExporting, setIsExporting] = React.useState(false);
  const [exportFormat, setExportFormat] = React.useState<'png' | 'jpeg'>('png');
  const [quality, setQuality] = React.useState(1);

  const handleExport = async () => {
    if (!hasImages) {
      alert('Please add images to the collage first.');
      return;
    }

    setIsExporting(true);
    try {
      const options: ExportOptions = {
        format: exportFormat,
        quality,
        scale: 1,
      };
      await exportCollage(stageRef.current, options);
    } catch (error) {
      alert('Failed to export collage. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="export-controls">
      <h3>Export</h3>

      <div className="export-group">
        <label htmlFor="format">Format:</label>
        <select
          id="format"
          value={exportFormat}
          onChange={(e) => setExportFormat(e.target.value as 'png' | 'jpeg')}
          disabled={isExporting}
        >
          <option value="png">PNG (Lossless)</option>
          <option value="jpeg">JPEG (Compressed)</option>
        </select>
      </div>

      {exportFormat === 'jpeg' && (
        <div className="export-group">
          <label htmlFor="quality">Quality ({Math.round(quality * 100)}%):</label>
          <input
            id="quality"
            type="range"
            min="0.1"
            max="1"
            step="0.1"
            value={quality}
            onChange={(e) => setQuality(parseFloat(e.target.value))}
            disabled={isExporting}
          />
        </div>
      )}

      <button
        className="export-btn"
        onClick={handleExport}
        disabled={isExporting || !hasImages}
      >
        {isExporting ? 'Exporting...' : '⬇️ Download Collage'}
      </button>
    </div>
  );
};
