# 🚀 Quick Start Guide - Collage Maker

## Getting Started in 3 Steps

### 1. **Start the Dev Server**
```bash
cd "d:\collage maker"
npm run dev
```
Open `http://localhost:5173/` in your browser.

### 2. **Upload Images**
- Click **"+ Upload Images"** button
- Select multiple PNG/JPG files from your device
- Images will appear in the canvas and thumbnail list

### 3. **Customize & Export**
- **Choose Layout**: Grid, Mosaic, or Freeform
- **Adjust Settings**: Spacing, background color, canvas size
- **Arrange Images**: Drag, resize, rotate directly on canvas
- **Download**: Click **"⬇️ Download Collage"** as PNG or JPEG

---

## 🎮 Canvas Controls

| Action | Control |
|--------|---------|
| **Select Image** | Click on image |
| **Move Image** | Drag image |
| **Resize** | Drag corner/edge handles |
| **Rotate** | Drag top-center handle |
| **Remove Image** | Click ✕ on thumbnail |

---

## ⚙️ Layout Options

### Grid Layout
- Uniform grid with equal spacing
- Perfect for uniform-sized photos
- Adjustable rows/columns based on count

### Mosaic Layout
- Pinterest-style varying heights
- Great for variety in aspect ratios
- Professional collage look

### Freeform Layout
- Artistic random positioning
- Slight rotation for visual interest
- Creative freedom

---

## 📥 Import & Export

### Supported Formats
- **Import**: PNG, JPEG/JPG (max 10MB per file)
- **Export**: PNG (lossless) or JPEG (compressed)

### Export Tips
- Use **PNG** for highest quality
- Use **JPEG** for smaller file size
- Adjust quality slider for JPEG
- Filenames include timestamp for easy organization

---

## 🛠️ Tips & Tricks

1. **Resize Canvas**: Adjust width/height in settings before adding images
2. **Batch Upload**: Select multiple files at once for faster upload
3. **Color Matching**: Pick background color to match your images
4. **Spacing Control**: Use spacing slider for professional look (10-20px recommended)
5. **Clear All**: Remove all images at once with the "Clear All" button

---

## 📦 Build for Production

```bash
npm run build
```
Creates optimized build in `dist/` folder.

Deploy to:
- Vercel
- Netlify
- GitHub Pages
- Any static hosting service

---

## 🔧 Development

**Project Structure:**
```
src/
├── components/    # UI components
├── types/         # TypeScript definitions
├── utils/         # Helper functions
├── styles/        # Component styles
└── App.tsx        # Main component
```

**Key Files to Understand:**
- `App.tsx` - Main state management
- `layoutCalculator.ts` - Layout algorithms
- `Canvas.tsx` - Konva canvas rendering
- `exportUtils.ts` - Image export logic

---

## 🐛 Common Issues

**Q: Images look blurry when exported**
- A: Use PNG format instead of JPEG for lossless quality

**Q: Canvas won't render**
- A: Make sure images are loaded. Check browser console for errors.

**Q: Export button disabled**
- A: You need to add at least one image first.

**Q: Changes not visible in browser**
- A: Vite has HMR enabled. Files auto-reload on save.

---

## 📚 Learn More

- [Konva.js Docs](https://konvajs.org/)
- [React Docs](https://react.dev/)
- [TypeScript Docs](https://www.typescriptlang.org/)
- [Vite Docs](https://vitejs.dev/)

---

**Happy Creating! 🎨**
