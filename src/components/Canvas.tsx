import React, { useRef, useEffect, useState } from 'react';
import { Stage, Layer, Image as KonvaImage, Transformer } from 'react-konva';
import Konva from 'konva';
import type { CollageImage, CollageSettings } from '../types';

interface CanvasProps {
  images: CollageImage[];
  settings: CollageSettings;
  onImageUpdate: (id: string, updates: Partial<CollageImage>) => void;
  stageRef: React.MutableRefObject<Konva.Stage | null>;
}

export const Canvas: React.FC<CanvasProps> = ({
  images,
  settings,
  onImageUpdate,
  stageRef,
}) => {
  const layerRef = useRef<Konva.Layer>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const updateScale = () => {
      const container = containerRef.current;
      if (!container || !stageRef?.current) return;

      const availableWidth = container.clientWidth;
      const availableHeight = container.clientHeight;

      const desiredWidth = settings.canvasWidth;
      const desiredHeight = settings.canvasHeight;

      const newScale = Math.min(
        Math.max(availableWidth / desiredWidth, 0.5),
        Math.max(availableHeight / desiredHeight, 0.5)
      );
      setScale(newScale);

      // Apply to stage
      const stage = stageRef?.current;
      if (stage) {
        stage.scale({ x: newScale, y: newScale });
        stage.batchDraw();
      }
    };

    // Create observer to watch container size
    const ro = new (window as any).ResizeObserver(() => updateScale());
    if (containerRef.current) ro.observe(containerRef.current);
    // also call once
    updateScale();

    const onResize = () => updateScale();
    window.addEventListener('resize', onResize);
    return () => {
      if (containerRef.current) ro.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, [settings.canvasWidth, settings.canvasHeight, images, stageRef]);

  return (
    <div className="canvas-container" ref={containerRef}>
      <Stage
        ref={stageRef}
        width={settings.canvasWidth}
        height={settings.canvasHeight}
        scaleX={scale}
        scaleY={scale}
        style={{ backgroundColor: settings.backgroundColor, border: '2px solid #ccc' }}
      >
        <Layer ref={layerRef}>
          {images.map((img) => (
            <ImageElement
              key={img.id}
              image={img}
              onUpdate={onImageUpdate}
            />
          ))}
        </Layer>
      </Stage>
    </div>
  );
};

interface ImageElementProps {
  image: CollageImage;
  onUpdate: (id: string, updates: Partial<CollageImage>) => void;
}

const ImageElement: React.FC<ImageElementProps> = ({ image, onUpdate }) => {
  const imageRef = useRef<Konva.Image>(null);
  const transformerRef = useRef<Konva.Transformer>(null);
  const [imgElement, setImgElement] = React.useState<HTMLImageElement | null>(null);

  useEffect(() => {
    const img = new window.Image();
    img.onload = () => setImgElement(img);
    img.src = image.src;
  }, [image.src]);

  useEffect(() => {
    if (imageRef.current) {
      transformerRef.current?.nodes([imageRef.current]);
      transformerRef.current?.getLayer()?.batchDraw();
    }
  }, []);

  const handleDragEnd = (e: Konva.KonvaEventObject<DragEvent>) => {
    onUpdate(image.id, {
      x: e.target.x(),
      y: e.target.y(),
    });
  };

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

  return (
    <>
      {imgElement && (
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
          onClick={() => transformerRef.current?.nodes([imageRef.current!])}
          onTap={() => transformerRef.current?.nodes([imageRef.current!])}
        />
      )}
      <Transformer
        ref={transformerRef}
        onTransformEnd={handleTransformEnd}
        enabledAnchors={[
          'top-left',
          'top-right',
          'bottom-left',
          'bottom-right',
          'middle-left',
          'middle-right',
          'top-center',
          'bottom-center',
        ]}
      />
    </>
  );
};
