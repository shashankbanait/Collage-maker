import Konva from 'konva';
import type { ExportOptions } from '../types';

/**
 * Export the collage canvas as an image file (without outline/border)
 */
export async function exportCollage(
  stage: Konva.Stage | null,
  options: ExportOptions = {
    format: 'png',
    quality: 1,
    scale: 1,
  }
): Promise<void> {
  if (!stage) {
    console.error('Stage is not initialized');
    return;
  }

  try {
    // Get all layers and temporarily hide transformers/borders
    const layers = stage.getLayers();
    const layer = layers[0];
    if (!layer) return;

    // Get all shapes and hide any transformer elements
    const children = layer.children || [];
    const transformers = children.filter(
      (child) => child.className === 'Transformer'
    );

    // Hide transformers temporarily
    transformers.forEach((t) => t.hide());

    // Export without outline by using the layer instead of stage
    const dataURL = layer.toDataURL({
      mimeType: `image/${options.format}`,
      quality: options.quality,
      pixelRatio: options.scale,
      x: 0,
      y: 0,
      width: stage.width(),
      height: stage.height(),
    });

    // Show transformers again
    transformers.forEach((t) => t.show());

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

/**
 * Convert File to base64 data URL
 */
export function fileToDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * Validate if file is a supported image
 */
export function isValidImageFile(file: File): boolean {
  const validTypes = ['image/png', 'image/jpeg', 'image/jpg'];
  return validTypes.includes(file.type) && file.size < 10 * 1024 * 1024; // 10MB limit
}
