import React from 'react';
import type { CollageSettings, LayoutType } from '../types';
import '../styles/SettingsPanel.css';

interface SettingsPanelProps {
  settings: CollageSettings;
  onSettingsChange: (settings: Partial<CollageSettings>) => void;
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({
  settings,
  onSettingsChange,
}) => {
  return (
    <div className="settings-panel">
      <h3>Settings</h3>

      {/* Layout Selection */}
      <div className="setting-group">
        <label htmlFor="layout">Layout:</label>
        <select
          id="layout"
          value={settings.layout}
          onChange={(e) =>
            onSettingsChange({ layout: e.target.value as LayoutType })
          }
        >
          <option value="grid">Grid (Uniform)</option>
          <option value="mosaic">Mosaic (Pinterest Style)</option>
          <option value="freeform">Freeform (Artistic)</option>
          <option value="circle">Circle (Ring Pattern)</option>
          <option value="diagonal">Diagonal (Tilted)</option>
          <option value="spiral">Spiral (Swirl)</option>
          <option value="rows">Rows (Horizontal)</option>
          <option value="columns">Columns (Vertical)</option>
        </select>
      </div>

      {/* Background Color */}
      <div className="setting-group">
        <label htmlFor="bgColor">Background Color:</label>
        <div className="color-picker-wrapper">
          <input
            id="bgColor"
            type="color"
            value={settings.backgroundColor}
            onChange={(e) =>
              onSettingsChange({ backgroundColor: e.target.value })
            }
          />
        </div>
      </div>

      {/* Spacing */}
      <div className="setting-group">
        <label htmlFor="spacing">Spacing ({settings.spacing}px):</label>
        <input
          id="spacing"
          type="range"
          min="0"
          max="50"
          value={settings.spacing}
          onChange={(e) =>
            onSettingsChange({ spacing: parseInt(e.target.value) })
          }
        />
      </div>

      {/* Canvas Dimensions */}
      <div className="setting-group">
        <label>Canvas Size:</label>
        <div className="dimension-inputs">
          <div>
            <label htmlFor="width">Width:</label>
            <input
              id="width"
              type="number"
              value={settings.canvasWidth}
              onChange={(e) =>
                onSettingsChange({ canvasWidth: parseInt(e.target.value) || 800 })
              }
              min="400"
              max="2000"
            />
          </div>
          <div>
            <label htmlFor="height">Height:</label>
            <input
              id="height"
              type="number"
              value={settings.canvasHeight}
              onChange={(e) =>
                onSettingsChange({ canvasHeight: parseInt(e.target.value) || 600 })
              }
              min="400"
              max="2000"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
