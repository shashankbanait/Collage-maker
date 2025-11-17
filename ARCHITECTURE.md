# 🏗️ Architecture & Data Flow

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      React Application                       │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │              App Component (State Manager)           │   │
│  │  - images: CollageImage[]                            │   │
│  │  - settings: CollageSettings                         │   │
│  │  - stageRef: Konva.Stage                             │   │
│  └──────────────────────────────────────────────────────┘   │
│                        ▲                                      │
│        ┌───────────────┼───────────────┬──────────────┐     │
│        │               │               │              │     │
│    Component Props  Callbacks    Event Handlers   State      │
│        │               │               │              │     │
│        ▼               ▼               ▼              ▼     │
│  ┌──────────┐  ┌──────────────┐ ┌──────────────┐ ┌───┐    │
│  │ Canvas   │  │ ImageUpload  │ │ Settings     │ │ Ex│    │
│  │ (Konva)  │  │ (File Input) │ │ Panel        │ │po│    │
│  └──────────┘  └──────────────┘ └──────────────┘ │rt│    │
│       │              │                 │          │   │    │
│       └──────────┬───┴─────────────────┴────────┬─┘   │    │
│                  │                              │     │    │
│         State Updates & Callbacks       ┌───────┘     │    │
│                  │                      │             │    │
│                  ▼                      ▼             │    │
│           ┌──────────────┐      ┌──────────────┐    │    │
│           │ ImageList    │      │ Export       │    │    │
│           │ (Thumbnails) │      │ Controls     │    │    │
│           └──────────────┘      └──────────────┘    │    │
│                                                      │    │
└──────────────────────────────────────────────────────────┘
```

---

## Data Flow

### 1. Image Upload Flow

```
User clicks "Upload Images"
        │
        ▼
FileInput.onChange triggered
        │
        ▼
files: File[] selected
        │
        ▼
Validate each file:
├─ Check MIME type (PNG/JPEG)
├─ Check file size (<10MB)
└─ Convert to base64 (FileReader)
        │
        ▼
Create CollageImage objects:
{
  id: "img-${timestamp}-${random}",
  src: "data:image/png;base64,...",
  x: 0, y: 0,
  width: 200, height: 200,
  rotation: 0, zIndex: 0
}
        │
        ▼
Call handleImagesAdded(newImages)
        │
        ▼
Merge with existing images:
updatedImages = [...images, ...newImages]
        │
        ▼
Apply current layout (layoutCalculator):
layoutedImages = applyLayout(updatedImages, settings)
        │
        ▼
setImages(layoutedImages)
        │
        ▼
Canvas re-renders with new images
```

---

### 2. Canvas Manipulation Flow

```
User interacts with image on canvas
        │
        ├─── DRAG ──────────────────┐
        │                           │
        │                           ▼
        │                    onDragEnd event
        │                           │
        │                           ▼
        │                    Extract new position:
        │                    {x: node.x(), y: node.y()}
        │                           │
        │                           ▼
        │                    handleImageUpdate(id, {x, y})
        │                           │
        │                           └────────┬─────────┐
        │                                    │         │
        ├─── RESIZE/ROTATE ────────────────┐  │         │
        │                                  │  │         │
        │                                  ▼  ▼         │
        │                                      │         │
        │                          setImages(prevImages ├┘
        │                          .map(img =>
        │                            img.id === id ?
        │                              {...img, ...updates}
        │                              : img))
        │                                  │
        │                                  ▼
        │                          Canvas re-renders
        │                                  │
        └────────────────────────────────┬─┘
                                         │
                                    User sees
                                    updated image
                                    position/size/rotation
```

---

### 3. Layout Change Flow

```
User selects new layout (Grid/Mosaic/Freeform)
        │
        ▼
onChange event → select dropdown
        │
        ▼
handleSettingsChange({layout: 'mosaic'})
        │
        ▼
updatedSettings = {...settings, layout: 'mosaic'}
setSettings(updatedSettings)
        │
        ▼
Check if images exist
        │
        ├─ No images → Just update settings
        │
        └─ Has images:
                │
                ▼
        Apply layout algorithm:
        applyLayout(images, updatedSettings)
                │
                ├─ switch(updatedSettings.layout):
                │   ├─ 'grid' → calculateGridLayout()
                │   ├─ 'mosaic' → calculateMosaicLayout()
                │   └─ 'freeform' → calculateFreeformLayout()
                │
                ▼
        Get new positions for all images:
        [{
          ...img,
          x: calculated_x,
          y: calculated_y,
          width: calculated_width,
          height: calculated_height
        }]
                │
                ▼
        setImages(layoutedImages)
                │
                ▼
        Canvas re-renders with new layout
```

---

### 4. Export Flow

```
User clicks "Download Collage"
        │
        ▼
Validate:
├─ stageRef exists
└─ hasImages === true
        │
        ▼
setIsExporting(true)  [Show loading state]
        │
        ▼
exportCollage(stageRef, exportOptions) async
        │
        ▼
Convert canvas to Data URL:
stage.toDataURL({
  mimeType: `image/${format}`,  // PNG or JPEG
  quality: quality,              // 0.1 - 1.0
  pixelRatio: scale              // 1
})
        │
        ▼
Create blob from Data URL:
dataURL: "data:image/png;base64,..."
        │
        ▼
Generate filename:
`collage-${Date.now()}.${format}`
        │
        ▼
Create temporary <a> element:
link.href = dataURL
link.download = filename
        │
        ▼
Trigger download:
link.click()
        │
        ▼
Clean up:
document.body.removeChild(link)
        │
        ▼
setIsExporting(false)  [Hide loading]
        │
        ▼
Browser downloads file to user's device
```

---

## Component Hierarchy

```
<App>
├─ [state: images, settings, stageRef]
│
├─ <aside className="sidebar">
│  ├─ <ImageUpload>
│  │  └─ handleImagesAdded() callback
│  │
│  ├─ <SettingsPanel>
│  │  └─ handleSettingsChange() callback
│  │
│  ├─ <ExportControls>
│  │  └─ stageRef passed down
│  │
│  └─ <ImageList>
│     ├─ handleImageRemove() callback
│     └─ handleClearAll() callback
│
└─ <main>
   └─ <Canvas>
      ├─ images (prop)
      ├─ settings (prop)
      ├─ onImageUpdate callback
      ├─ stageRef ref
      │
      └─ <Layer>
         └─ [images.map((img) => (
              <ImageElement>
                ├─ image (prop)
                ├─ onUpdate callback
                │
                ├─ <KonvaImage>
                │  └─ Draggable with transform
                │
                └─ <Transformer>
                   └─ Resize & rotate handles
            ))]
```

---

## State Management

### App-Level State

```typescript
type AppState = {
  // Images on canvas
  images: CollageImage[];
  
  // Canvas settings
  settings: CollageSettings {
    layout: 'grid' | 'mosaic' | 'freeform',
    backgroundColor: string,
    spacing: number,
    canvasWidth: number,
    canvasHeight: number
  },
  
  // Reference to Konva stage
  stageRef: Ref<Konva.Stage>
};
```

### Local Component State

```typescript
// ImageUpload component
state = {
  isLoading: boolean
};

// ExportControls component
state = {
  isExporting: boolean,
  exportFormat: 'png' | 'jpeg',
  quality: number
};

// Canvas.ImageElement component
state = {
  imgElement: HTMLImageElement | null
};
```

---

## Data Structures

### CollageImage Object

```typescript
interface CollageImage {
  id: string;           // "img-1731766415000-0.123"
  src: string;          // "data:image/png;base64,iVBORw0KG..."
  x: number;            // 10
  y: number;            // 10
  width: number;        // 200
  height: number;       // 200
  rotation: number;     // 0 to 360
  zIndex: number;       // 0 to 1000
}
```

### CollageSettings Object

```typescript
interface CollageSettings {
  layout: LayoutType;        // 'grid'
  backgroundColor: string;   // '#ffffff'
  spacing: number;           // 10
  canvasWidth: number;       // 800
  canvasHeight: number;      // 600
}
```

### ExportOptions Object

```typescript
interface ExportOptions {
  format: 'png' | 'jpeg';  // 'png'
  quality: number;          // 1.0 (0.1-1.0)
  scale: number;            // 1 (pixel ratio)
}
```

---

## Algorithm Overview

### Grid Layout Algorithm

```
Input: images[], canvasWidth, canvasHeight, spacing

Calculate grid dimensions:
- cols = Math.ceil(sqrt(images.length))
- rows = Math.ceil(images.length / cols)

Calculate item size:
- itemWidth = (canvasWidth - spacing * (cols + 1)) / cols
- itemHeight = (canvasHeight - spacing * (rows + 1)) / rows

For each image (index i):
- row = floor(i / cols)
- col = i % cols
- position.x = spacing + col * (itemWidth + spacing)
- position.y = spacing + row * (itemHeight + spacing)
- position.width = itemWidth
- position.height = itemHeight

Output: images with positioned coordinates
```

### Mosaic Layout Algorithm

```
Input: images[], canvasWidth, canvasHeight, spacing

Set cols = 3  (variable grid columns)

For each row:
- Collect 3-4 images per row
- Calculate row height based on remaining vertical space
- Distribute width equally among images in row

Adjust position for each image:
- x = spacing + (column_index * item_width)
- y = spacing + (row_index * row_height)

Output: Pinterest-style varying height layout
```

### Freeform Layout Algorithm

```
Input: images[], canvasWidth, canvasHeight, spacing

For each image:
- Random width: 80-300px
- Random height: 80-300px
- Random x: spacing to (canvasWidth - width - spacing)
- Random y: spacing to (canvasHeight - height - spacing)
- Random rotation: -7.5 to +7.5 degrees

Output: Artistic random arrangement
```

---

## Event Flow Sequence

### Image Upload Sequence

```
1. User clicks "+ Upload Images" button
2. Hidden file input onClick triggers
3. File dialog opens
4. User selects files
5. onChange event fires
6. handleFileChange() executes
7. FileReader reads each file as base64
8. CollageImage objects created
9. onImagesAdded() callback called
10. handleImagesAdded() in App executes
11. applyLayout() calculates positions
12. setImages(layoutedImages) updates state
13. Canvas component re-renders
14. Konva stage re-draws with images
15. UI updates with thumbnails
```

### Drag & Transform Sequence

```
1. User clicks on image on canvas
2. transformer.nodes([image]) selects image
3. Transformer handles appear
4. User drags image or handle
5. Konva handles transform during drag
6. onDragEnd or onTransformEnd fires
7. handleImageUpdate() gets called
8. New position/size extracted
9. setImages() updates state with new values
10. Canvas re-renders
11. Konva stage re-draws updated image
12. Image appears at new location
```

---

## Performance Considerations

### Rendering Optimization

```
✓ Uses Konva.js (GPU-accelerated canvas)
✓ Only re-renders affected images
✓ Transformer only active on selected image
✓ Lazy image loading (HTMLImage created on demand)
✓ CSS transitions for smooth UI updates

Potential bottlenecks:
- Large canvas sizes (>2000x2000px)
- Too many images (>50 images)
- Large image file sizes (>5MB each)
- Complex transformations
```

### Memory Management

```
- Images stored as base64 in memory
- Each 5MB image ≈ 7MB in memory (base64 overhead)
- Recommended max: 20-30 images of 2MB each
- Export creates temporary canvas (may need 2x memory)
- Clear unused images to free memory
```

---

## Browser APIs Used

```
1. FileReader API
   - Read files as base64
   - Used in fileToDataURL()

2. Canvas API (via Konva.js)
   - Draw images on canvas
   - Transform images
   - Export to image file

3. Blob/DataURL
   - Convert canvas to downloadable image
   - Used in exportCollage()

4. Web Storage (future enhancement)
   - localStorage for saving settings
   - sessionStorage for temp data

5. Clipboard API (future enhancement)
   - Copy image to clipboard
   - Paste images from clipboard
```

---

## Error Handling Flow

```
File Upload Errors:
├─ Invalid MIME type → Skip file
├─ File too large → Skip file
└─ FileReader error → Show alert

Canvas Errors:
├─ Stage not initialized → Log error
├─ Image load failed → Retry or skip
└─ Transform failed → Restore state

Export Errors:
├─ Stage null → Alert user
├─ toDataURL fails → Catch error
└─ Download fails → Alert user
```

---

## Type Safety

```typescript
// All components use strict TypeScript
✓ Component props typed
✓ State values typed
✓ Callback signatures typed
✓ Event handlers typed
✓ Array/Object shapes typed
✓ Union types for states
✓ Readonly where appropriate
✓ No 'any' types
```

---

**This architecture ensures:**
- ✅ Clean separation of concerns
- ✅ Easy to test components
- ✅ Scalable and maintainable
- ✅ Type-safe throughout
- ✅ Performant rendering
- ✅ User-friendly UX
