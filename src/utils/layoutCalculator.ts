import type { CollageImage, CollageSettings } from '../types';

/**
 * Calculate grid layout positions for images
 */
export function calculateGridLayout(
  images: CollageImage[],
  settings: CollageSettings
): CollageImage[] {
  if (images.length === 0) return [];

  const { canvasWidth, canvasHeight, spacing } = settings;
  const cols = Math.ceil(Math.sqrt(images.length));
  const rows = Math.ceil(images.length / cols);

  const itemWidth = (canvasWidth - spacing * (cols + 1)) / cols;
  const itemHeight = (canvasHeight - spacing * (rows + 1)) / rows;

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

/**
 * Calculate mosaic layout positions for images
 * Creates a Pinterest-like layout
 */
export function calculateMosaicLayout(
  images: CollageImage[],
  settings: CollageSettings
): CollageImage[] {
  if (images.length === 0) return [];

  const { canvasWidth, canvasHeight, spacing } = settings;
  const cols = 3;
  const positions: CollageImage[] = [];

  let currentY = spacing;
  let imagesInRow: number[] = [];

  for (let i = 0; i < images.length; i++) {
    imagesInRow.push(i);

    // Distribute images into rows
    const shouldBreakRow =
      imagesInRow.length === cols ||
      i === images.length - 1 ||
      (i > 0 && i % 4 === 0);

    if (shouldBreakRow) {
      const rowHeight =
        (canvasHeight - spacing * (Math.ceil(images.length / cols) + 1)) /
        Math.ceil(images.length / cols);

      imagesInRow.forEach((imgIdx, colIdx) => {
        const itemWidth = (canvasWidth - spacing * (imagesInRow.length + 1)) / imagesInRow.length;

        positions[imgIdx] = {
          ...images[imgIdx],
          x: spacing + colIdx * (itemWidth + spacing),
          y: currentY,
          width: itemWidth,
          height: rowHeight,
          rotation: 0,
        };
      });

      currentY += rowHeight + spacing;
      imagesInRow = [];
    }
  }

  return positions;
}

/**
 * Apply random arrangement for freeform layout
 */
export function calculateFreeformLayout(
  images: CollageImage[],
  settings: CollageSettings
): CollageImage[] {
  if (images.length === 0) return [];

  const { canvasWidth, canvasHeight, spacing } = settings;
  const minSize = 80;
  const maxSize = 300;

  return images.map((img) => {
    const width = minSize + Math.random() * (maxSize - minSize);
    const height = width; // Square images for freeform

    return {
      ...img,
      x: spacing + Math.random() * (canvasWidth - width - spacing * 2),
      y: spacing + Math.random() * (canvasHeight - height - spacing * 2),
      width,
      height,
      rotation: Math.random() * 15 - 7.5, // Random rotation between -7.5 and 7.5 degrees
    };
  });
}

/**
 * Calculate circle layout (images arranged in circle)
 */
export function calculateCircleLayout(
  images: CollageImage[],
  settings: CollageSettings
): CollageImage[] {
  if (images.length === 0) return [];

  const { canvasWidth, canvasHeight } = settings;
  const centerX = canvasWidth / 2;
  const centerY = canvasHeight / 2;
  const radius = Math.min(canvasWidth, canvasHeight) / 3;
  const imageSize = 120;

  return images.map((img, idx) => {
    const angle = (idx / images.length) * Math.PI * 2;
    const x = centerX + radius * Math.cos(angle) - imageSize / 2;
    const y = centerY + radius * Math.sin(angle) - imageSize / 2;

    return {
      ...img,
      x: Math.max(0, Math.min(x, canvasWidth - imageSize)),
      y: Math.max(0, Math.min(y, canvasHeight - imageSize)),
      width: imageSize,
      height: imageSize,
      rotation: (angle * 180) / Math.PI,
    };
  });
}

/**
 * Calculate diagonal layout (images arranged diagonally)
 */
export function calculateDiagonalLayout(
  images: CollageImage[],
  settings: CollageSettings
): CollageImage[] {
  if (images.length === 0) return [];

  const { canvasWidth, canvasHeight, spacing } = settings;
  const imageSize = Math.min(canvasWidth, canvasHeight) / Math.sqrt(images.length);

  return images.map((img, idx) => {
    const x = (idx * (imageSize + spacing)) % canvasWidth;
    const y = Math.floor(idx / Math.ceil(canvasWidth / (imageSize + spacing))) * (imageSize + spacing);

    return {
      ...img,
      x: Math.max(spacing, Math.min(x, canvasWidth - imageSize - spacing)),
      y: Math.max(spacing, Math.min(y, canvasHeight - imageSize - spacing)),
      width: imageSize,
      height: imageSize,
      rotation: 15,
    };
  });
}

/**
 * Calculate spiral layout (images in spiral pattern)
 */
export function calculateSpiralLayout(
  images: CollageImage[],
  settings: CollageSettings
): CollageImage[] {
  if (images.length === 0) return [];

  const { canvasWidth, canvasHeight } = settings;
  const centerX = canvasWidth / 2;
  const centerY = canvasHeight / 2;
  const imageSize = 100;

  return images.map((img, idx) => {
    const angle = idx * 0.5;
    const radius = 20 + idx * 15;
    const x = centerX + radius * Math.cos(angle) - imageSize / 2;
    const y = centerY + radius * Math.sin(angle) - imageSize / 2;

    return {
      ...img,
      x: Math.max(0, Math.min(x, canvasWidth - imageSize)),
      y: Math.max(0, Math.min(y, canvasHeight - imageSize)),
      width: imageSize,
      height: imageSize,
      rotation: (angle * 180) / Math.PI,
    };
  });
}

/**
 * Calculate rows layout (images in horizontal rows)
 */
export function calculateRowsLayout(
  images: CollageImage[],
  settings: CollageSettings
): CollageImage[] {
  if (images.length === 0) return [];

  const { canvasWidth, spacing } = settings;
  const itemsPerRow = Math.ceil(Math.sqrt(images.length));
  const itemWidth = (canvasWidth - spacing * (itemsPerRow + 1)) / itemsPerRow;
  const itemHeight = itemWidth;

  return images.map((img, idx) => {
    const row = Math.floor(idx / itemsPerRow);
    const col = idx % itemsPerRow;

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

/**
 * Calculate columns layout (images in vertical columns)
 */
export function calculateColumnsLayout(
  images: CollageImage[],
  settings: CollageSettings
): CollageImage[] {
  if (images.length === 0) return [];

  const { canvasWidth, spacing } = settings;
  const cols = Math.ceil(Math.sqrt(images.length));
  const itemWidth = (canvasWidth - spacing * (cols + 1)) / cols;
  const itemHeight = (canvasWidth - spacing * (cols + 1)) / cols;

  return images.map((img, idx) => {
    const col = Math.floor(idx / cols);
    const row = idx % cols;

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

/**
 * Apply layout based on settings
 */
export function applyLayout(
  images: CollageImage[],
  settings: CollageSettings
): CollageImage[] {
  switch (settings.layout) {
    case 'grid':
      return calculateGridLayout(images, settings);
    case 'mosaic':
      return calculateMosaicLayout(images, settings);
    case 'freeform':
      return calculateFreeformLayout(images, settings);
    case 'circle':
      return calculateCircleLayout(images, settings);
    case 'diagonal':
      return calculateDiagonalLayout(images, settings);
    case 'spiral':
      return calculateSpiralLayout(images, settings);
    case 'rows':
      return calculateRowsLayout(images, settings);
    case 'columns':
      return calculateColumnsLayout(images, settings);
    default:
      return images;
  }
}
