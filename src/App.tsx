import React, { useRef, useEffect } from 'react';
import Konva from 'konva';
import type { CollageImage, CollageSettings } from './types';
import { Canvas } from './components/Canvas';
import { ImageUpload } from './components/ImageUpload';
import { SettingsPanel } from './components/SettingsPanel';
import { ExportControls } from './components/ExportControls';
import { ImageList } from './components/ImageList';
import { applyLayout } from './utils/layoutCalculator';
import './App.css';

/**
 * Calculate canvas dimensions based on available screen space
 */
function getResponsiveCanvasDimensions() {
  const windowWidth = window.innerWidth;
  const windowHeight = window.innerHeight;
  
  // Very aggressive sizing - minimize everything else
  const sidebarWidth = 260; // Reduced sidebar
  const minimalPadding = 4;
  const minimalGap = 4;
  const headerHeight = 85; // Much smaller header now
  
  // Calculate available space
  let availableWidth = windowWidth - sidebarWidth - (minimalPadding * 2) - minimalGap - 8;
  let availableHeight = windowHeight - headerHeight - (minimalPadding * 2) - 8;
  
  // Mobile/Tablet: Full width
  if (windowWidth < 1024) {
    availableWidth = windowWidth - (minimalPadding * 2) - 8;
  }
  
  // Use 16:10 aspect ratio, prioritize width
  const aspectRatio = 1.6;
  let canvasWidth = Math.max(availableWidth, 1000);
  let canvasHeight = canvasWidth / aspectRatio;
  
  // If too tall, constrain to height
  if (canvasHeight > availableHeight) {
    canvasHeight = Math.max(availableHeight - 8, 600);
    canvasWidth = canvasHeight * aspectRatio;
  }
  
  // Round to nearest 10px
  canvasWidth = Math.round(canvasWidth / 10) * 10;
  canvasHeight = Math.round(canvasHeight / 10) * 10;
  
  return { canvasWidth, canvasHeight };
}

function App() {
  const stageRef = useRef<Konva.Stage>(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = React.useState(false);
  const [images, setImages] = React.useState<CollageImage[]>([]);
  
  const initialDimensions = getResponsiveCanvasDimensions();
  const [settings, setSettings] = React.useState<CollageSettings>({
    layout: 'grid',
    backgroundColor: '#ffffff',
    spacing: 10,
    canvasWidth: initialDimensions.canvasWidth,
    canvasHeight: initialDimensions.canvasHeight,
  });

  /**
   * Handle window resize to make canvas responsive
   */
  useEffect(() => {
    const handleResize = () => {
      const newDimensions = getResponsiveCanvasDimensions();
      setSettings((prevSettings) => ({
        ...prevSettings,
        canvasWidth: newDimensions.canvasWidth,
        canvasHeight: newDimensions.canvasHeight,
      }));
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  /**
   * Add new images to the collage
   */
  const handleImagesAdded = (newImages: CollageImage[]) => {
    const updatedImages = [...images, ...newImages];
    const layoutedImages = applyLayout(updatedImages, settings);
    setImages(layoutedImages);
  };

  /**
   * Update an image's properties
   */
  const handleImageUpdate = (id: string, updates: Partial<CollageImage>) => {
    setImages((prevImages) =>
      prevImages.map((img) => (img.id === id ? { ...img, ...updates } : img))
    );
  };

  /**
   * Remove a single image
   */
  const handleImageRemove = (id: string) => {
    setImages((prevImages) => prevImages.filter((img) => img.id !== id));
  };

  /**
   * Clear all images
   */
  const handleClearAll = () => {
    if (window.confirm('Are you sure you want to clear all images?')) {
      setImages([]);
    }
  };

  /**
   * Handle settings change and re-apply layout
   */
  const handleSettingsChange = (newSettings: Partial<CollageSettings>) => {
    const updatedSettings = { ...settings, ...newSettings };
    setSettings(updatedSettings);

    // Re-apply layout when settings change
    if (images.length > 0) {
      const layoutedImages = applyLayout(images, updatedSettings);
      setImages(layoutedImages);
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>🎨 Collage Maker</h1>
        <p>Create beautiful collages right in your browser</p>
        <button
          className="sidebar-toggle"
          onClick={() => setIsSidebarCollapsed((s) => !s)}
          aria-label="Toggle sidebar"
        >
          {isSidebarCollapsed ? 'Open Sidebar' : 'Hide Sidebar'}
        </button>
      </header>

      <div className={`app-container ${isSidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
        {/* Sidebar */}
        <aside className={`sidebar ${isSidebarCollapsed ? 'collapsed' : ''}`}>
          <ImageUpload onImagesAdded={handleImagesAdded} />

          <SettingsPanel
            settings={settings}
            onSettingsChange={handleSettingsChange}
          />

          <ExportControls stageRef={stageRef} hasImages={images.length > 0} />

          <ImageList
            images={images}
            onImageRemove={handleImageRemove}
            onClearAll={handleClearAll}
          />
        </aside>

        {/* Main Canvas */}
        <main className="main-content">
          <Canvas
            images={images}
            settings={settings}
            onImageUpdate={handleImageUpdate}
            stageRef={stageRef}
          />
        </main>
      </div>
    </div>
  );
}

export default App;
