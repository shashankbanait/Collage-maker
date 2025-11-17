# 📖 Code Examples & Integration Guide

## Core Concepts

### 1. Image Upload Example

```typescript
// From ImageUpload.tsx
const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
  const files = Array.from(event.target.files || []);
  
  // Validate and convert files
  const newImages: CollageImage[] = await Promise.all(
    files.map(async (file) => ({
      id: `img-${Date.now()}-${Math.random()}`,
      src: await fileToDataURL(file),  // Convert to base64
      x: 0,
      y: 0,
      width: 200,
      height: 200,
      rotation: 0,
      zIndex: Math.floor(Math.random() * 1000),
    }))
  );

  onImagesAdded(newImages);
};
```

### 2. Canvas Image Element Example

```typescript
// From Canvas.tsx - Individual image with transformer
const ImageElement: React.FC<ImageElementProps> = ({ image, onUpdate }) => {
  const imageRef = useRef<Konva.Image>(null);
  const transformerRef = useRef<Konva.Transformer>(null);

  const handleTransformEnd = () => {
    if (imageRef.current) {
      const node = imageRef.current;
      const scaleX = node.scaleX();
      const scaleY = node.scaleY();

      onUpdate(image.id, {
        x: node.x(),
        y: node.y(),
        width: Math.max(30, node.width() * scaleX),
        height: Math.max(30, node.height() * scaleY),
        rotation: node.rotation(),
      });

      // Reset scale to 1 (Konva best practice)
      node.scaleX(1);
      node.scaleY(1);
    }
  };

  return (
    <>
      <KonvaImage
        ref={imageRef}
        image={imgElement}
        x={image.x}
        y={image.y}
        width={image.width}
        height={image.height}
        rotation={image.rotation}
        draggable
        onDragEnd={handleDragEnd}
      />
      <Transformer
        ref={transformerRef}
        onTransformEnd={handleTransformEnd}
      />
    </>
  );
};
```

### 3. Layout Algorithm Example

```typescript
// From layoutCalculator.ts - Grid layout
export function calculateGridLayout(
  images: CollageImage[],
  settings: CollageSettings
): CollageImage[] {
  if (images.length === 0) return [];

  const { canvasWidth, canvasHeight, spacing } = settings;
  
  // Calculate grid dimensions
  const cols = Math.ceil(Math.sqrt(images.length));
  const rows = Math.ceil(images.length / cols);

  const itemWidth = (canvasWidth - spacing * (cols + 1)) / cols;
  const itemHeight = (canvasHeight - spacing * (rows + 1)) / rows;

  // Position each image
  return images.map((img, idx) => {
    const row = Math.floor(idx / cols);
    const col = idx % cols;

    return {
      ...img,
      x: spacing + col * (itemWidth + spacing),
      y: spacing + row * (itemHeight + spacing),
      width: itemWidth,
      height: itemHeight,
      rotation: 0,
    };
  });
}
```

### 4. Export Example

```typescript
// From exportUtils.ts
export async function exportCollage(
  stage: Konva.Stage | null,
  options: ExportOptions = {
    format: 'png',
    quality: 1,
    scale: 1,
  }
): Promise<void> {
  if (!stage) return;

  try {
    // Convert canvas to data URL
    const dataURL = stage.toDataURL({
      mimeType: `image/${options.format}`,
      quality: options.quality,
      pixelRatio: options.scale,
    });

    // Create download link
    const link = document.createElement('a');
    link.href = dataURL;
    link.download = `collage-${Date.now()}.${options.format}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } catch (error) {
    console.error('Error exporting collage:', error);
    throw new Error('Failed to export collage');
  }
}
```

---

## State Management Pattern

### Main App State

```typescript
// From App.tsx
function App() {
  const stageRef = useRef<Konva.Stage>(null);
  const [images, setImages] = React.useState<CollageImage[]>([]);
  const [settings, setSettings] = React.useState<CollageSettings>({
    layout: 'grid',
    backgroundColor: '#ffffff',
    spacing: 10,
    canvasWidth: 800,
    canvasHeight: 600,
  });

  // Handle images added
  const handleImagesAdded = (newImages: CollageImage[]) => {
    const updatedImages = [...images, ...newImages];
    const layoutedImages = applyLayout(updatedImages, settings);
    setImages(layoutedImages);
  };

  // Handle image update (drag, resize, rotate)
  const handleImageUpdate = (id: string, updates: Partial<CollageImage>) => {
    setImages((prevImages) =>
      prevImages.map((img) => 
        img.id === id ? { ...img, ...updates } : img
      )
    );
  };

  // Handle settings change
  const handleSettingsChange = (newSettings: Partial<CollageSettings>) => {
    const updatedSettings = { ...settings, ...newSettings };
    setSettings(updatedSettings);

    if (images.length > 0) {
      const layoutedImages = applyLayout(images, updatedSettings);
      setImages(layoutedImages);
    }
  };

  return (
    <div className="app">
      <Canvas
        images={images}
        settings={settings}
        onImageUpdate={handleImageUpdate}
        stageRef={stageRef}
      />
      <SettingsPanel
        settings={settings}
        onSettingsChange={handleSettingsChange}
      />
      {/* ... other components ... */}
    </div>
  );
}
```

---

## Component Props Pattern

### Base Component Props

```typescript
interface CanvasProps {
  images: CollageImage[];
  settings: CollageSettings;
  onImageUpdate: (id: string, updates: Partial<CollageImage>) => void;
  stageRef: React.MutableRefObject<Konva.Stage | null>;
}

interface ImageUploadProps {
  onImagesAdded: (images: CollageImage[]) => void;
}

interface SettingsPanelProps {
  settings: CollageSettings;
  onSettingsChange: (settings: Partial<CollageSettings>) => void;
}

interface ExportControlsProps {
  stageRef: React.MutableRefObject<Konva.Stage | null>;
  hasImages: boolean;
}

interface ImageListProps {
  images: CollageImage[];
  onImageRemove: (id: string) => void;
  onClearAll: () => void;
}
```

---

## CSS Styling Patterns

### Component Styling Template

```css
/* Component Container */
.component-name {
  background: #f8f9fa;
  padding: 16px;
  border-radius: 8px;
  border: 1px solid #e9ecef;
}

/* Heading */
.component-name h3 {
  margin: 0 0 16px 0;
  font-size: 16px;
  color: #2c3e50;
  font-weight: 600;
}

/* Form Groups */
.component-name label {
  display: block;
  margin-bottom: 6px;
  font-size: 13px;
  font-weight: 500;
  color: #495057;
}

/* Buttons */
.component-name button {
  width: 100%;
  padding: 12px 16px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.component-name button:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 12px rgba(102, 126, 234, 0.6);
}

.component-name button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
```

---

## File Conversion Utilities

### Convert File to Base64

```typescript
export function fileToDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
```

### Validate Image File

```typescript
export function isValidImageFile(file: File): boolean {
  const validTypes = ['image/png', 'image/jpeg', 'image/jpg'];
  const maxSize = 10 * 1024 * 1024; // 10MB
  return validTypes.includes(file.type) && file.size < maxSize;
}
```

---

## TypeScript Interfaces

### Core Interfaces

```typescript
export interface CollageImage {
  id: string;           // Unique identifier
  src: string;          // Base64 image data URL
  x: number;            // X position on canvas
  y: number;            // Y position on canvas
  width: number;        // Width in pixels
  height: number;       // Height in pixels
  rotation: number;     // Rotation angle in degrees
  zIndex: number;       // Stacking order
}

export type LayoutType = 'grid' | 'mosaic' | 'freeform';

export interface CollageSettings {
  layout: LayoutType;
  backgroundColor: string;  // CSS color
  spacing: number;          // Pixels
  canvasWidth: number;      // Pixels
  canvasHeight: number;     // Pixels
}

export interface ExportOptions {
  format: 'png' | 'jpeg';
  quality: number;      // 0.1 to 1.0
  scale: number;        // Pixel ratio
}
```

---

## Event Handling Patterns

### Drag Event Handler

```typescript
const handleDragEnd = (e: Konva.KonvaEventObject<DragEvent>) => {
  onUpdate(image.id, {
    x: e.target.x(),
    y: e.target.y(),
  });
};
```

### Transform Event Handler

```typescript
const handleTransformEnd = () => {
  if (imageRef.current) {
    const node = imageRef.current;
    const scaleX = node.scaleX();
    const scaleY = node.scaleY();

    onUpdate(image.id, {
      x: node.x(),
      y: node.y(),
      width: Math.max(30, node.width() * scaleX),
      height: Math.max(30, node.height() * scaleY),
      rotation: node.rotation(),
    });

    node.scaleX(1);
    node.scaleY(1);
  }
};
```

### Click/Tap Event Handler

```typescript
onClick={() => transformerRef.current?.nodes([imageRef.current!])}
onTap={() => transformerRef.current?.nodes([imageRef.current!])}
```

---

## Responsive Design Patterns

### Sidebar Layout

```css
.sidebar {
  width: 300px;
  background: white;
  border-radius: 12px;
  padding: 16px;
  overflow-y: auto;
}

@media (max-width: 1024px) {
  .sidebar {
    width: 100%;
    max-height: 200px;
    display: flex;
    gap: 16px;
    overflow-x: auto;
  }
}
```

---

## Common Patterns & Best Practices

### 1. Image ID Generation
```typescript
const id = `img-${Date.now()}-${Math.random()}`;
```

### 2. Initial Image State
```typescript
{
  id: 'unique-id',
  src: 'data:image/png;base64,...',
  x: 0,
  y: 0,
  width: 200,
  height: 200,
  rotation: 0,
  zIndex: 0
}
```

### 3. Settings Update Pattern
```typescript
const updatedSettings = { ...settings, ...newSettings };
setSettings(updatedSettings);
// Re-apply layout if needed
if (images.length > 0) {
  setImages(applyLayout(images, updatedSettings));
}
```

### 4. Safe Array Update
```typescript
setImages((prevImages) =>
  prevImages.map((img) =>
    img.id === targetId ? { ...img, ...updates } : img
  )
);
```

---

## Debugging Tips

### Console Logging

```typescript
// Log image state
console.log('Images:', images);

// Log settings
console.log('Settings:', settings);

// Log transformation
console.log('Image position:', {
  x: node.x(),
  y: node.y(),
  width: node.width(),
  height: node.height(),
  rotation: node.rotation(),
});
```

### React DevTools

1. Install React Developer Tools browser extension
2. Inspect component hierarchy
3. Monitor state changes in real-time

### Konva Debugging

```typescript
// Enable Konva debug mode
stage.on('dragstart', (e) => {
  console.log('Drag started on:', e.target);
});
```

---

## Performance Optimization

### Memoization

```typescript
import { memo } from 'react';

const ImageElement = memo(({ image, onUpdate }: ImageElementProps) => {
  // Component code
});
```

### useCallback for Stable References

```typescript
const handleImageUpdate = useCallback(
  (id: string, updates: Partial<CollageImage>) => {
    setImages((prevImages) =>
      prevImages.map((img) =>
        img.id === id ? { ...img, ...updates } : img
      )
    );
  },
  []
);
```

---

## Testing Patterns

### Testing Image Upload

```typescript
// test.ts
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

test('uploads images', async () => {
  render(<ImageUpload onImagesAdded={mockCallback} />);
  
  const button = screen.getByText(/Upload Images/i);
  await userEvent.click(button);
  
  // Assert file dialog opens
});
```

---

**For more details, refer to component files in `src/components/`**
