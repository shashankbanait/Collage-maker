# 🎨 Collage Maker

A modern, fully client-side image collage maker built with React, TypeScript, and Konva.js. Create beautiful collages directly in your browser with no server required!

## ✨ Features

- ✅ **Multiple Image Upload** - Upload PNG/JPG images (up to 10MB each)
- ✅ **Predefined Layouts** - Choose from Grid, Mosaic, or Freeform layouts
- ✅ **Full Canvas Control** - Drag, resize, and rotate images freely
- ✅ **Customizable Styling** - Adjust spacing and background color
- ✅ **Export Functionality** - Download your collage as PNG or JPEG
- ✅ **100% Client-Side** - No server, no database, completely private
- ✅ **Responsive Design** - Works on desktop and tablet devices

## 🚀 Getting Started

### Prerequisites

- Node.js v22.20.0 or higher
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

The app will be available at `http://localhost:5173/`

## 📁 Project Structure

```
src/
├── components/          # React components
│   ├── Canvas.tsx       # Main canvas with Konva.js
│   ├── ImageUpload.tsx  # Image file upload
│   ├── SettingsPanel.tsx    # Layout & style settings
│   ├── ExportControls.tsx   # Export buttons
│   └── ImageList.tsx    # Uploaded images preview
├── hooks/              # Custom React hooks
├── styles/             # Component-specific CSS
├── types/              # TypeScript interfaces
├── utils/
│   ├── layoutCalculator.ts  # Layout algorithms
│   └── exportUtils.ts   # Image export utilities
├── App.tsx             # Main application component
├── App.css             # Main styles
└── main.tsx            # Entry point
```

## 🛠️ Key Technologies

- **React 19** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Konva.js** - Canvas manipulation
- **React Konva** - React wrapper for Konva.js

## 📋 Component Documentation

### Canvas Component (`Canvas.tsx`)
Renders the main Konva stage with draggable, resizable, and rotatable images.

**Props:**
- `images` - Array of CollageImage objects
- `settings` - CollageSettings configuration
- `onImageUpdate` - Callback when image properties change
- `stageRef` - Reference to Konva stage

**Features:**
- Click to select images
- Drag to move images
- Resize using corner/edge handles
- Rotate using top center handle
- Multi-select with transformer

### ImageUpload Component (`ImageUpload.tsx`)
Handles image file selection and validation.

**Props:**
- `onImagesAdded` - Callback with new CollageImage objects

**Features:**
- Accept PNG/JPEG files
- 10MB file size limit
- Multiple file selection
- File validation

### SettingsPanel Component (`SettingsPanel.tsx`)
Controls layout, spacing, and canvas dimensions.

**Props:**
- `settings` - Current CollageSettings
- `onSettingsChange` - Callback to update settings

**Options:**
- **Layout**: Grid, Mosaic, Freeform
- **Background Color**: Color picker
- **Spacing**: 0-50px range
- **Canvas Size**: Width and height controls

### ExportControls Component (`ExportControls.tsx`)
Export the collage as PNG or JPEG.

**Props:**
- `stageRef` - Reference to Konva stage
- `hasImages` - Whether there are images to export

**Options:**
- PNG (lossless)
- JPEG (with quality slider)

### ImageList Component (`ImageList.tsx`)
Display thumbnails of uploaded images with remove buttons.

**Props:**
- `images` - Array of CollageImage objects
- `onImageRemove` - Remove single image callback
- `onClearAll` - Clear all images callback

## 🎯 Layout Algorithms

### Grid Layout
Arranges images in a uniform grid with equal spacing.

```typescript
calculateGridLayout(images, settings) → CollageImage[]
```

### Mosaic Layout
Creates a Pinterest-style layout with varied image sizes.

```typescript
calculateMosaicLayout(images, settings) → CollageImage[]
```

### Freeform Layout
Randomly positions images with slight rotation for artistic effect.

```typescript
calculateFreeformLayout(images, settings) → CollageImage[]
```

## 💾 Export Functionality

### Export to Image
```typescript
exportCollage(stage, {
  format: 'png' | 'jpeg',
  quality: 0.1 - 1.0,
  scale: 1
}) → Promise<void>
```

Exports the canvas as a downloadable image file with timestamp in filename.

## 📦 Type Definitions

```typescript
interface CollageImage {
  id: string;              // Unique identifier
  src: string;             // Base64 image data
  x: number;              // X position
  y: number;              // Y position
  width: number;          // Width in pixels
  height: number;         // Height in pixels
  rotation: number;       // Rotation in degrees
  zIndex: number;         // Stacking order
}

type LayoutType = 'grid' | 'mosaic' | 'freeform';

interface CollageSettings {
  layout: LayoutType;
  backgroundColor: string;
  spacing: number;
  canvasWidth: number;
  canvasHeight: number;
}

interface ExportOptions {
  format: 'png' | 'jpeg';
  quality: number;
  scale: number;
}
```

## 🎨 Customization Guide

### Add a New Layout

1. Create layout function in `utils/layoutCalculator.ts`:
```typescript
export function calculateCustomLayout(
  images: CollageImage[],
  settings: CollageSettings
): CollageImage[] {
  // Your layout logic
  return positions;
}
```

2. Update `LayoutType` in `types/index.ts`:
```typescript
type LayoutType = 'grid' | 'mosaic' | 'freeform' | 'custom';
```

3. Add to `applyLayout` in `layoutCalculator.ts`:
```typescript
case 'custom':
  return calculateCustomLayout(images, settings);
```

4. Add option in `SettingsPanel.tsx`:
```tsx
<option value="custom">Custom Layout</option>
```

### Change Color Theme

Update colors in CSS files:
- Primary gradient: `linear-gradient(135deg, #667eea 0%, #764ba2 100%)`
- Export button: `linear-gradient(135deg, #f093fb 0%, #f5576c 100%)`

## 🚀 Performance Tips

1. **Image Compression**: Resize images before uploading for better performance
2. **Limit Image Count**: Best performance with 20-30 images
3. **Canvas Size**: Larger canvas sizes may impact responsiveness
4. **Export Quality**: JPEG at 0.7 quality provides good balance

## 🐛 Troubleshooting

### Large Canvas Not Exporting
- Reduce canvas dimensions or enable JPEG compression
- Check browser memory usage

### Images Not Loading
- Verify file format (PNG/JPEG only)
- Check file size (max 10MB)
- Clear browser cache

### Blurry Export
- Use PNG format for lossless quality
- Increase image resolution before uploading

## 📱 Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari 14+, Chrome Android)

## 📄 License

MIT License - Feel free to use this for personal or commercial projects!

## 🤝 Contributing

Feel free to submit issues and enhancement requests!

---

**Made with ❤️ using React + Konva.js**
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
