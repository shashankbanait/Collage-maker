/**
 * Type definitions for the Collage Maker app
 */

export interface CollageImage {
  id: string;
  src: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  zIndex: number;
}

export type LayoutType = 'grid' | 'mosaic' | 'freeform' | 'circle' | 'diagonal' | 'spiral' | 'rows' | 'columns';

export interface CollageSettings {
  layout: LayoutType;
  backgroundColor: string;
  spacing: number;
  canvasWidth: number;
  canvasHeight: number;
}

export interface ExportOptions {
  format: 'png' | 'jpeg';
  quality: number;
  scale: number;
}
