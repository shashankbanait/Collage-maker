# 🚀 Deployment Guide

## Building for Production

```bash
npm run build
```

This creates an optimized production build in the `dist/` folder.

---

## Deployment Options

### 1. **Vercel** (Recommended - Easiest)

#### Via CLI
```bash
npm install -g vercel
vercel
```

#### Via Git (Recommended)
1. Push code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Click "New Project"
4. Select your repository
5. Click "Deploy"

**Vercel automatically:**
- Detects Vite configuration
- Builds on every push
- Deploys to CDN
- Provides free HTTPS

---

### 2. **Netlify**

#### Via Git
1. Push code to GitHub
2. Go to [netlify.com](https://netlify.com)
3. Click "New site from Git"
4. Connect your repository
5. Configure build:
   - Build command: `npm run build`
   - Publish directory: `dist`
6. Click "Deploy"

#### Via CLI
```bash
npm install -g netlify-cli
npm run build
netlify deploy --prod --dir=dist
```

---

### 3. **GitHub Pages**

#### Configuration

1. Update `vite.config.ts`:
```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/collage-maker/', // Replace with your repo name
})
```

2. Add deploy script to `package.json`:
```json
{
  "scripts": {
    "build": "tsc -b && vite build",
    "deploy": "npm run build && gh-pages -d dist"
  },
  "devDependencies": {
    "gh-pages": "^6.0.0"
  }
}
```

3. Deploy:
```bash
npm run deploy
```

4. Enable GitHub Pages:
   - Go to repository settings
   - Select "Deploy from a branch"
   - Choose `gh-pages` branch

---

### 4. **AWS S3 + CloudFront**

#### Setup

1. Create S3 bucket:
```bash
aws s3 mb s3://my-collage-maker
```

2. Upload build files:
```bash
npm run build
aws s3 sync dist/ s3://my-collage-maker
```

3. Create CloudFront distribution:
   - Origin: S3 bucket
   - Default root object: `index.html`
   - Error pages: Point 404 to `index.html`

4. Update DNS to CloudFront URL

---

### 5. **Docker Deployment**

#### Dockerfile

```dockerfile
# Build stage
FROM node:22-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Production stage
FROM node:22-alpine
WORKDIR /app
RUN npm install -g serve
COPY --from=build /app/dist ./dist

EXPOSE 3000
CMD ["serve", "-s", "dist", "-l", "3000"]
```

#### Build and Run

```bash
docker build -t collage-maker .
docker run -p 3000:3000 collage-maker
```

#### Docker Compose

```yaml
version: '3.8'
services:
  web:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
```

```bash
docker-compose up
```

---

## Environment Configuration

### Development
```bash
npm run dev
# Runs on http://localhost:5173
```

### Production Build
```bash
npm run build
# Optimized build in dist/
```

### Preview Production Build
```bash
npm run preview
# Preview built version locally
```

---

## Performance Optimization

### Build Analysis

```bash
npm install -D rollup-plugin-visualizer
```

Update `vite.config.ts`:
```typescript
import { visualizer } from 'rollup-plugin-visualizer';

export default defineConfig({
  plugins: [
    react(),
    visualizer({
      open: true,
      gzipSize: true,
    })
  ]
});
```

### Compression

Konva.js is large (~500KB). Consider:
1. **Lazy loading** - Load Konva only when needed
2. **Code splitting** - Already handled by Vite
3. **Image optimization** - Users provide images
4. **GZIP compression** - Enabled by all major hosts

---

## Environment Variables

### Create `.env` file

```env
VITE_APP_TITLE=Collage Maker
VITE_MAX_FILE_SIZE=10485760
VITE_MAX_IMAGES=50
```

### Use in App

```typescript
const maxFileSize = import.meta.env.VITE_MAX_FILE_SIZE;
const maxImages = import.meta.env.VITE_MAX_IMAGES;
```

### Build with Environment

```bash
VITE_APP_TITLE="My Collage App" npm run build
```

---

## SEO & Meta Tags

### Update `index.html`

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    
    <!-- Meta Tags -->
    <title>Collage Maker - Create Beautiful Collages</title>
    <meta name="description" content="Free online image collage maker. Upload photos, arrange them, and download as PNG or JPEG. No server required, 100% privacy.">
    <meta name="keywords" content="collage, maker, photo, image, online, free">
    <meta name="author" content="Your Name">
    
    <!-- Open Graph -->
    <meta property="og:title" content="Collage Maker">
    <meta property="og:description" content="Create beautiful collages in your browser">
    <meta property="og:image" content="https://your-domain.com/preview.png">
    <meta property="og:url" content="https://your-domain.com">
    
    <!-- Twitter Card -->
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="Collage Maker">
    <meta name="twitter:description" content="Create beautiful collages in your browser">
    
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <link rel="canonical" href="https://your-domain.com" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

---

## Monitoring & Analytics

### Add Google Analytics

```typescript
// src/main.tsx
import ReactGA from "react-ga4";

ReactGA.initialize("GA_TRACKING_ID");

ReactGA.send({ hitType: "pageview", page: "/", title: "Collage Maker" });
```

### Custom Events

```typescript
// Track exports
const handleExport = async () => {
  ReactGA.event({
    category: "engagement",
    action: "export",
    label: exportFormat,
  });
  // ... export logic
};
```

---

## Security Considerations

1. **No Server** ✅
   - All processing happens client-side
   - No data sent to servers
   - Privacy guaranteed

2. **HTTPS** ✅
   - Automatically provided by Vercel/Netlify
   - Required for file input access

3. **Content Security Policy**

```html
<meta http-equiv="Content-Security-Policy" 
      content="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'">
```

4. **Image Validation**
```typescript
// Already implemented in exportUtils.ts
export function isValidImageFile(file: File): boolean {
  const validTypes = ['image/png', 'image/jpeg', 'image/jpg'];
  return validTypes.includes(file.type) && file.size < 10 * 1024 * 1024;
}
```

---

## Troubleshooting Deployment

### Build Fails with "Module not found"

```bash
# Clear node_modules and reinstall
rm -r node_modules
npm install
npm run build
```

### Large Bundle Size

```bash
npm run build -- --analyze
# Review and optimize imports
```

### Images Not Loading

```bash
# Check public folder structure
# Images should be in public/
# Reference as: /image-name.png
```

### CORS Issues

```typescript
// No CORS issues since everything is client-side!
// But if adding a backend later, enable CORS:
// app.use(cors());
```

### Canvas Export Returns Blank

```typescript
// Ensure images are fully loaded before export
// Already handled in Canvas.tsx with useEffect
```

---

## Monitoring Production

### Error Tracking

```bash
npm install @sentry/react @sentry/tracing
```

Initialize in `main.tsx`:
```typescript
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: "YOUR_SENTRY_DSN",
  environment: import.meta.env.MODE,
});
```

---

## Continuous Deployment

### GitHub Actions

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '22'
      - run: npm install
      - run: npm run build
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel-args: '--prod'
```

---

## Rollback Procedures

### Vercel
- Go to Deployments tab
- Click on previous version
- Click "Redeploy"

### Netlify
- Go to Deploys tab
- Click "Restore" on previous deploy

### GitHub Pages
- Push new commit to main
- GitHub Actions automatically redeploys

---

## Performance Metrics

After deployment, check:

- **PageSpeed Insights**: https://pagespeed.web.dev/
- **Lighthouse**: DevTools > Lighthouse
- **WebPageTest**: https://www.webpagetest.org/

Target scores:
- Performance: 80+
- Accessibility: 90+
- Best Practices: 90+
- SEO: 95+

---

## Custom Domain Setup

### Vercel
```bash
vercel domains add your-domain.com
```

### Netlify
- Site Settings > Domain Management > Add Custom Domain
- Follow DNS instructions

### AWS Route 53
1. Create hosted zone
2. Add A record pointing to CloudFront
3. Update domain registrar nameservers

---

## Backup & Restore

```bash
# Backup build
cp -r dist dist-backup-$(date +%Y%m%d)

# Restore from backup
cp -r dist-backup-20240101/* dist/
```

---

**Deploy with confidence! 🚀**
