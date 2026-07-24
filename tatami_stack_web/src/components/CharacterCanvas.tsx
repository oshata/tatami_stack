import React, { useRef, useEffect, useImperativeHandle, forwardRef, useState } from 'react';
import { FlashcardItem } from '../types';

interface CharacterCanvasProps {
  character: FlashcardItem;
  showStrokeOrder?: boolean;
}

export interface CharacterCanvasHandle {
  clear: () => void;
}

const CharacterCanvas = forwardRef<CharacterCanvasHandle, CharacterCanvasProps>(({ character, showStrokeOrder = true }, ref) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawing = useRef(false);
  const [isCanvasReady, setIsCanvasReady] = useState(false);

  const clear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  useImperativeHandle(ref, () => ({
    clear,
  }));

  useEffect(() => {
    clear();
  }, [character.char]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const parent = canvas.parentElement;
      if (parent) {
        canvas.width = parent.clientWidth;
        canvas.height = parent.clientHeight;
        setIsCanvasReady(true);
        
        // Re-apply styles after resize because resizing clears the canvas context
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.strokeStyle = '#FF3366'; // Kept the vibrant pink ink
          ctx.lineWidth = 8;           // Reverted to 8
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
        }
      }
    };

    resize();
    window.addEventListener('resize', resize);

    return () => window.removeEventListener('resize', resize);
  }, []);

  const startDrawing = (e: React.PointerEvent) => {
    isDrawing.current = true;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Ensure styles are set right before drawing just in case
    ctx.strokeStyle = '#FF3366'; 
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const rect = canvas.getBoundingClientRect();
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
  };

  const draw = (e: React.PointerEvent) => {
    if (!isDrawing.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.stroke();
  };

  const stopDrawing = () => {
    isDrawing.current = false;
  };

  return (
    <div className="relative w-full h-full flex items-center justify-center">
      
      {/* Background Guide Character */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
        <span className="text-[10rem] font-medium text-[#E2DFD8] opacity-20">
          {character.char}
        </span>
      </div>

      {/* Drawing Canvas */}
      <canvas
        ref={canvasRef}
        onPointerDown={startDrawing}
        onPointerMove={draw}
        onPointerUp={stopDrawing}
        onPointerLeave={stopDrawing}
        className="absolute inset-0 w-full h-full touch-none cursor-crosshair z-20"
      />
      
      {/* Stroke Order Points */}
      {showStrokeOrder && isCanvasReady && character.strokeOrder && (
        <div className="absolute inset-0 pointer-events-none z-30">
          {character.strokeOrder.map((point, index) => (
            <div
              key={index}
              className="absolute flex items-center justify-center w-5 h-5 bg-[#A52A5A] text-[#E2DFD8] text-[10px] font-bold rounded-full shadow-sm transform -translate-x-1/2 -translate-y-1/2"
              style={{
                left: `${point.x}%`,
                top: `${point.y}%`,
              }}
            >
              {point.label || index + 1}
            </div>
          ))}
        </div>
      )}

    </div>
  );
});

CharacterCanvas.displayName = 'CharacterCanvas';

export default CharacterCanvas;